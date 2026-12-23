import { test } from "node:test";
import assert from "node:assert/strict";
import { upcoming, at, inWindow, pending, textFor } from "../lib/night.ts";
test("Honduras, year boundary and late deployment", () => {
  const d = "2026-12-31",
    time = Date.parse("2027-01-01T03:45:00Z");
  const jobs = upcoming(d, time);
  assert.equal(jobs.length, 12);
  assert.deepEqual(
    jobs.map((m) => new Date(at(m)).toISOString().slice(11, 16)),
    [
      "04:00",
      "04:30",
      "05:00",
      "05:10",
      "05:20",
      "05:30",
      "05:35",
      "05:40",
      "05:45",
      "05:50",
      "05:55",
      "06:00",
    ],
  );
  assert.equal(jobs.at(-1).day, d);
  assert.equal(upcoming(d, at(jobs[2]) + 60000).length, 9);
  assert.equal(inWindow(jobs[10], at(jobs[11])), false);
  assert.equal(inWindow(jobs[11], at(jobs[11]) + 2000), true);
  assert.match(textFor(120, "", "", 115), /115 días/);
});
test("Silence closed days, disabled alerts and omissions", () => {
  assert.ok(pending(true));
  assert.ok(pending(true, { walked: true }));
  assert.ok(!pending(true, { complete: true }));
  assert.ok(!pending(true, { reason: "Trabajo" }));
  assert.ok(!pending(false));
});
