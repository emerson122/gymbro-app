import { cookies } from "next/headers";
import { randomBytes, createHash } from "node:crypto";
import { getState } from "./state";
import { redis, storeGet, storeSet } from "./redis";
import { initial, Plan } from "./plan";
export const key = "gymbro:coach:v1";
export const getPlan = async () => (await storeGet<Plan>(key)) ?? initial;
export const owner = async () =>
  String(
    process.env.TELEGRAM_CHAT_ID || (await getState()).telegramChatId || "",
  ).trim();
export const link = () =>
  process.env.APP_URL ||
  "https://" +
    (process.env.VERCEL_PROJECT_PRODUCTION_URL || "gymbro-app-kohl.vercel.app");
export const hash = (s: string) => createHash("sha256").update(s).digest("hex");
export async function issue(id: string) {
  const token = randomBytes(12).toString("hex");
  if (!redis) throw Error("Redis required");
  await redis.set("gymbro:pair:" + hash(token), "owner:" + id, { ex: 600 });
  return token;
}
export async function authorized() {
  const k = (await cookies()).get("gymbro_session")?.value;
  if (!k || !redis) return false;
  const id = await owner();
  return !!id && (await redis.get("gymbro:auth:" + hash(k))) === "owner:" + id;
}
export async function login(code: string) {
  if (!redis || code.length > 128) return false;
  const id = await owner();
  if (
    !id ||
    (await redis.getdel("gymbro:pair:" + hash(code))) !== "owner:" + id
  )
    return false;
  const token = randomBytes(32).toString("hex"),
    maxAge = 60 * 60 * 24 * 60;
  await redis.set("gymbro:auth:" + hash(token), "owner:" + id, { ex: maxAge });
  (await cookies()).set("gymbro_session", token, {
    maxAge,
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
  });
  return true;
}
export async function savePlan(p: Plan) {
  await storeSet(key, p);
}
