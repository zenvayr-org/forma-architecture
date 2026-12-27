// Run: node --experimental-strip-types --test tests/pricing.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { calculateEstimate, compareFinishes, toSqFt } from "../src/lib/pricing.ts";
test("residential base rate and standard finish", () => {
  const e = calculateEstimate({ projectType: "residential", area: 1000, unit: "sqft", finish: "standard", additionalServices: [] });
  assert.equal(e.baseCost, 150000); assert.equal(e.total, 150000);
  assert.equal(e.rangeLow, 135000); assert.equal(e.rangeHigh, 165000);
});
test("sqm conversion", () => { assert.ok(Math.abs(toSqFt(100, "sqm") - 1076.39) < 0.01); });
test("premium and luxury multipliers", () => {
  const p = calculateEstimate({ projectType: "commercial", area: 500, unit: "sqft", finish: "premium", additionalServices: [] });
  assert.equal(p.adjustedBase, 500 * 180 * 1.35);
  const l = calculateEstimate({ projectType: "hospitality", area: 500, unit: "sqft", finish: "luxury", additionalServices: [] });
  assert.equal(l.adjustedBase, 500 * 220 * 1.8);
});
test("included service never double-charged", () => {
  const e = calculateEstimate({ projectType: "interior", area: 800, unit: "sqft", finish: "standard", additionalServices: ["interior-design"] });
  const line = e.serviceLines.find((s) => s.id === "interior-design");
  assert.equal(line.included, true); assert.equal(line.amount, 0); assert.equal(e.total, 800 * 65);
});
test("additional services percent and flat", () => {
  const e = calculateEstimate({ projectType: "residential", area: 1000, unit: "sqft", finish: "standard", additionalServices: ["supervision", "3d-visualization"] });
  assert.equal(e.servicesTotal, 150000 * 0.04 + 1800);
});
test("compare finishes ascending", () => {
  const c = compareFinishes({ projectType: "renovation", area: 600, unit: "sqft", additionalServices: [] });
  assert.ok(c[0].estimate.total < c[1].estimate.total && c[1].estimate.total < c[2].estimate.total);
});
test("zero and negative area safe", () => {
  assert.equal(calculateEstimate({ projectType: "landscape", area: -5, unit: "sqft", finish: "standard", additionalServices: [] }).total, 0);
});
