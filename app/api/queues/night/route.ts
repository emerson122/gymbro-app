import { handleCallback } from "@vercel/queue";
import { redis } from "@/lib/redis";
import { getPlan, owner, link } from "@/lib/private";
import { reminder, lifetime, dayAt } from "@/lib/plan";
import { inWindow, pending, textFor, Notice } from "@/lib/night";
import { sendTelegramMessage } from "@/lib/telegram";

export const POST = handleCallback<Notice>(async (m) => {
  if (!redis) throw Error("Missing storage");
  if (!m || !/^\d{4}-\d{2}-\d{2}$/.test(m.day)) return;
  if (m.offset === -1) {
    await redis.set("gymbro:agenda:v1:" + m.day + ":receipt", "ok", {
      ex: 86400,
    });
    return;
  }
  if (!inWindow(m, Date.now())) return;
  const id = await owner();
  if (!id) return;
  const p = await getPlan();
  if (!pending(p.alerts, dayAt(p, m.day))) return;
  const key = "gymbro:notice:" + m.day + ":" + m.offset;
  if (!(await redis.set(key, "sending", { nx: true, ex: 172800 }))) return;
  const text = textFor(
    m.offset,
    reminder(p, m.day),
    link(),
    lifetime(p, m.day),
  );
  const r = await sendTelegramMessage(id, text, {
    parse_mode: undefined,
    disable_web_page_preview: true,
  });
  if (!r.ok) {
    await redis.del(key);
    throw Error("Telegram rejected the scheduled message");
  }
  await redis.set("gymbro:lastSent", m.day);
});
