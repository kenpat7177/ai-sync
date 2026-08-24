import assert from "node:assert/strict";
import test from "node:test";
import type { AddressInfo } from "node:net";
import { createApp } from "./app.js";

async function withServer(run: (baseUrl: string) => Promise<void>): Promise<void> {
  const server = createApp().listen(0);
  await new Promise<void>((resolve) => server.once("listening", () => resolve()));
  const { port } = server.address() as AddressInfo;
  try {
    await run(`http://127.0.0.1:${port}`);
  } finally {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }
}

test("health endpoint reports ok", async () => {
  await withServer(async (baseUrl) => {
    const res = await fetch(`${baseUrl}/health`);
    assert.equal(res.status, 200);
    const body = (await res.json()) as { status: string };
    assert.equal(body.status, "ok");
  });
});

test("put then get round-trips a record with an incrementing revision", async () => {
  await withServer(async (baseUrl) => {
    const put = await fetch(`${baseUrl}/sync/greeting`, {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ value: "hello" }),
    });
    assert.equal(put.status, 200);
    const created = (await put.json()) as { revision: number; value: unknown };
    assert.equal(created.revision, 1);
    assert.equal(created.value, "hello");

    const get = await fetch(`${baseUrl}/sync/greeting`);
    assert.equal(get.status, 200);
    const fetched = (await get.json()) as { value: unknown };
    assert.equal(fetched.value, "hello");

    const update = await fetch(`${baseUrl}/sync/greeting`, {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ value: "hola" }),
    });
    const updated = (await update.json()) as { revision: number };
    assert.equal(updated.revision, 2);
  });
});

test("missing key returns 404", async () => {
  await withServer(async (baseUrl) => {
    const res = await fetch(`${baseUrl}/sync/does-not-exist`);
    assert.equal(res.status, 404);
  });
});
