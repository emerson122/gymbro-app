import { NextRequest } from "next/server";
import { sendTelegramMessage, TelegramUpdate } from "@/lib/telegram";
import { getPlan, savePlan, issue, owner, link } from "@/lib/private";
import { todayHN, reminder, session, summary } from "@/lib/plan";
import { randomSnack, formatSnackMessage } from "@/lib/snacks";
import { updateState } from "@/lib/state";
import { registerCheatDay } from "@/lib/gamification";
export async function POST(req: NextRequest) {
  const secret = process.env.TELEGRAM_WEBHOOK_SECRET;
  if (!secret || req.nextUrl.searchParams.get("secret") !== secret)
    return Response.json({ ok: false }, { status: 401 });
  const msg = ((await req.json()) as TelegramUpdate).message;
  const ok = () => Response.json({ ok: true });
  if (
    !msg?.text ||
    String(msg.chat.id) !== String(await owner()) ||
    msg.chat.id <= 0
  )
    return ok();
  const cmd = msg.text.trim().toLowerCase(),
    p = await getPlan(),
    d = todayHN(),
    s = session(p, d);
  let reply =
    "GymBro · /hoy para consultar la rutina, /entrene para marcarla, /semana para ver el balance, /vincular para conectar la web y /snack para una idea de merienda.";
  if (cmd === "/vincular")
    reply =
      "Pegá este código en Telegram → Vincular en tu app. Es privado y vence en 10 minutos.\n\n" +
      (await issue(String(msg.chat.id))) +
      "\n\n" +
      link();
  if (cmd === "/hoy") reply = reminder(p, d) + "\n" + link();
  if (cmd === "/entrene") {
    p.days[d] = {
      ...p.days[d],
      kind: s.kind,
      mode: p.days[d]?.mode || p.mode,
      complete: true,
      reason: "",
      done: s.items.map((x) => x[0]),
    };
    await savePlan(p);
    reply =
      "Día marcado como cumplido. Podés editar los pasos y evaluar tu técnica en " +
      link();
  }
  if (cmd === "/semana" || cmd === "/racha") {
    const a = summary(p, d);
    reply =
      a.yes +
      " cumplidos · " +
      a.no +
      " omitidos · " +
      (7 - a.yes - a.no) +
      " sin cerrar";
  }
  if (cmd === "/snack") reply = formatSnackMessage(randomSnack());
  if (cmd === "/cai" || cmd === "/caí") {
    await updateState((a) => registerCheatDay(a, "Telegram"));
    reply = "Registro guardado.";
  }
  await sendTelegramMessage(msg.chat.id, reply, {
    parse_mode: undefined,
    disable_web_page_preview: true,
  });
  return ok();
}
