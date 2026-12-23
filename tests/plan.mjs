import { test } from "node:test";
import assert from "node:assert/strict";
import {
  initial,
  week,
  session,
  summary,
  reminder,
  catalog,
} from "../lib/plan.ts";
const d = "2026-12-22",
  next = "2026-12-23";
test("Monday weeks, four workouts and weekly targets", () => {
  assert.equal(week("2027-01-01")[0], "2026-12-28");
  for (const mode of ["loss", "muscle"]) {
    const days = week(d).map((k) => session({ ...initial, mode }, k));
    assert.equal(days.filter((s) => s.kind).length, 4);
    assert.equal(
      days.reduce((sum, s) => sum + s.goal, 0),
      mode === "loss" ? 60000 : 50000,
    );
  }
});
test("Only eligible absences move and the bot follows the schedule", () => {
  for (const reason of [
    "Trabajo",
    "Enfermedad",
    "Cansancio",
    "Dolor o lesión",
  ]) {
    const p = { ...initial, days: { [d]: { reason } } };
    assert.equal(session(p, next).moved, reason === "Trabajo");
    assert.equal(
      reminder(p, next).includes("Tren superior"),
      reason === "Trabajo",
    );
    assert.deepEqual(summary(p, d), { yes: 0, no: 1 });
    p.days[d].done = [1];
    assert.equal(session(p, next).moved, false);
  }
});
test("Recorded days keep their goals and the bot omits completed exercises", () => {
  const p = {
    ...initial,
    days: { [d]: { mode: "muscle", kind: 1, done: [0] } },
  };
  assert.equal(session(p, d).goal, 5000);
  assert.ok(!reminder(p, d).includes(catalog[0][0]));
  assert.equal(catalog.length, 20);
  for (const item of catalog) assert.match(item[3], /^[\w-]{11}$/);
});
