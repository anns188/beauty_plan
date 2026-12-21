import test from "node:test";
import assert from "node:assert/strict";
import { loadSavedPlan, saveStoredPlan } from "./storage.ts";

test("legacy plans round-trip without losing fields", () => {
  let stored = JSON.stringify({ selectedEvent: "wedding", date: "2099-06-20", reminders: {}, providerAssignments: { Hair: { providerId: "4", slot: "10:00" } } });
  globalThis.localStorage = { getItem: () => stored, setItem: (_, value) => { stored = value; } };
  const plan = loadSavedPlan();
  assert.equal(plan.providerAssignments.Hair.slot, "10:00");
  assert.equal(saveStoredPlan(plan), true);
  assert.equal(loadSavedPlan().providerAssignments.Hair.providerId, "4");
});

test("malformed and inaccessible storage fail safely", () => {
  globalThis.localStorage = { getItem: () => "{", setItem: () => { throw new Error("denied"); } };
  assert.equal(loadSavedPlan(), null);
  assert.equal(saveStoredPlan({ selectedEvent: "wedding", date: "", reminders: {} }), false);
});
