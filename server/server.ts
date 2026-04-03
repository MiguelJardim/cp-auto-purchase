import express from "express";
import cors from "cors";
import path from "path";
import fs from "fs";
import {
  getPurchases,
  getPurchase,
  createPurchase,
  deletePurchase,
} from "./store";
import { scheduleJob, cancelJob, initializeScheduler } from "./scheduler";

const app = express();
const PORT = process.env.PORT ?? 3000;

app.use(cors());
app.use(express.json());

const clientDist = path.join(__dirname, "..", "client", "dist", "client", "browser");
const clientDistExists = fs.existsSync(clientDist);
if (clientDistExists) {
  app.use(express.static(clientDist));
}

// --- API ---

app.get("/api/purchases", (_req, res) => {
  res.json(getPurchases());
});

app.get("/api/purchases/:id", (req, res) => {
  const purchase = getPurchase(req.params.id);
  if (!purchase) {
    res.status(404).json({ error: "Not found" });
    return;
  }
  res.json(purchase);
});

app.post("/api/purchases", (req, res) => {
  const { from, to, date, departureTime, scheduledAt } = req.body as Record<string, string>;

  if (!from || !to || !date || !departureTime || !scheduledAt) {
    res.status(400).json({ error: "Missing required fields" });
    return;
  }

  if (new Date(scheduledAt) <= new Date()) {
    res.status(400).json({ error: "scheduledAt must be in the future" });
    return;
  }

  const purchase = createPurchase({ from, to, date, departureTime, scheduledAt });
  scheduleJob(purchase);
  res.status(201).json(purchase);
});

app.delete("/api/purchases/:id", (req, res) => {
  const purchase = getPurchase(req.params.id);
  if (!purchase) {
    res.status(404).json({ error: "Not found" });
    return;
  }
  cancelJob(req.params.id);
  deletePurchase(req.params.id);
  res.status(204).send();
});

// Angular fallback for client-side routing (production only)
if (clientDistExists) {
  app.get(/.*/, (_req, res) => {
    res.sendFile(path.join(clientDist, "index.html"));
  });
}

initializeScheduler();

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
