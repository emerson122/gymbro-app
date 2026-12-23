// Offset in minutes from 22:00 in Honduras, including the following midnight.
export const offsets = [0, 30, 60, 70, 80, 90, 95, 100, 105, 110, 115, 120];
export type Notice = { day: string; offset: number };
export function at({ day, offset }: Notice) {
  return Date.parse(day + "T22:00:00-06:00") + offset * 60000;
}
export function upcoming(day: string, now: number) {
  return offsets
    .map((offset) => ({ day, offset }))
    .filter((m) => at(m) >= now - 30000);
}
export function inWindow(m: Notice, now: number) {
  const elapsed = now - at(m);
  return (
    offsets.includes(m.offset) &&
    elapsed >= 0 &&
    elapsed < (m.offset === 120 ? 600000 : 240000)
  );
}
export function pending(
  alerts: boolean,
  day?: { complete?: boolean; reason?: string },
) {
  return alerts && !day?.complete && !day?.reason;
}
export function textFor(
  offset: number,
  routine: string,
  link: string,
  days: number,
) {
  if (offset === 120)
    return (
      "💚 Un día sin marcar está bien. Ya sumaste " +
      days +
      " días de ejercicio y ese esfuerzo sigue contando. Descansá tranquilo. Mañana retomá a tu ritmo. ¡Ánimo, no te rindás! 💪"
    );
  const headlines: Record<number, string> = {
    0: "🌙 Son las 10. ¿Cómo te fue hoy?",
    30: "¿Ya terminaste? Te queda registrar el día.",
    60: "Son las 11. Si ya entrenaste, confirmalo en un momento.",
    70: "¿Te quedó pendiente marcar la rutina?",
    80: "Podés cerrar el día desde este chat.",
    90: "Falta media hora para cerrar el día. ¿Cómo te fue?",
    95: "Si necesitás descansar, registralo en GymBro.",
    100: "Quedan 20 minutos. ¿Ya registraste lo de hoy?",
    105: "Un toque y queda guardado tu día.",
    110: "Quedan 10 minutos para registrar tu actividad de hoy.",
    115: "Último aviso del día. Si hoy no se pudo, está bien.",
  };
  return [
    headlines[offset],
    offset === 0 ? routine : "",
    "Si cumpliste, enviá /entrene. Para registrar que no pudiste, abrí GymBro.",
    link,
  ]
    .filter(Boolean)
    .join("\n\n");
}
