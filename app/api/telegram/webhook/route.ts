import { NextRequest } from "next/server";
import { sendTelegramMessage, TelegramUpdate } from "@/lib/telegram";
import { getPlan, savePlan, hash, issue, owner, link } from "@/lib/private";
import { lifetime, todayHN, reminder, session, summary } from "@/lib/plan";
import { randomSnack, formatSnackMessage } from "@/lib/snacks";
import { updateState } from "@/lib/state";
import { registerCheatDay } from "@/lib/gamification";
export async function POST(req: NextRequest) {
  const secret = process.env.TELEGRAM_WEBHOOK_SECRET;
  if (
    !secret ||
    (req.nextUrl.searchParams.get("secret") !== secret &&
      req.headers.get("x-telegram-bot-api-secret-token") !== hash(secret))
  )
    return Response.json({ ok: false }, { status: 401 });
  const msg = ((await req.json()) as TelegramUpdate).message;
  const ok = () => Response.json({ ok: true });
  if (!msg?.text || msg.chat.id <= 0) return ok();
  const cmd = msg.text.trim().toLowerCase().split(/[@\s]/)[0];
  if (String(msg.chat.id) !== (await owner())) {
    if (cmd === "/vincular" || cmd === "/start")
      await sendTelegramMessage(
        msg.chat.id,
        "Este chat no está autorizado. Pedí el código desde Ajustes en GymBro. Se enviará únicamente al chat privado asociado.",
        { parse_mode: undefined },
      );
    return ok();
  }
  const p = await getPlan(),
    d = todayHN(),
    s = session(p, d);
  let reply =
    "GymBro · /descanso para descansar por dolor, /hoy para consultar la rutina, /entrene para marcarla, /semana para ver el balance, /vincular para conectar la web y /snack para una idea de merienda.";
  if (cmd === "/vincular")
    reply =
      "Pegá este código en Telegram → Vincular en tu app. Es privado y vence en 10 minutos.\n\n" +
      (await issue(String(msg.chat.id))) +
      "\n\n" +
      link();
  if (cmd === "/hoy") reply = reminder(p, d) + "\n" + link();
  if (cmd === "/descanso" && !p.days[d]?.complete) {
    p.days[d] = {
      ...p.days[d],
      kind: s.kind,
      mode: p.days[d]?.mode || p.mode,
      effort: "rest",
      reason: "Dolor o lesión",
      complete: false,
      easy: false,
    };
    await savePlan(p);
    reply =
      "Descanso registrado. Sin más avisos por hoy. No hace falta compensar mañana.";
  }
  if (cmd === "/entrene" && s.rest)
    reply =
      "Hoy registraste descanso. Si querés cambiarlo, reabrí el día en GymBro.";
  if (cmd === "/entrene" && !s.rest) {
    p.days[d] = {
      ...p.days[d],
      kind: s.kind,
      level: s.level,
      effort: s.effort,
      mode: p.days[d]?.mode || p.mode,
      complete: true,
      ...(s.kind === 0 ? { walked: true } : {}),
      reason: "",
      done: s.light
        ? p.days[d]?.done || []
        : Array.from(
            new Set([...(p.days[d]?.done || []), ...s.items.map((x) => x[0])]),
          ),
    };
    await savePlan(p);
    reply =
      "Día finalizado ✓ · " +
      lifetime(p, d) +
      " días de ejercicio desde agosto. Podés evaluar tu técnica en " +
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
      " sin cerrar · " +
      lifetime(p, d) +
      " días de ejercicio desde agosto";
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
