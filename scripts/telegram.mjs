// Only reconcile the production GymBro endpoint. Never take over a different integration.
import { createHash } from "node:crypto";
const env = process.env;
const token = env.TELEGRAM_BOT_TOKEN?.trim(),
  secret = env.TELEGRAM_WEBHOOK_SECRET;
async function call(method, body = {}) {
  const r = await fetch("https://api.telegram.org/bot" + token + "/" + method, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(8000),
  });
  if (!r.ok) throw Error();
  return (await r.json()).result;
}
async function ensure() {
  if (env.VERCEL_ENV !== "production" || !token || !secret) return;
  const endpoint = new URL(
    "/api/telegram/webhook",
    env.APP_URL || "https://gymbro-app-kohl.vercel.app",
  );
  if (endpoint.protocol !== "https:") return;
  const current = await call("getWebhookInfo");
  if (current.url) {
    const old = new URL(current.url);
    if (old.origin !== endpoint.origin || old.pathname !== endpoint.pathname) {
      console.warn("GymBro: another bot integration is in use.");
      return;
    }
  }
  await call("setWebhook", {
    url: endpoint.href,
    secret_token: createHash("sha256").update(secret).digest("hex"),
    allowed_updates: ["message"],
    drop_pending_updates: false,
  });
  console.info("GymBro: Telegram webhook registered.");
}
ensure().catch(() =>
  console.warn("GymBro: check the Telegram connection in Settings."),
);
