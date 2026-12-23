import { NextRequest } from "next/server";
import { redis } from "@/lib/redis";
import { owner, issue, authorized } from "@/lib/private";
import { sendTelegramMessage } from "@/lib/telegram";
export const dynamic = "force-dynamic";
function result(status: string) {
  return Response.json(
    { status },
    { headers: { "Cache-Control": "no-store" } },
  );
}
async function telegram(method: string, body: object = {}) {
  const r = await fetch(
    "https://api.telegram.org/bot" +
      process.env.TELEGRAM_BOT_TOKEN?.trim() +
      "/" +
      method,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(7000),
      cache: "no-store",
    },
  );
  return r.json();
}
async function check() {
  if (
    !redis ||
    !process.env.TELEGRAM_BOT_TOKEN ||
    !process.env.TELEGRAM_WEBHOOK_SECRET
  )
    return "config";
  const id = await owner();
  if (!id || !/^\d+$/.test(id)) return "chat";
  const [hook, chat] = await Promise.all([
    telegram("getWebhookInfo"),
    telegram("getChat", { chat_id: id }),
  ]);
  if (!hook.ok)
    return [401, 404].includes(hook.error_code) ? "token" : "offline";
  if (!chat.ok || chat.result?.type !== "private") return "chat";
  if (!hook.result.url) return "missing";
  const url = new URL(hook.result.url);
  if (
    url.origin !==
      new URL(process.env.APP_URL || "https://gymbro-app-kohl.vercel.app")
        .origin ||
    url.pathname !== "/api/telegram/webhook"
  )
    return "different";
  if (
    url.searchParams.has("secret") &&
    url.searchParams.get("secret") !== process.env.TELEGRAM_WEBHOOK_SECRET
  )
    return "mismatch";
  if (
    hook.result.last_error_date > Date.now() / 1000 - 600 &&
    hook.result.pending_update_count
  )
    return "delivery";
  return "ok";
}
export async function GET() {
  try {
    if (!redis) return result("config");
    const key = "gymbro:health:pair:v2";
    const cached = await redis.get<string>(key);
    if (cached) return result(cached);
    const status = await check();
    await redis.set(key, status, { ex: 60 });
    return result(status);
  } catch {
    return result("offline");
  }
}
export async function POST(req: NextRequest) {
  if (
    req.headers.get("content-type") !== "application/json" ||
    req.headers.get("sec-fetch-site") !== "same-origin"
  )
    return Response.json({ ok: false }, { status: 403 });
  try {
    if (!redis || !process.env.TELEGRAM_BOT_TOKEN) return result("config");
    const id = await owner();
    if (!id || !/^\d+$/.test(id)) return result("chat");
    if (await authorized()) return result("linked");
    if (!(await redis.set("gymbro:pair:cooldown", "1", { nx: true, ex: 120 })))
      return result("wait");
    const sent = await sendTelegramMessage(
      id,
      "Código privado para vincular GymBro. Vence en 10 minutos. Si no lo pediste, ignoralo. No lo compartás.\n\n" +
        (await issue(id)),
      { parse_mode: undefined },
    );
    return result(
      sent.ok
        ? "sent"
        : sent.status === 403
          ? "blocked"
          : sent.status === 401
            ? "token"
            : "chat",
    );
  } catch {
    return result("offline");
  }
}
