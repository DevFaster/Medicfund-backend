import type { PaymentRequest } from "./types.js";

const base = process.env.STELLAR_HORIZON_URL ?? "https://horizon-testnet.stellar.org";
const network = process.env.STELLAR_NETWORK ?? "testnet";

type HorizonTx = { hash: string; successful: boolean; memo: string | null; memo_type: string; ledger: number; created_at: string };
type HorizonOperation = { type: string; to?: string; amount?: string; asset_type?: string; asset_code?: string; asset_issuer?: string };

function amountUnits(value: string): bigint | null {
  if (!/^\d+(?:\.\d{1,7})?$/.test(value)) return null;
  const [whole, fraction = ""] = value.split(".");
  return BigInt(whole) * 10_000_000n + BigInt(fraction.padEnd(7, "0"));
}

async function horizon<T>(path: string): Promise<T> {
  const response = await fetch(`${base}${path}`, { headers: { accept: "application/json" } });
  if (!response.ok) throw new Error(response.status === 404 ? "Transaction not found on the selected network" : `Horizon returned ${response.status}`);
  return response.json() as Promise<T>;
}

/** Independently confirm successful settlement, memo reference, destination, asset and exact amount. */
export async function verifyPayment(request: PaymentRequest, hash: string) {
  if (network !== "testnet") throw new Error("This build only supports Stellar Testnet verification");
  const tx = await horizon<HorizonTx>(`/transactions/${encodeURIComponent(hash)}`);
  if (!tx.successful) throw new Error("Transaction did not succeed");
  if (Date.parse(tx.created_at) > Date.parse(`${request.dueAt}T23:59:59.999Z`)) throw new Error("Payment settled after this request expired");
  if (tx.memo_type !== "text" || tx.memo !== request.reference) throw new Error("Payment reference does not match this request");
  const operations = await horizon<{ _embedded: { records: HorizonOperation[] } }>(`/transactions/${encodeURIComponent(hash)}/operations`);
  const found = operations._embedded.records.some(op => {
    if (op.type !== "payment" || op.to !== request.destination || amountUnits(op.amount ?? "") !== amountUnits(request.amount)) return false;
    if (request.assetCode === "XLM") return op.asset_type === "native";
    return op.asset_code === request.assetCode && op.asset_issuer === request.assetIssuer;
  });
  if (!found) throw new Error("No payment operation matches the request destination, asset and amount");
  return { hash: tx.hash, ledger: tx.ledger, network: "testnet" as const, verifiedAt: new Date().toISOString() };
}
