import fs from "fs";
import path from "path";
import { randomUUID } from "crypto";

const DB_PATH = process.env.DB_PATH ?? path.join(__dirname, "..", "db.json");

export type PurchaseStatus = "pending" | "running" | "completed" | "failed";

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

type CreatePurchaseData = Omit<Purchase, "id" | "status" | "createdAt" | "updatedAt">;

function readDb(): Purchase[] {
  if (!fs.existsSync(DB_PATH)) return [];
  try {
    return JSON.parse(fs.readFileSync(DB_PATH, "utf-8")) as Purchase[];
  } catch {
    return [];
  }
}

function writeDb(purchases: Purchase[]): void {
  fs.writeFileSync(DB_PATH, JSON.stringify(purchases, null, 2), "utf-8");
}

export function getPurchases(): Purchase[] {
  return readDb();
}

export function getPurchase(id: string): Purchase | undefined {
  return readDb().find((p) => p.id === id);
}

export function createPurchase(data: CreatePurchaseData): Purchase {
  const purchases = readDb();
  const purchase: Purchase = {
    ...data,
    id: randomUUID(),
    status: "pending",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  purchases.push(purchase);
  writeDb(purchases);
  return purchase;
}

export function updatePurchase(
  id: string,
  data: Partial<Purchase>
): Purchase | undefined {
  const purchases = readDb();
  const idx = purchases.findIndex((p) => p.id === id);
  if (idx === -1) return undefined;
  purchases[idx] = {
    ...purchases[idx],
    ...data,
    updatedAt: new Date().toISOString(),
  };
  writeDb(purchases);
  return purchases[idx];
}

export function deletePurchase(id: string): boolean {
  const purchases = readDb();
  const idx = purchases.findIndex((p) => p.id === id);
  if (idx === -1) return false;
  purchases.splice(idx, 1);
  writeDb(purchases);
  return true;
}
