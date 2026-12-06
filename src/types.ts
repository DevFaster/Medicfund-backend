export type RequestStatus = "open" | "paid" | "expired";
export interface PaymentRequest {
  id: string;
  reference: string;
  providerName: string;
  category: string;
  description: string;
  amount: string;
  assetCode: string;
  assetIssuer: string;
  destination: string;
  status: RequestStatus;
  createdAt: string;
  dueAt: string;
  transactionHash?: string;
}
