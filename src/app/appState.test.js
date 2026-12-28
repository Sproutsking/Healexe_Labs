import assert from "node:assert/strict";
import test from "node:test";
import { createInitialState } from "./appState.js";

test("creates independent app data for each app mount", () => {
  const first = createInitialState();
  const second = createInitialState();

  assert.equal(first.data.Patients.r[0][0], "Ngozi Madu");
  assert.equal(first.data.Orders.r[0][0], "ORD-1842");
  assert.equal(first.stock[0].n, "FBC diluent");

  first.data.Patients.r.push(["Test patient"]);
  first.stock[0].qty = 0;

  assert.equal(second.data.Patients.r.length, 2);
  assert.equal(second.stock[0].qty, 120);
});
