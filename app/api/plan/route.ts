import { NextRequest } from "next/server";
import { cookies } from "next/headers";
import {
  authorized,
  login,
  owner,
  getPlan,
  savePlan,
  hash,
} from "@/lib/private";
import { redis } from "@/lib/redis";
import { todayHN, reasons, shift, Day, efforts } from "@/lib/plan";
export const dynamic = "force-dynamic";
const error = (status: number) => Response.json({ ok: false }, { status });
export async function GET() {
  const ready = !!(
    redis &&
    process.env.TELEGRAM_BOT_TOKEN &&
    process.env.CRON_SECRET &&
    process.env.TELEGRAM_WEBHOOK_SECRET &&
    (await owner())
  );
  if (!(await authorized(true))) return Response.json({ ready });
  return Response.json({
    ready,
    plan: await getPlan(),
    last: await redis?.get("gymbro:lastSent"),
  });
}
function valid(a: Day) {
  return (
    a &&
    typeof a === "object" &&
    (!a.mode || ["muscle", "loss"].includes(a.mode)) &&
    (a.effort === undefined || efforts.includes(a.effort)) &&
    (a.level === undefined || [1, 2, 3].includes(a.level)) &&
    (a.easy === undefined || typeof a.easy === "boolean") &&
    Number.isInteger(a.kind) &&
    a.kind! >= 0 &&
    a.kind! <= 4 &&
    (a.walked === undefined || typeof a.walked === "boolean") &&
    (a.complete === undefined || typeof a.complete === "boolean") &&
    (!a.reason || reasons.includes(a.reason)) &&
    !(a.complete && a.reason) &&
    [a.done, a.review].every(
      (v) =>
        v === undefined ||
        (Array.isArray(v) &&
          v.every((n) => Number.isInteger(n) && n >= 0 && n < 20)),
    ) &&
    Object.values(a.notes || {}).every(
      (x) => typeof x === "string" && x.length <= 180,
    )
  );
}
export async function POST(req: NextRequest) {
  if (
    req.headers.get("content-type") !== "application/json" ||
    req.headers.get("sec-fetch-site") === "cross-site"
  )
    return error(403);
  const data = await req.json().catch(() => null);
  if (!data || JSON.stringify(data).length > 100000) return error(400);
  if (typeof data.code === "string")
    return (await login(data.code.trim())) ? GET() : error(401);
  if (!(await authorized())) return error(401);
  if (data.logout) {
    const jar = await cookies();
    await redis?.del("gymbro:auth:" + hash(jar.get("gymbro_session")!.value));
    jar.delete("gymbro_session");
    return Response.json({ ok: true });
  }
  const p = await getPlan();
  if (["muscle", "loss"].includes(data.mode)) p.mode = data.mode;
  if (typeof data.alerts === "boolean") p.alerts = data.alerts;
  for (const [d, a] of Object.entries<Day>(data.days || {})) {
    if (
      !/^\d{4}-\d\d-\d\d$/.test(d) ||
      !Number.isFinite(Date.parse(d)) ||
      shift(d, 0) !== d ||
      d > todayHN() ||
      !valid(a)
    )
      return error(400);
    p.days[d] = a;
  }
  await savePlan(p);
  return Response.json({ ok: true });
}
