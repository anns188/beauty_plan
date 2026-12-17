import test from "node:test";
import assert from "node:assert/strict";
import { validateAppointment } from "./validation.ts";

const base = {
  appointment: { title: "Makeup", duration: 60 },
  details: { date: "2099-06-20", time: "10:00" },
  readyBy: new Date("2099-06-20T18:00:00").getTime(),
  readyBeforeMinutes: 60,
  bufferMinutes: 40,
  schedule: [{ title: "Makeup", duration: 60 }, { title: "Hair", duration: 90 }],
  bookedServices: { Hair: true },
  confirmedAppointments: { Hair: { date: "2099-06-20", time: "11:00" } },
  now: new Date("2099-06-01T00:00:00").getTime(),
};

test("validates overlaps, buffers and different days", () => {
  assert.ok(validateAppointment({ ...base, details: { date: "2099-06-20", time: "10:30" } }).some((error) => error.includes("Overlaps with Hair")));
  assert.ok(validateAppointment(base).some((error) => error.includes("Not enough")));
  assert.deepEqual(validateAppointment({ ...base, details: { date: "2099-06-19", time: "10:00" } }), []);
});

test("validates required, past and late appointments", () => {
  assert.ok(validateAppointment({ ...base, details: { date: "", time: "" } }).length >= 2);
  assert.ok(validateAppointment({ ...base, now: new Date("2099-06-21T00:00:00").getTime() }).some((error) => error.includes("future")));
  assert.ok(validateAppointment({ ...base, details: { date: "2099-06-20", time: "16:30" } }).some((error) => error.includes("ready-by")));
});
