"use client";
import { useState, useEffect, useRef } from "react";
import {
  catalog,
  prescription,
  Effort,
  dayAt,
  lifetime,
  historical,
  startDay,
  Plan,
  Day,
  initial,
  todayHN,
  week,
  shift,
  session,
  summary,
  index,
  reasons,
  Mode,
} from "@/lib/plan";
import "./coach.css";

const icons: Record<string, string> = {
  home: "M3 10 12 3l9 7v11h-6v-7H9v7H3Z",
  week: "M3 6h18v15H3z M7 3v5m10-5v5M3 11h18M8 16h2m4 0h2",
  stats: "M4 20V9m8 11V4m8 16v-7",
  settings:
    "M2 5h11m4 0h5M2 12h4m4 0h12M2 19h11m4 0h5M13 3h4v4h-4zM6 10h4v4H6zM13 17h4v4h-4z",
  check: "m4 13 5 5L20 6",
  right: "m9 5 7 7-7 7",
  left: "m15 5-7 7 7 7",
  send: "M2 11 22 3l-4 18-7-6 6-7-9 6z",
  clock: "M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l3 2",
  play: "M6 3v18l15-9Z",
  weight: "M2 10v4m3-8v12m3-14v16m0-8h8m0-8v16m3-14v12m3-8v4",
  close: "m5 5 14 14M19 5 5 19",
  walk: "M13 4a1.5 1.5 0 1 1 3 0 1.5 1.5 0 1 1-3 0M5 12l2-4 5-1 4 5h4m-8-5-2 7 5 3 1 5m-6-8-2 4-5 3",
};
function I({ n }: { n: string }) {
  return (
    <svg
      width="21"
      height="21"
      viewBox="0 0 24 24"
      stroke="currentColor"
      fill="none"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d={icons[n]} />
    </svg>
  );
}
function Art({ walk }: { walk: boolean }) {
  return (
    <svg aria-hidden className="art" viewBox="0 0 220 185">
      <defs>
        <linearGradient id="metal">
          <stop stopColor="#fafef2" />
          <stop offset=".4" stopColor="#80877f" />
          <stop offset="1" stopColor="#202524" />
        </linearGradient>
        <linearGradient id="rubber" x2="0" y2="1">
          <stop stopColor="#485048" />
          <stop offset=".42" stopColor="#1c221e" />
          <stop offset="1" stopColor="#090e0b" />
        </linearGradient>
      </defs>
      {Array.from({ length: 18 }, (_, i) => (
        <path
          key={i}
          d={
            "M" +
            (i * 8 - 60) +
            " 200 Q" +
            (i * 5 + 80) +
            " 128 " +
            (i * 9 + 50) +
            " 65 T" +
            (i * 7 + 120) +
            " -20"
          }
          fill="none"
          stroke="#26381f"
          opacity=".21"
        />
      ))}
      {walk ? (
        <g fill="#141b12">
          <circle cx="154" cy="35" r="14" />
          <path d="m129 49 16 5 7 38 34 6-2 10-45-5-5-24-20 32 27 19-9 48-14-1 4-38-38-21 27-47-24 6-17 19-9-7 22-30zM85 123l16 10-17 26-50-5v-12l39-2Z" />
        </g>
      ) : (
        <g transform="rotate(-33 126 92)">
          <rect
            x="49"
            y="82"
            width="150"
            height="21"
            rx="5"
            fill="url(#metal)"
          />
          {Array.from({ length: 16 }, (_, i) => (
            <path
              key={i}
              stroke="#151e18"
              opacity=".5"
              d={"M" + (92 + i * 4) + " 84l-4 15"}
            />
          ))}
          {[0, 1].map((i) => (
            <g key={i} transform={i ? "translate(250 0) scale(-1 1)" : ""}>
              <rect
                x="64"
                y="47"
                width="25"
                height="91"
                rx="8"
                fill="url(#rubber)"
                stroke="#687066"
              />
              <rect
                x="37"
                y="38"
                width="30"
                height="109"
                rx="9"
                fill="url(#rubber)"
                stroke="#515b52"
              />
              <ellipse
                cx="39"
                cy="92"
                rx="19"
                ry="54"
                fill="#121813"
                stroke="#656e60"
                strokeWidth="2"
              />
              <ellipse
                cx="39"
                cy="92"
                rx="13"
                ry="42"
                fill="none"
                stroke="#b4ed54"
                strokeWidth="2"
              />
              <ellipse cx="38" cy="92" rx="7" ry="16" fill="url(#metal)" />
            </g>
          ))}
        </g>
      )}
    </svg>
  );
}
const fmt = (d: string, long = false) =>
  new Date(d + "T12:00Z").toLocaleDateString("es-HN", {
    timeZone: "UTC",
    day: "numeric",
    month: long ? "long" : "short",
    ...(long ? { weekday: "long" } : {}),
  });
const number = (n: number) => n.toLocaleString("en-US");
const feedback: Record<string, string> = {
  ok: "Telegram reconoce el bot y el chat privado.",
  config: "Falta configurar el bot o el almacenamiento en Vercel.",
  chat: "No se pudo validar el chat privado. Abrí el bot original, pulsá Iniciar y revisá el chat asociado.",
  token:
    "Telegram rechazó la credencial del bot. Revisá su configuración en Vercel.",
  missing:
    "Falta conectar los comandos del bot. Podés solicitar el código desde aquí.",
  different: "Los comandos llegan a otra dirección. Pedí el código aquí.",
  mismatch: "El bot necesita actualizar su conexión. Pedí el código aquí.",
  delivery:
    "Telegram reportó un problema de entrega. Usá el botón para pedir un código.",
  offline: "No pudimos verificar Telegram. Volvé a intentarlo.",
  wait: "Ya se pidió un código. Revisá Telegram o esperá dos minutos.",
  blocked: "Desbloqueá el bot en Telegram y pulsá Iniciar.",
  sent: "Código enviado al chat privado asociado. Vence en 10 minutos.",
  linked: "Ya estás vinculado. Recargá la página.",
};
function Pair({ cloud }: { cloud: boolean }) {
  const [info, setInfo] = useState("Verificando Telegram…"),
    [busy, setBusy] = useState(false);
  useEffect(() => {
    const c = new AbortController();
    fetch("/api/telegram/pair", { signal: c.signal, cache: "no-store" })
      .then((r) => r.json())
      .then((x) => setInfo(feedback[x.status] || feedback.offline))
      .catch(() => {
        if (!c.signal.aborted) setInfo(feedback.offline);
      });
    return () => c.abort();
  }, []);
  return (
    <>
      <p role="status">{info}</p>
      {!cloud && (
        <button
          className="secondary"
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            try {
              const res = await fetch("/api/telegram/pair", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: "{}",
              });
              const x = await res.json();
              setInfo(feedback[x.status] || feedback.offline);
            } catch {
              setInfo(feedback.offline);
            } finally {
              setBusy(false);
            }
          }}
        >
          <I n="send" />
          {busy ? "Enviando…" : "Enviarme código por Telegram"}
        </button>
      )}
    </>
  );
}
const views = ["home", "week", "stats", "settings"];
const post = (v: unknown) =>
  fetch("/api/plan", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(v),
  });
const local = "gymbro-personal-v1";
export default function Coach() {
  const [p, set] = useState<Plan>(initial),
    [today, date] = useState(""),
    [d, select] = useState(""),
    [tab, view] = useState("home"),
    [id, open] = useState(-1),
    [skip, omit] = useState(false),
    [cloud, connect] = useState(false),
    [ready, enable] = useState(false),
    [status, msg] = useState(""),
    [last, sent] = useState(""),
    [code, input] = useState(""),
    [importing, offer] = useState(false);
  const snapshot = useRef<Plan>(initial);
  const chain = useRef(Promise.resolve()),
    dirty = useRef(false);
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const t = todayHN();
    const v = new URLSearchParams(location.search).get("view");
    if (v && views.includes(v)) view(v);
    async function load() {
      let profile = initial;
      try {
        profile = JSON.parse(localStorage.getItem(local) || "null") || initial;
      } catch {}
      try {
        const a = await (
          await fetch("/api/plan", { cache: "no-store" })
        ).json();
        enable(!!a.ready);
        if (a.plan) {
          offer(!!localStorage.getItem(local));
          profile = a.plan;
          connect(true);
          sent(a.last || "");
        }
      } catch {
        msg("Sin conexión al servidor. Usando los datos de este navegador.");
      }
      snapshot.current = profile;
      set(profile);
      date(t);
      select(t);
    }
    load();
    const timer = setInterval(() => {
      if (todayHN() !== t && !dirty.current) location.reload();
    }, 60000);
    return () => clearInterval(timer);
  }, []);
  useEffect(() => {
    if (id >= 0 || skip) dialog.current?.showModal();
    else dialog.current?.close();
  }, [id, skip]);
  if (!today) return <p style={{ padding: 32 }}>Preparando tu semana…</p>;
  const a: Day = dayAt(p, d),
    s = session(p, d),
    days = week(d),
    cnt = summary(p, d),
    future = d > today || d < startDay;
  const total = lifetime(p, today);
  const dates = Object.keys(p.days).sort().reverse();
  const scores = catalog
    .map((x, i) => {
      const logged = dates.filter(
        (k) => p.days[k].done?.includes(i) || p.days[k].review?.includes(i),
      );
      return {
        i,
        name: x[0],
        times: logged.length,
        bad: logged.filter((k) => p.days[k].review?.includes(i)).length,
        recent: p.days[logged[0]]?.review?.includes(i),
      };
    })
    .filter((x) => x.times)
    .sort((x, y) => y.bad - x.bad);
  function save(next: Plan, delta: Partial<Plan>) {
    snapshot.current = next;
    set(next);
    if (!cloud) {
      try {
        localStorage.setItem(local, JSON.stringify(next));
      } catch {
        msg("No se pudo guardar en este navegador.");
      }
      return;
    }
    dirty.current = true;
    chain.current = chain.current.then(async () => {
      try {
        if (!(await post(delta)).ok) throw Error();
        if (delta === next) msg("");
      } catch {
        msg(
          "Falló la sincronización. Conservá esta pestaña abierta y reintentá.",
        );
      }
    });
    const pending = chain.current;
    pending.then(() => {
      if (pending === chain.current) dirty.current = false;
    });
  }
  function edit(change: Day) {
    if (future || d < startDay) return;
    const current = snapshot.current;
    const day = {
      mode: current.mode,
      kind: s.kind,
      level: s.level,
      effort: s.effort,
      ...dayAt(current, d),
      ...change,
    };
    save(
      { ...current, days: { ...current.days, [d]: day } },
      { days: { [d]: day } },
    );
  }
  function choose(effort: Effort) {
    edit({
      effort,
      easy: false,
      reason: effort === "rest" ? "Dolor o lesión" : "",
      complete: false,
    });
  }
  function go(k: string, v = "home") {
    select(k);
    view(v);
    open(-1);
    omit(false);
    window.scrollTo(0, 0);
  }
  function toggle(i: number, field: "done" | "review") {
    const arr = a[field] || [],
      remove = arr.includes(i);
    edit({
      ...(i === 19 && field === "done" ? { walked: !remove } : {}),
      [field]: remove ? arr.filter((n) => n !== i) : [...arr, i],
      ...(field === "done"
        ? { complete: remove ? false : a.complete, reason: "" }
        : {}),
    });
  }
  const flag = (k: string) =>
    dayAt(p, k).complete ? "yes" : dayAt(p, k).reason ? "no" : "";
  const row = (k: string) => {
    const b = dayAt(p, k),
      r = session(p, k);
    return (
      <button key={k} className="row" onClick={() => go(k)}>
        <span className={"disc " + flag(k)}>
          <I
            n={
              flag(k) === "yes"
                ? "check"
                : flag(k) === "no"
                  ? "close"
                  : r.kind
                    ? "weight"
                    : "walk"
            }
          />
        </span>
        <span className="grow">
          <b>{fmt(k, true)}</b>
          <small>
            {r.title}{" "}
            {r.goal ? "· " + number(r.goal) + " pasos" : "· Sin meta de pasos"}{" "}
            {r.moved ? "· Reprogramado" : ""}
          </small>
        </span>
        <small>
          {b?.complete
            ? "Cumplido"
            : b?.reason || (k < today ? "Sin registro" : "")}
        </small>
        <I n="right" />
      </button>
    );
  };
  const change = (mode: Mode) => save({ ...p, mode }, { mode });
  const target = s.items.filter(([i]) => a.done?.includes(i)).length;
  const nav = (
    <div className="between">
      <button
        aria-label="Semana anterior"
        onClick={() => go(shift(d, -7), tab)}
      >
        <I n="left" />
      </button>
      <button onClick={() => go(today, tab)}>
        {fmt(days[0])} — {fmt(days[6])}
      </button>
      <button
        aria-label="Semana siguiente"
        onClick={() => go(shift(d, 7), tab)}
      >
        <I n="right" />
      </button>
    </div>
  );
  const modeSwitch = (
    <div className="switch">
      {(["muscle", "loss"] as const).map((m, i) => (
        <button key={m} aria-pressed={p.mode === m} onClick={() => change(m)}>
          <I n={i ? "walk" : "weight"} />
          {i ? "Perder peso" : "Ganar músculo"}
        </button>
      ))}
    </div>
  );
  const x = catalog[id],
    past = dates.filter((k) => k < d && p.days[k].review?.includes(id));
  return (
    <div className="coach">
      <header className="between">
        <button className="brand" onClick={() => go(today)}>
          <i>
            <I n="weight" />
          </i>
          GYM<span>BRO</span>
        </button>
        <button className="connect" onClick={() => view("settings")}>
          <I n="send" />
          {cloud ? "Vinculado" : "Telegram"}
        </button>
      </header>
      {status && (
        <p role="alert" className="warning">
          {status}{" "}
          {cloud && <button onClick={() => save(p, p)}>Reintentar</button>}
        </p>
      )}
      {importing && (
        <section>
          Tenés registros locales. Podés importar los días que faltan en tu
          cuenta sin reemplazar los existentes.
          <div className="between">
            <button onClick={() => offer(false)}>Después</button>
            <button
              onClick={async () => {
                const old: Plan = JSON.parse(
                  localStorage.getItem(local) || "null",
                );
                const merged = {
                  ...p,
                  mode: dates.length ? p.mode : old.mode,
                  days: { ...old.days, ...p.days },
                };
                if ((await post(merged)).ok) {
                  localStorage.removeItem(local);
                  snapshot.current = merged;
                  set(merged);
                  offer(false);
                } else
                  msg(
                    "No se pudo importar. Tus registros locales se conservan.",
                  );
              }}
            >
              Importar
            </button>
          </div>
        </section>
      )}
      {tab === "home" && (
        <>
          <small className="eyebrow">
            {fmt(d, true)} {d === today ? " · HOY" : ""}
          </small>
          <h1>Tu entrenamiento</h1>
          {modeSwitch}
          {a.mode && a.mode !== p.mode && (
            <p>
              Este día conserva el plan que registraste. El cambio se aplica a
              los días sin empezar.
            </p>
          )}
          {!historical(d) && (
            <section className="effort">
              <div className="between">
                <b>¿Cómo te sentís hoy?</b>
                {s.kind > 0 && !s.rest && !s.light && (
                  <em>Nivel {s.level} de 3</em>
                )}
              </div>
              <div className="choices">
                {(
                  [
                    ["gradual", s.kind ? "Gradual" : "Normal"],
                    ...(s.kind ? [["strong", "Intenso"]] : []),
                    ["light", "Molestia leve"],
                    ["rest", "Descanso"],
                    ...(s.kind ? [["arms", "Descansar bíceps"]] : []),
                  ] as [Effort, string][]
                ).map(([key, label]) => (
                  <button
                    key={key}
                    disabled={future || !!a.complete || !!a.reason}
                    aria-pressed={s.effort === key}
                    onClick={() => choose(key)}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <p>{s.guide}</p>
              {!s.rest && (
                <small>
                  Si el dolor te limita, elegí Descanso. Cierra el día y pausa
                  los avisos del bot si estás vinculado.
                </small>
              )}
              {s.rest && (
                <p>
                  Si sentís debilidad marcada, dolor muy intenso, hinchazón
                  importante u orina oscura, buscá atención médica urgente.
                </p>
              )}
              {s.rest && !cloud && (
                <p>
                  Para silenciar Telegram sin vincular la web, enviá{" "}
                  <b>/descanso</b> al bot.
                </p>
              )}
            </section>
          )}
          {!s.rest && (
            <article>
              <Art walk={s.walk} />
              <div className="heroText">
                <strong>
                  {s.moved ? "REPROGRAMADO" : !s.walk ? "FUERZA" : "CAMINATA"}
                </strong>
                <h2>{s.title}</h2>
                <div className="line">
                  <I n="clock" />
                  {s.minutes
                    ? s.minutes +
                      " min" +
                      (!s.walk ? " · " + s.items.length + " ejercicios" : "")
                    : number(s.goal) + " pasos"}
                </div>
                <button
                  className="dark"
                  onClick={() =>
                    document
                      .getElementById("routine")
                      ?.scrollIntoView({ behavior: "smooth" })
                  }
                >
                  {a.complete
                    ? "Ver registro"
                    : future
                      ? "Ver rutina"
                      : target
                        ? "Continuar"
                        : "Empezar"}{" "}
                  <I n="right" />
                </button>
              </div>
            </article>
          )}
          <section className="between lifetime">
            <span className="disc">
              <I n="stats" />
            </span>
            <span className="grow">
              <b>Días de ejercicio</b>
              <small>Desde el 29 de agosto de 2026</small>
            </span>
            <strong aria-live="polite">{number(total)}</strong>
          </section>
          <section>
            <div className="between">
              <button onClick={() => view("week")}>
                <b>
                  {days.includes(today)
                    ? "Esta semana"
                    : "Semana del " + fmt(days[0])}
                </b>
                <I n="right" />
              </button>
              <small>
                <em>{cnt.yes}/7</em> cumplidos · {cnt.no} omitidos
              </small>
            </div>
            <div className="days">
              {days.map((k, i) => (
                <button
                  key={k}
                  aria-label={fmt(k, true)}
                  className={
                    flag(k) +
                    (d === k ? " selected" : "") +
                    (k === today ? " now" : "")
                  }
                  onClick={() => select(k)}
                >
                  {"LMXJVSD"[i]}
                  <b>
                    {flag(k) ? (
                      <I n={flag(k) === "yes" ? "check" : "close"} />
                    ) : (
                      Number(k.slice(-2))
                    )}
                  </b>
                </button>
              ))}
            </div>
          </section>
          {s.kind > 0 && s.goal > 0 && (
            <section className="between walkGoal">
              <div>
                <b>Caminata</b>
                <small>Meta · {number(s.goal)} pasos</small>
              </div>
              <button
                disabled={future}
                className="secondary"
                aria-pressed={!!a.walked}
                onClick={() => edit({ walked: !a.walked })}
              >
                <I n="check" />
                {a.walked ? "Completada" : "La completé"}
              </button>
            </section>
          )}
          {!s.rest && (
            <>
              <div id="routine" className="between">
                <h3>{!s.walk ? "Ejercicios" : "Guía de caminata"}</h3>
                <small>
                  {target} de {s.items.length}
                </small>
              </div>
              {!s.walk && (
                <p>
                  {s.light
                    ? "Empezá sin peso y dejá al menos 4 repeticiones en reserva."
                    : "Descansá 90–180 s entre series. Si aparece dolor, detenete."}
                </p>
              )}
              {s.items.map(([i, n]) => (
                <div key={i} className="row">
                  <button
                    disabled={future}
                    aria-label={"Completar " + catalog[i][0]}
                    aria-pressed={!!a.done?.includes(i)}
                    className="box"
                    onClick={() => toggle(i, "done")}
                  >
                    <I n="check" />
                  </button>
                  <button className="grow detail" onClick={() => open(i)}>
                    <span className="grow">
                      <b>{catalog[i][0]}</b>
                      <small>
                        {i === 19
                          ? s.light
                            ? "Opcional"
                            : number(s.goal) + " pasos"
                          : n + " × " + prescription(i, s.level, s.light)}{" "}
                        · {catalog[i][1]}
                      </small>
                      {a.review?.includes(i) ? (
                        <em>Revisar técnica</em>
                      ) : scores.find((y) => y.i === i)?.recent &&
                        !a.done?.includes(i) ? (
                        <em>Repasá antes de empezar</em>
                      ) : null}
                    </span>
                    <I n="play" />
                  </button>
                </div>
              ))}
              {s.kind > 0 && !s.light && !future && !a.reason && (
                <section className="effort">
                  <label>
                    <input
                      type="checkbox"
                      checked={!!a.easy}
                      onChange={(e) => edit({ easy: e.target.checked })}
                    />{" "}
                    Terminé con buena técnica y sin dolor
                  </label>
                  <p>
                    Dos sesiones cómodas del mismo grupo te permiten subir de
                    nivel. Si marcás dudas de técnica o dolor, volvemos a
                    empezar suave. Podés actualizar esta valoración después.
                  </p>
                </section>
              )}
            </>
          )}
          {future ? (
            <p>
              {d < startDay
                ? "Fecha anterior al inicio del registro."
                : "Vista previa. El registro se habilita el " + fmt(d) + "."}
            </p>
          ) : a.reason || a.complete ? (
            <section>
              <b>
                {a.complete ? "✓ Día cumplido" : "Día omitido · " + a.reason}
              </b>
              <p>
                {a.reason
                  ? session(p, shift(d, 1)).moved
                    ? "Pasamos la sesión al " + fmt(shift(d, 1)) + "."
                    : "Retomá el calendario cuando estés listo, sin duplicar sesiones."
                  : "Día incluido en el total acumulado."}
              </p>
              <button
                className="secondary"
                onClick={() =>
                  edit({
                    complete: false,
                    reason: "",
                    easy: false,
                    ...(s.rest ? { effort: "gradual" as const } : {}),
                  })
                }
              >
                Reabrir día
              </button>
            </section>
          ) : (
            <>
              <p>
                {s.light
                  ? "Marcá solo los movimientos que hiciste. Si no pudiste moverte con comodidad, elegí Descanso."
                  : historical(d)
                    ? "Caminata registrada desde agosto."
                    : "Finalizar suma un solo día al total. No necesitás anotar pasos."}
              </p>
              <button
                className="primary"
                onClick={() =>
                  edit({
                    complete: true,
                    ...(s.kind === 0 ? { walked: true } : {}),
                    reason: "",
                    done: s.light
                      ? a.done || []
                      : Array.from(
                          new Set([
                            ...(a.done || []),
                            ...s.items.map((x) => x[0]),
                          ]),
                        ),
                  })
                }
              >
                <I n="check" /> Finalizado
              </button>
              <button className="secondary" onClick={() => omit(true)}>
                No pude completar el día
              </button>
            </>
          )}
          {!cloud && (
            <p>
              Guardado en este navegador.{" "}
              <button onClick={() => view("settings")}>
                Vincular con Telegram
              </button>
            </p>
          )}
        </>
      )}
      {tab === "week" && (
        <>
          <h1>Mi semana</h1>
          {nav}
          <section>
            <h3>
              {cnt.yes} cumplidos · {cnt.no} omitidos
            </h3>
            <p>
              {7 - cnt.yes - cnt.no} días sin cerrar · {number(total)} días de
              ejercicio desde agosto
            </p>
            <progress max="7" value={cnt.yes} />
          </section>
          {days.map(row)}
          <p>
            Una sesión corta omitida por trabajo, viaje o falta de tiempo puede
            pasar al miércoles o viernes libre. Si ya empezaste, hay dolor o
            falta descanso, seguimos el calendario sin acumular carga.
          </p>
        </>
      )}
      {tab === "stats" && (
        <>
          <h1>Mi técnica</h1>
          <p>
            Marcá «Revisar técnica» en la guía de un ejercicio. Acá verás
            cuántas veces tuviste dudas y qué practicar en tu próxima sesión.
          </p>
          {!scores.length && (
            <section>
              Aún no registraste ejercicios.{" "}
              <button onClick={() => go(today)}>Ir a hoy</button>
            </section>
          )}
          {scores.map((y) => (
            <button className="row" key={y.i} onClick={() => open(y.i)}>
              <span className="grow">
                <b>{y.name}</b>
                <small>
                  {y.bad} con dudas de {y.times} registros
                </small>
                {y.recent && <em>{catalog[y.i][5]}</em>}
              </span>
              <I n="right" />
            </button>
          ))}
          <h3>Historial</h3>
          {dates.map(row)}
        </>
      )}
      {tab === "settings" && (
        <>
          <h1>Mi plan</h1>
          {modeSwitch}
          <section>
            <h3>{p.mode === "loss" ? "60,000" : "50,000"} pasos por semana</h3>
            <p>
              Martes y jueves · hasta 40 min de fuerza y{" "}
              {p.mode === "loss" ? "6,000" : "5,000"} pasos.
              <br />
              Sábado y domingo · hasta 55 min y{" "}
              {p.mode === "loss" ? "9,000" : "5,000"} pasos.
              <br />
              Lunes, miércoles y viernes · 10,000 pasos, sin pesas.
            </p>
            <p>
              Las metas son orientativas. Los días de molestia leve o descanso
              no exigen pasos. Ambos planes conservan cuatro sesiones de fuerza.
              Los cambios se aplican a días sin registro.
            </p>
          </section>
          <section>
            <h3>Telegram</h3>
            <Pair cloud={cloud} />
            <p>
              {ready
                ? "Avisos configurados"
                : "Conexión del bot pendiente de verificar"}{" "}
              · Honduras
            </p>
            <p>
              Avisos de Honduras desde las 10 p. m. cada 30 minutos. A las 11
              pasan a cada 10 y desde las 11:30 a cada 5. Si el día sigue
              abierto, a medianoche recibís un mensaje de ánimo.
            </p>
            <p>
              Finalizá el día en la app vinculada o enviá <b>/entrene</b> al
              bot. Registrar una omisión también detiene los avisos. La sesión
              se renueva al abrir la app en este navegador.
            </p>
            {cloud ? (
              <>
                <label>
                  <input
                    type="checkbox"
                    checked={p.alerts}
                    onChange={() =>
                      save({ ...p, alerts: !p.alerts }, { alerts: !p.alerts })
                    }
                  />{" "}
                  Avisos nocturnos
                </label>
                <p>
                  {last
                    ? "Último envío confirmado · " + last
                    : "Sin envíos confirmados todavía."}
                </p>
                <button
                  className="secondary"
                  onClick={async () => {
                    await chain.current;
                    if ((await post({ logout: true })).ok) location.reload();
                  }}
                >
                  Cerrar sesión
                </button>
                <a href="/settings">Registro de peso ↗</a> ·{" "}
                <a href="/snacks">Meriendas ↗</a>
              </>
            ) : (
              <>
                <p>
                  También podés escribir <b>/vincular</b> en el chat privado del
                  bot GymBro ya asociado. Pegá el código de un solo uso aquí
                  antes de 10 minutos. Nunca ingresés el token del bot.
                </p>
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    try {
                      if ((await post({ code: code.trim() })).ok)
                        location.reload();
                      else
                        msg(
                          "Código inválido o vencido. Pedí otro con /vincular.",
                        );
                    } catch {
                      msg("No se pudo conectar.");
                    }
                  }}
                >
                  <input
                    required
                    aria-label="Código de vinculación"
                    placeholder="Código privado"
                    value={code}
                    onChange={(e) => input(e.target.value)}
                  />
                  <button className="primary">Vincular</button>
                </form>
                <p>
                  Hasta vincular, tus datos se guardan solo aquí y el bot usa su
                  plan guardado.
                </p>
              </>
            )}
          </section>
        </>
      )}
      <nav>
        {views.map((v, i) => (
          <button
            key={v}
            aria-current={tab === v ? "page" : undefined}
            onClick={() => go(today, v)}
          >
            <I n={v} />
            {["Hoy", "Semana", "Técnica", "Ajustes"][i]}
          </button>
        ))}
      </nav>
      <dialog
        ref={dialog}
        onCancel={() => {
          open(-1);
          omit(false);
        }}
      >
        <button
          aria-label="Cerrar"
          className="close"
          onClick={() => {
            open(-1);
            omit(false);
          }}
        >
          <I n="close" />
        </button>
        {skip ? (
          <>
            <h3>¿Qué pasó hoy?</h3>
            <p>El registro conserva los ejercicios que ya hiciste.</p>
            {reasons.map((r) => (
              <button
                className="row"
                key={r}
                onClick={() => {
                  edit({ reason: r, complete: false });
                  omit(false);
                }}
              >
                {r}
              </button>
            ))}
          </>
        ) : (
          x && (
            <>
              <small className="eyebrow">{x[1]}</small>
              <h3>{x[0]}</h3>
              <iframe
                key={x[3]}
                title={"Demostración de " + x[0]}
                className="demo"
                src={
                  "https://www.youtube-nocookie.com/embed/" +
                  x[3] +
                  "?playsinline=1&rel=0"
                }
                referrerPolicy="strict-origin-when-cross-origin"
                allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                allowFullScreen
              />
              <a
                className="primary"
                target="_blank"
                rel="noopener noreferrer"
                href={"https://www.youtube.com/watch?v=" + x[3]}
              >
                <I n="play" /> Abrir en YouTube ↗
              </a>
              <ol>
                {x[4].split("|").map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ol>
              <p className="tip">{x[5]}</p>
              {past.length > 0 && (
                <p>
                  Última duda · {fmt(past[0])}{" "}
                  {p.days[past[0]].notes?.[id] || ""}
                </p>
              )}
              {tab === "home" && !future && (
                <>
                  <button
                    className="secondary"
                    aria-pressed={!!a.review?.includes(id)}
                    onClick={() => toggle(id, "review")}
                  >
                    {a.review?.includes(id)
                      ? "✓ Duda registrada · Desmarcar"
                      : "Revisar técnica · Creo que lo hice mal"}
                  </button>
                  <input
                    aria-label="Notas"
                    maxLength={180}
                    placeholder="Peso, repeticiones o dudas…"
                    defaultValue={a.notes?.[id] || ""}
                    key={id}
                    onBlur={(e) => {
                      if (e.target.value !== (a.notes?.[id] || ""))
                        edit({ notes: { ...a.notes, [id]: e.target.value } });
                    }}
                  />
                </>
              )}
            </>
          )
        )}
      </dialog>
    </div>
  );
}
