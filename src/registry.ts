import { Account, Address, Contract, Networks, TransactionBuilder, nativeToScVal, rpc, scValToNative } from "@stellar/stellar-sdk";

const contractId = process.env.MEDICFUND_REGISTRY_CONTRACT_ID ?? "";
const rpcUrl = process.env.STELLAR_SOROBAN_RPC_URL ?? "https://soroban-testnet.stellar.org";
const sourceAddress = process.env.STELLAR_REGISTRY_SOURCE_ADDRESS ?? "";
const rpcServer = new rpc.Server(rpcUrl);

export function registryConfigured() {
  return Boolean(contractId && sourceAddress && process.env.STELLAR_NETWORK === "testnet");
}

function jsonSafe(value: unknown): unknown {
  if (typeof value === "bigint") return value.toString();
  if (value instanceof Address) return value.toString();
  if (Array.isArray(value)) return value.map(jsonSafe);
  if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, jsonSafe(item)]));
  return value;
}

async function read(method: "get_request" | "get_receipt", reference: string): Promise<unknown> {
  if (!registryConfigured()) throw new Error("Soroban registry is not configured");
  const account = await rpcServer.getAccount(sourceAddress);
  const operation = new Contract(contractId).call(method, nativeToScVal(reference, { type: "string" }));
  const transaction = new TransactionBuilder(new Account(account.accountId(), account.sequenceNumber()), {
    fee: "100", networkPassphrase: Networks.TESTNET
  }).addOperation(operation).setTimeout(30).build();
  const result = await rpcServer.simulateTransaction(transaction);
  if (rpc.Api.isSimulationError(result)) throw new Error("Soroban registry read failed");
  if (!result.result) return null;
  return jsonSafe(scValToNative(result.result.retval));
}

export async function getRegistryRecord(reference: string) {
  const [request, receipt] = await Promise.all([read("get_request", reference), read("get_receipt", reference)]);
  return { configured: true, contractId, network: "testnet" as const, request, receipt };
}
