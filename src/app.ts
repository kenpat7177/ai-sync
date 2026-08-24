import express, { type Express, type Request, type Response } from "express";
import { SyncStore } from "./store.js";

export function createApp(store: SyncStore = new SyncStore()): Express {
  const app = express();
  app.use(express.json());

  app.get("/health", (_req: Request, res: Response) => {
    res.json({ status: "ok", uptime: process.uptime() });
  });

  app.get("/sync", (_req: Request, res: Response) => {
    res.json({ records: store.list() });
  });

  app.get("/sync/:key", (req: Request, res: Response) => {
    const record = store.get(req.params.key);
    if (!record) {
      res.status(404).json({ error: "not_found", key: req.params.key });
      return;
    }
    res.json(record);
  });

  app.put("/sync/:key", (req: Request, res: Response) => {
    const body = req.body as { value?: unknown } | undefined;
    if (!body || !("value" in body)) {
      res.status(400).json({ error: "missing_value" });
      return;
    }
    const record = store.set(req.params.key, body.value);
    res.status(200).json(record);
  });

  app.delete("/sync/:key", (req: Request, res: Response) => {
    const deleted = store.delete(req.params.key);
    res.status(deleted ? 204 : 404).end();
  });

  return app;
}
