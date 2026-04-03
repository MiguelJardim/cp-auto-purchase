export type PurchaseStatus = 'pending' | 'running' | 'completed' | 'failed';

export interface Purchase {
  id: string;
  from: string;
  to: string;
  date: string;
  departureTime: string;
  scheduledAt: string;
  status: PurchaseStatus;
  createdAt: string;
  updatedAt: string;
  error?: string;
}

export interface CreatePurchaseDto {
  from: string;
  to: string;
  date: string;
  departureTime: string;
  scheduledAt: string;
}
