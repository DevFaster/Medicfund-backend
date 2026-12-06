import type { PaymentRequest } from "./types.js";

// In-memory storage is for local demo use only. Replace with a persistent database
// before any shared or production deployment.
const records = new Map<string, PaymentRequest>();
export const listRequests = () => [...records.values()].sort((a,b) => b.createdAt.localeCompare(a.createdAt));
export const getRequest = (id: string) => records.get(id);
export const getRequestByReference = (reference: string) => [...records.values()].find((request) => request.reference === reference);
export function addRequest(request: PaymentRequest) { records.set(request.id, request); return request; }
export function markPaid(id: string, transactionHash: string) {
  const record = records.get(id);
  if (!record) return undefined;
  const updated = { ...record, status: "paid" as const, transactionHash };
  records.set(id, updated);
  return updated;
}
