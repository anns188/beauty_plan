import test from "node:test";
import assert from "node:assert/strict";
import { buildRecommendedTimes, recommendedDateTime, parseAppointmentDate } from "./scheduling.ts";

const services = [
  { title: "Nails", duration: 60 },
  { title: "Brows & Lashes", duration: 45 },
  { title: "Makeup", duration: 60 },
  { title: "Hair", duration: 90 },
];

test("recommendations respect confirmed blocks and buffer", () => {
  const result = buildRecommendedTimes(services, "2099-06-20", "12:05", 60, 40, { Hair: { date: "2099-06-20", time: "07:30" } });
  assert.equal(result.Hair.start, 450);
  for (const [index, a] of services.entries()) for (const b of services.slice(index + 1)) {
    assert.ok(result[a.title].end + 40 <= result[b.title].start || result[b.title].end + 40 <= result[a.title].start);
  }
  assert.ok(result.Nails.start >= -3 * 1440 && result.Nails.end <= 0);
  assert.ok(result["Brows & Lashes"].start >= -7 * 1440 && result["Brows & Lashes"].end <= 0);
});

test("reports no schedule when event-day services cannot fit", () => {
  assert.deepEqual(buildRecommendedTimes([{ title: "Hair", duration: 90 }], "2099-06-20", "00:30", 60, 15, {}), {});
});

test("changing event time and services changes recommendations", () => {
  const hair = [services[3]];
  const first = buildRecommendedTimes(hair, "2099-06-20", "18:00", 60, 15, {});
  const later = buildRecommendedTimes(hair, "2099-06-20", "19:00", 60, 15, {});
  assert.equal(later.Hair.start - first.Hair.start, 60);
  assert.deepEqual(Object.keys(first), ["Hair"]);
});

test("ready-by conversion handles the previous calendar day", () => {
  assert.deepEqual(recommendedDateTime("2099-06-20", -30), { date: "2099-06-19", time: "23:30" });
  assert.equal(parseAppointmentDate("2099-02-30", "12:00"), null);
});
