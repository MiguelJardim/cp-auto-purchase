import * as schedule from "node-schedule";
import { getPurchases, updatePurchase, type Purchase } from "./store";
import { runPurchase } from "./purchaseRunner";

const jobs = new Map<string, schedule.Job>();

export function scheduleJob(purchase: Purchase): void {
  const runAt = new Date(purchase.scheduledAt);
  if (runAt <= new Date()) return;

  const job = schedule.scheduleJob(purchase.id, runAt, async () => {
    updatePurchase(purchase.id, { status: "running" });
    try {
      await runPurchase({
        from: purchase.from,
        to: purchase.to,
        date: purchase.date,
        departureTime: purchase.departureTime,
      });
      updatePurchase(purchase.id, { status: "completed" });
    } catch (err) {
      updatePurchase(purchase.id, {
        status: "failed",
        error: err instanceof Error ? err.message : String(err),
      });
    }
    jobs.delete(purchase.id);
  });

  if (job) jobs.set(purchase.id, job);
}

export function cancelJob(id: string): void {
  const job = jobs.get(id);
  if (job) {
    job.cancel();
    jobs.delete(id);
  }
}

export function initializeScheduler(): void {
  for (const purchase of getPurchases()) {
    if (purchase.status === "pending") {
      scheduleJob(purchase);
    }
  }
  console.log(`Scheduler initialized — ${jobs.size} job(s) pending.`);
}
