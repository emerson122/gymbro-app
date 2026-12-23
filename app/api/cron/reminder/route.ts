import { NextRequest } from "next/server";
import { getPlan, owner, link } from "@/lib/private";
import { reminder, todayHN } from "@/lib/plan";
import { redis } from "@/lib/redis";
import { sendTelegramMessage } from "@/lib/telegram";
export const dynamic = "force-dynamic";
export async function GET(req: NextRequest) {
  if (
    !process.env.CRON_SECRET ||
    req.headers.get("authorization") !== "Bearer " + process.env.CRON_SECRET
  )
    return Response.json({ ok: false }, { status: 401 });
  if (!redis || !process.env.TELEGRAM_BOT_TOKEN)
    return Response.json({ ok: false }, { status: 503 });
  const id = await owner(),
    p = await getPlan(),
    d = todayHN(),
    key = "gymbro:notify:" + d;
  if (!id || !p.alerts || p.days[d]?.complete || p.days[d]?.reason)
    return Response.json({ skipped: true });
  if (!(await redis.set(key, "sending", { nx: true, ex: 300 })))
    return Response.json({ duplicate: true });
  try {
    const r = await sendTelegramMessage(id, reminder(p, d) + "\n" + link(), {
      parse_mode: undefined,
      disable_web_page_preview: true,
    });
    if (!r.ok) throw Error();
  } catch {
    await redis.del(key);
    return Response.json({ ok: false }, { status: 502 });
  }
  await redis.set(key, "sent", { ex: 172800 });
  await redis.set("gymbro:lastSent", d);
  return Response.json({ sent: true });
}
