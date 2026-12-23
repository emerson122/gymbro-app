import { send } from "@vercel/queue";
import { redis } from "./redis";
import { todayHN } from "./plan";
import { at, upcoming } from "./night";
const topic = "gymbro-night";
export async function prepare() {
  const day = todayHN();
  const key = "gymbro:agenda:v1:" + day;
  if (!redis || !process.env.TELEGRAM_BOT_TOKEN) return "unavailable";
  const current = await redis.get<string>(key);
  if (current === "queued")
    return (await redis.get(key + ":receipt")) ? "ready" : "queued";
  if (current) return "preparing";
  // A single fixed agenda per local day. Also catches a first deployment after cron.
  if (Date.now() < Date.parse(day + "T19:00:00-06:00")) return "waiting";
  if (!(await redis.set(key, "preparing", { nx: true, ex: 90 })))
    return "preparing";
  try {
    const messages = [{ day, offset: -1 }, ...upcoming(day, Date.now())];
    for (const m of messages) {
      const delaySeconds =
        m.offset < 0 ? 0 : Math.max(0, Math.ceil((at(m) - Date.now()) / 1000));
      await send(topic, m, {
        delaySeconds,
        retentionSeconds: 86400,
        idempotencyKey: "gymbro-" + day + "-" + m.offset,
      });
    }
    await redis.set(key, "queued", { ex: 86400 });
    return "queued";
  } catch (e) {
    console.error(
      "Night schedule failed",
      e instanceof Error ? e.name : "error",
    );
    await redis.set(key, "retry", { ex: 45 });
    return "retry";
  }
}
