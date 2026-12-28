import assert from "node:assert/strict";
import test from "node:test";
import { appReducer } from "./appReducer.js";
import { createInitialState } from "./appState.js";

test("creating an order updates orders, samples, billing, stock, and audit together", () => {
  const initial = createInitialState();
  const selected = {
    ...initial,
    selectedTests: ["FBC", "K"],
    priority: "STAT",
  };

  const next = appReducer(selected, { type: "create-order", patientIndex: 0 });

  assert.equal(next.data.Orders.r[0][0], "ORD-1846");
  assert.equal(next.data.Orders.r[0][3], "STAT");
  assert.equal(next.data.Samples.r.length, initial.data.Samples.r.length + 2);
  assert.equal(next.data.Billing.r[0][1], "Ngozi Madu");
  assert.equal(next.data.Billing.r[0][2], "₦9500");
  assert.equal(next.stock[0].qty, initial.stock[0].qty - 1);
  assert.deepEqual(next.selectedTests, []);
  assert.equal(next.audit[0][1], "ORD-1846 created for Ngozi Madu");
  assert.equal(initial.data.Orders.r.length, 3);
  assert.equal(initial.stock[0].qty, 120);
});

test("moves a sample to its next workflow stage without mutating prior state", () => {
  const initial = createInitialState();

  const next = appReducer(initial, { type: "move-sample", index: 1 });

  assert.equal(initial.data.Samples.r[1].at(-1), "Pending");
  assert.equal(next.data.Samples.r[1].at(-1), "Collected");
  assert.equal(next.audit.length, 1);
});

test("rejects empty patient registration", () => {
  const initial = createInitialState();
  const next = appReducer(initial, { type: "register-patient", name: " " });

  assert.equal(next, initial);
});
