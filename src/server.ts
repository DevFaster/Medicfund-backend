import "dotenv/config";
import crypto from "node:crypto";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import { z } from "zod";
import { addRequest, getRequest, getRequestByReference, listRequests, markPaid } from "./store.js";
import { verifyPayment } from "./stellar.js";
import { getRegistryRecord, registryConfigured } from "./registry.js";

const app = express();
const port = Number(process.env.PORT ?? 4000);
app.use(helmet());
app.use(cors({ origin: process.env.FRONTEND_ORIGIN ?? "http://localhost:5173" }));
app.use(express.json({ limit: "16kb" }));

app.get("/health", (_req, res) => res.json({ ok: true, service: "medicfund-backend", network: process.env.STELLAR_NETWORK ?? "testnet" }));
app.get("/api/requests", (_req, res) => res.json({ requests: listRequests() }));
app.get("/api/requests/:id", (req, res) => {
  const record = getRequest(req.params.id);
  if (!record) return res.status(404).json({ error: "Request not found" });
  return res.json({ request: record });
});
app.get("/api/requests/reference/:reference", (req, res) => {
  const record = getRequestByReference(req.params.reference);
  if (!record) return res.status(404).json({ error: "Request not found" });
  return res.json({ request: record });
});
app.get("/api/registry/requests/:reference", async (req, res) => {
  if (!registryConfigured()) return res.json({ configured: false, contractId: process.env.MEDICFUND_REGISTRY_CONTRACT_ID ?? "", network: "testnet", request: null, receipt: null });
  try { return res.json(await getRegistryRecord(req.params.reference)); }
  catch (error) { return res.status(502).json({ error: error instanceof Error ? error.message : "Could not read Soroban registry" }); }
});

const createSchema = z.object({
  providerName: z.string().trim().min(2).max(80),
  category: z.enum(["Essential medicines", "Diagnostic testing", "Maternal care", "Clinic visit", "Medical supplies"]),
  description: z.string().trim().max(140).default(""),
  amount: z.string().regex(/^\d{1,8}\.\d{2}$/),
  assetCode: z.enum(["USDC", "XLM"]),
  assetIssuer: z.string().max(56).default(""),
  destination: z.string().regex(/^G[A-Z2-7]{55}$/),
  dueAt: z.string().date()
}).superRefine((value, ctx) => {
  if (value.assetCode === "USDC" && !/^G[A-Z2-7]{55}$/.test(value.assetIssuer)) ctx.addIssue({ code: "custom", path: ["assetIssuer"], message: "A valid USDC issuer is required" });
  if (value.assetCode === "XLM" && value.assetIssuer) ctx.addIssue({ code: "custom", path: ["assetIssuer"], message: "Native XLM has no issuer" });
});

app.post("/api/requests", (req, res) => {
  const parsed = createSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Invalid request", details: parsed.error.flatten() });
  const now = new Date().toISOString();
  const record = addRequest({ id: crypto.randomUUID(), reference: `MF-${crypto.randomBytes(3).toString("hex").toUpperCase()}`, ...parsed.data, status: "open", createdAt: now });
  return res.status(201).json({ request: record });
});

app.post("/api/payments/verify", async (req, res) => {
  const parsed = z.object({ requestId: z.string().uuid(), transactionHash: z.string().regex(/^[0-9a-f]{64}$/i) }).safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "A request ID and Stellar transaction hash are required" });
  const record = getRequest(parsed.data.requestId);
  if (!record) return res.status(404).json({ error: "Request not found" });
  if (record.status === "paid" && record.transactionHash !== parsed.data.transactionHash) return res.status(409).json({ error: "Request is already paid by a different transaction" });
  try {
    const receipt = await verifyPayment(record, parsed.data.transactionHash);
    const updated = markPaid(record.id, receipt.hash);
    return res.json({ request: updated, receipt });
  } catch (error) {
    return res.status(422).json({ error: error instanceof Error ? error.message : "Payment verification failed" });
  }
});

app.use((error: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error("Request failed", error instanceof Error ? error.message : "unknown error");
  res.status(500).json({ error: "Internal server error" });
});
app.listen(port, () => console.log(`MedicFund backend listening on ${port} (${process.env.STELLAR_NETWORK ?? "testnet"})`));
