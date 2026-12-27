// Integration tests against a running local server (npm run build && npm start).
// Run: BASE_URL=http://127.0.0.1:3200 node --test tests/api.integration.test.mjs
import { test } from "node:test";
import assert from "node:assert";
const BASE = process.env.BASE_URL ?? "http://127.0.0.1:3200";
const get = async (path) => {
  const res = await fetch(BASE + path);
  return { status: res.status, body: await res.json().catch(() => null) };
};
const post = async (path, body) => {
  const res = await fetch(BASE + path, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return { status: res.status, body: await res.json().catch(() => null) };
};

test("public projects list", async () => {
  const { status, body } = await get("/api/projects");
  assert.equal(status, 200);
  assert.equal(body.data.total, 6);
});
test("draft/unknown project is 404", async () => {
  const { status } = await get("/api/projects/does-not-exist");
  assert.equal(status, 404);
});
test("services and categories", async () => {
  assert.equal((await get("/api/services")).body.data.length, 6);
  assert.equal((await get("/api/categories")).body.data.length, 4);
});
test("reference estimate math", async () => {
  const { body } = await post("/api/quotes/estimate", {
    projectType: "residential", area: 2000, unit: "sqft", finish: "premium", additionalServices: [],
  });
  assert.equal(body.data.baseCost, 300000);
  assert.equal(body.data.finishingAdjustment, 105000);
  assert.equal(body.data.total, 405000);
});
test("included service not double-charged", async () => {
  const { body } = await post("/api/quotes/estimate", {
    projectType: "residential", area: 2000, unit: "sqft", finish: "premium",
    additionalServices: ["drawings"],
  });
  assert.equal(body.data.total, 405000);
});
test("unknown service rejected", async () => {
  const { status } = await post("/api/quotes/estimate", {
    projectType: "residential", area: 100, unit: "sqft", finish: "standard",
    additionalServices: ["bogus"],
  });
  assert.equal(status, 422);
});
test("invalid contact rejected", async () => {
  const { status } = await post("/api/contact", {
    name: "X", email: "not-an-email", inquiryType: "General", message: "short", consent: true,
  });
  assert.equal(status, 422);
});
test("admin APIs require auth", async () => {
  for (const path of ["/api/admin/projects", "/api/admin/inquiries", "/api/admin/quotes", "/api/admin/dashboard", "/api/admin/users", "/api/admin/pricing"]) {
    assert.equal((await get(path)).status, 401, path);
  }
});
test("public pages render", async () => {
  for (const path of ["/", "/projects", "/projects/casa-oliva", "/services", "/services/architectural-design", "/studio", "/contact", "/quote", "/privacy", "/terms"]) {
    const res = await fetch(BASE + path);
    assert.equal(res.status, 200, path);
  }
});
test("404 page", async () => {
  const res = await fetch(BASE + "/no-such-page");
  assert.equal(res.status, 404);
});
