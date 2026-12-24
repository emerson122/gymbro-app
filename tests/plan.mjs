import { test } from "node:test";
import assert from "node:assert/strict";
import {
  initial,
  lifetime,
  dayAt,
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
    assert.deepEqual(summary(p, d), { yes: 1, no: 1 });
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
test("Walking history and distinct finalized dates", () => {
  assert.equal(lifetime(initial, "2026-12-21"), 115);
  assert.equal(lifetime(initial, d), 115);
  assert.equal(lifetime(initial, "2026-08-28"), 0);
  const plan = { ...initial, days: { [d]: { walked: true } } };
  assert.equal(lifetime(plan, d), 115);
  plan.days[d].complete = true;
  assert.equal(lifetime(plan, d), 116);
  plan.days[d].complete = true;
  assert.equal(lifetime(plan, next), 116);
  assert.equal(summary(plan, d).yes, 2);
  plan.days[d].complete = false;
  assert.equal(lifetime(plan, d), 115);
  plan.days["2026-08-29"] = { complete: false, reason: "Trabajo" };
  assert.equal(lifetime(plan, d), 114);
  assert.equal(dayAt(plan, "2026-08-30").complete, true);
});
test("Gradual progression stays separate for each region and responds to soreness", () => {
  const p = { ...initial, days: {} };
  const sets = (d) => session(p, d).items.reduce((n, [, s]) => n + s, 0);
  for (const [date, want] of [
    ["2026-12-24", 3],
    ["2026-12-27", 3],
    ["2026-12-31", 5],
    ["2027-01-03", 5],
    ["2027-01-07", 8],
  ]) {
    const s = session(p, date);
    assert.equal(sets(date), want);
    p.days[date] = {
      kind: s.kind,
      level: s.level,
      effort: s.effort,
      complete: true,
      easy: true,
    };
  }
  assert.equal(sets("2027-01-09"), 3);
  const k = "2027-01-10";
  p.days[k] = { kind: 4, effort: "strong" };
  assert.equal(sets(k), 12);
  p.days[k].effort = "light";
  assert.equal(sets(k), 2);
  assert.equal(session(p, k).goal, 0);
  assert.match(reminder(p, k), /Sin meta de pasos/);
  assert.equal(sets("2027-01-14"), 3);
  p.days[k] = { kind: 4, effort: "rest", reason: "Dolor o lesión" };
  assert.equal(sets(k), 0);
  assert.equal(session(p, "2027-01-11").moved, false);
  assert.match(reminder(p, k), /Descanso registrado/);
});
test("Biceps protection excludes all loaded arm work, including rows", () => {
  for (const [date, expected] of [
    ["2026-12-24", [16, 10]],
    ["2026-12-26", [19]],
  ]) {
    const p = { ...initial, days: { [date]: { effort: "arms" } } };
    const s = session(p, date);
    assert.deepEqual(
      s.items.map(([id]) => id),
      expected,
    );
    assert.equal(s.goal, 0);
    assert.ok(!reminder(p, date).includes("Remo"));
  }
});
