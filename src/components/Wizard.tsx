"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import type { AnswerMap, AnswerValue, OroMap } from "@/db/schema";
import { DOMAINS, ORO_SECTIONS, itemsForAge, type Item } from "@/lib/content";
import { scoreFluency } from "@/lib/scoring";

type Props = {
  id: number;
  childName: string;
  ageLabel: string;
  ageMonths: number;
  domains: string[];
  initialAnswers: AnswerMap;
  initialOro: OroMap;
  initialOroNotes: string;
  initialNotes: string;
};

const SOUND_OPTS = [
  { label: "Düzgün", v: 1, t: undefined, cls: "bg-emerald-600 text-white border-emerald-600" },
  { label: "Əvəzetmə", v: 0, t: "Əvəzetmə", cls: "bg-orange-500 text-white border-orange-500" },
  { label: "Buraxma", v: 0, t: "Buraxma", cls: "bg-red-500 text-white border-red-500" },
  { label: "Təhrif", v: 0, t: "Təhrif", cls: "bg-purple-600 text-white border-purple-600" },
];

const idleBtn = "border-slate-300 bg-white text-slate-700 hover:bg-slate-50";

function Stimulus({ item }: { item: Item }) {
  if (!item.stimulus) return null;
  return (
    <div className="my-3 rounded-xl bg-slate-100 px-4 py-4 text-center text-2xl font-bold tracking-wider text-slate-800 md:text-3xl">
      {item.stimulus}
    </div>
  );
}

function Fluency({
  item,
  value,
  ageYears,
  onChange,
}: {
  item: Item;
  value?: AnswerValue;
  ageYears: number;
  onChange: (v: AnswerValue) => void;
}) {
  const [running, setRunning] = useState(false);
  const [start, setStart] = useState(0);
  const [now, setNow] = useState(0);
  const [seconds, setSeconds] = useState<number>(Number(value?.m?.seconds ?? 0));
  const [errors, setErrors] = useState<number>(Number(value?.m?.errors ?? 0));

  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => setNow(Date.now()), 200);
    return () => clearInterval(t);
  }, [running]);

  function commit(sec: number, err: number) {
    if (sec <= 0) return;
    const r = scoreFluency(ageYears, sec, err);
    onChange({
      v: r.v,
      m: { seconds: sec, errors: err, wpm: r.wpm, accuracy: r.accuracy, words: r.words, expected: r.expected },
    });
  }

  const shown = running ? Math.round((now - start) / 100) / 10 : seconds;
  const res = value?.m;

  return (
    <div>
      <div className="my-3 rounded-xl bg-slate-100 p-4 text-lg leading-relaxed text-slate-800">{item.passage}</div>
      <div className="flex flex-wrap items-end gap-4">
        <div className="text-3xl font-extrabold tabular-nums">{shown.toFixed(1)} san.</div>
        {!running ? (
          <button
            className="btn"
            onClick={() => {
              setStart(Date.now());
              setNow(Date.now());
              setRunning(true);
            }}
          >
            ▶ Başla
          </button>
        ) : (
          <button
            className="btn !bg-red-600 hover:!bg-red-700"
            onClick={() => {
              const sec = Math.max(1, Math.round((Date.now() - start) / 1000));
              setRunning(false);
              setSeconds(sec);
              commit(sec, errors);
            }}
          >
            ■ Dayan
          </button>
        )}
        <div>
          <label className="label">Vaxt (san.)</label>
          <input
            type="number"
            min={0}
            className="input !w-28"
            value={seconds || ""}
            onChange={(e) => {
              const s = Number(e.target.value);
              setSeconds(s);
              commit(s, errors);
            }}
          />
        </div>
        <div>
          <label className="label">Səhv sayı</label>
          <input
            type="number"
            min={0}
            className="input !w-28"
            value={errors}
            onChange={(e) => {
              const er = Math.max(0, Number(e.target.value));
              setErrors(er);
              commit(seconds, er);
            }}
          />
        </div>
      </div>
      {res && (
        <div className="mt-3 flex flex-wrap gap-2 text-sm">
          <span className="rounded-lg bg-indigo-50 px-3 py-1 font-semibold text-indigo-700">{String(res.wpm)} söz/dəq.</span>
          <span className="rounded-lg bg-indigo-50 px-3 py-1 font-semibold text-indigo-700">Dəqiqlik {String(res.accuracy)}%</span>
          <span className="rounded-lg bg-slate-100 px-3 py-1 text-slate-600">Yaş normasına yaxın: ≈{String(res.expected)}</span>
          <span className="rounded-lg bg-slate-100 px-3 py-1 text-slate-600">Xal: {value?.v}/2</span>
        </div>
      )}
    </div>
  );
}

function ItemCard({
  item,
  value,
  ageYears,
  onSet,
  onClear,
  n,
}: {
  item: Item;
  value?: AnswerValue;
  ageYears: number;
  onSet: (v: AnswerValue) => void;
  onClear: () => void;
  n: number;
}) {
  const pick = (v: AnswerValue) => {
    if (value && value.v === v.v && value.t === v.t) onClear();
    else onSet(v);
  };
  return (
    <div className={`card !p-4 ${value ? "border-indigo-200" : ""}`}>
      <div className="flex gap-3">
        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-bold text-slate-600">
          {n}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-sm text-slate-700">{item.prompt}</p>
          <Stimulus item={item} />
          {item.expected && (
            <p className="mb-2 text-xs font-medium text-emerald-700">✔ Düzgün cavab / meyar: {item.expected}</p>
          )}
          {item.kind === "binary" && (
            <div className="flex gap-2">
              <button
                className={`rounded-lg border px-4 py-2 text-sm font-semibold ${value?.v === 1 ? "border-emerald-600 bg-emerald-600 text-white" : idleBtn}`}
                onClick={() => pick({ v: 1 })}
              >
                ✓ Düzgün
              </button>
              <button
                className={`rounded-lg border px-4 py-2 text-sm font-semibold ${value && value.v === 0 ? "border-red-500 bg-red-500 text-white" : idleBtn}`}
                onClick={() => pick({ v: 0 })}
              >
                ✗ Səhv
              </button>
            </div>
          )}
          {item.kind === "score3" && (
            <div className="flex flex-wrap gap-2">
              {[
                { v: 2, l: "Düzgün (2)", c: "border-emerald-600 bg-emerald-600 text-white" },
                { v: 1, l: "Qismən (1)", c: "border-amber-500 bg-amber-500 text-white" },
                { v: 0, l: "Səhv / yoxdur (0)", c: "border-red-500 bg-red-500 text-white" },
              ].map((o) => (
                <button
                  key={o.v}
                  className={`rounded-lg border px-4 py-2 text-sm font-semibold ${value?.v === o.v ? o.c : idleBtn}`}
                  onClick={() => pick({ v: o.v })}
                >
                  {o.l}
                </button>
              ))}
            </div>
          )}
          {item.kind === "fluency" && (
            <Fluency item={item} value={value} ageYears={ageYears} onChange={onSet} />
          )}
        </div>
      </div>
    </div>
  );
}

export default function Wizard(p: Props) {
  const router = useRouter();
  const [answers, setAnswers] = useState<AnswerMap>(p.initialAnswers);
  const [oro, setOro] = useState<OroMap>(p.initialOro);
  const [oroNotes, setOroNotes] = useState(p.initialOroNotes);
  const [notes, setNotes] = useState(p.initialNotes);
  const [save, setSave] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [finishing, setFinishing] = useState(false);
  const dirty = useRef(false);
  const ageYears = p.ageMonths / 12;

  const steps = useMemo(() => {
    const ds = DOMAINS.filter((d) => p.domains.includes(d.id)).map((d) => ({
      key: d.id,
      domain: d,
      items: itemsForAge(d, ageYears),
    }));
    const list: { key: string; domain?: (typeof DOMAINS)[number]; items: Item[] }[] = [...ds];
    if (p.domains.includes("oro")) list.push({ key: "oro", items: [] });
    list.push({ key: "final", items: [] });
    return list;
  }, [p.domains, ageYears]);

  const [step, setStep] = useState(0);
  const cur = steps[step];

  useEffect(() => {
    if (!dirty.current) return;
    const t = setTimeout(async () => {
      setSave("saving");
      try {
        const res = await fetch(`/api/assessments/${p.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ answers, oro, oroNotes, notes }),
        });
        setSave(res.ok ? "saved" : "error");
      } catch {
        setSave("error");
      }
    }, 700);
    return () => clearTimeout(t);
  }, [answers, oro, oroNotes, notes, p.id]);

  function setAnswer(id: string, v: AnswerValue) {
    dirty.current = true;
    setAnswers((a) => ({ ...a, [id]: v }));
  }
  function clearAnswer(id: string) {
    dirty.current = true;
    setAnswers((a) => {
      const n = { ...a };
      delete n[id];
      return n;
    });
  }

  function toggleOro(fieldId: string, optId: string, multi: boolean, level: number, fieldOptions: { id: string; level: number }[]) {
    dirty.current = true;
    setOro((prev) => {
      const curSel = prev[fieldId] ?? [];
      let next: string[];
      if (!multi) {
        next = curSel[0] === optId ? [] : [optId];
      } else if (curSel.includes(optId)) {
        next = curSel.filter((x) => x !== optId);
      } else if (level === 0) {
        next = [optId];
      } else {
        const zero = new Set(fieldOptions.filter((o) => o.level === 0).map((o) => o.id));
        next = [...curSel.filter((x) => !zero.has(x)), optId];
      }
      return { ...prev, [fieldId]: next };
    });
  }

  function go(i: number) {
    setStep(i);
    if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function countFor(s: (typeof steps)[number]) {
    if (s.domain) {
      const done = s.items.filter((i) => answers[i.id]).length;
      return { done, total: s.items.length };
    }
    if (s.key === "oro") {
      const total = ORO_SECTIONS.reduce((n, x) => n + x.fields.length, 0);
      const done = ORO_SECTIONS.reduce((n, x) => n + x.fields.filter((f) => (oro[f.id] ?? []).length > 0).length, 0);
      return { done, total };
    }
    return null;
  }

  async function finish() {
    setFinishing(true);
    const res = await fetch(`/api/assessments/${p.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ answers, oro, oroNotes, notes, status: "completed" }),
    });
    if (!res.ok) {
      setFinishing(false);
      setSave("error");
      return;
    }
    router.push(`/reports/${p.id}`);
  }

  const totalAnswered = steps.reduce((n, s) => n + (s.domain ? s.items.filter((i) => answers[i.id]).length : 0), 0);

  return (
    <div className="space-y-5">
      <div className="card flex flex-wrap items-center justify-between gap-3 !p-4">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wide text-slate-400">Qiymətləndirmə #{p.id}</div>
          <div className="text-lg font-bold">
            {p.childName} <span className="text-sm font-normal text-slate-500">· {p.ageLabel}</span>
          </div>
        </div>
        <div className="text-sm">
          {save === "saving" && <span className="text-slate-500">Saxlanılır…</span>}
          {save === "saved" && <span className="font-medium text-emerald-600">✓ Avtomatik saxlanıldı</span>}
          {save === "error" && <span className="font-medium text-red-600">Saxlama xətası!</span>}
        </div>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {steps.map((s, i) => {
          const c = countFor(s);
          const label = s.domain ? s.domain.name : s.key === "oro" ? "Orofasial müayinə" : "Yekun";
          const icon = s.domain ? s.domain.icon : s.key === "oro" ? "🦷" : "🏁";
          return (
            <button
              key={s.key}
              onClick={() => go(i)}
              className={`shrink-0 rounded-xl border px-3 py-2 text-left text-sm transition ${
                i === step ? "border-indigo-600 bg-indigo-600 text-white" : "border-slate-200 bg-white hover:bg-slate-50"
              }`}
            >
              <div className="font-semibold">
                {icon} {label}
              </div>
              {c && (
                <div className={`text-xs ${i === step ? "text-indigo-100" : "text-slate-500"}`}>
                  {c.done}/{c.total} {c.done === c.total && c.total > 0 ? "✓" : ""}
                </div>
              )}
            </button>
          );
        })}
      </div>

      {cur.domain && (
        <div className="space-y-4">
          <div className="card border-l-4" style={{ borderLeftColor: cur.domain.color }}>
            <h2 className="text-xl font-bold">
              {cur.domain.icon} {cur.domain.name} <span className="text-base font-normal text-slate-500">– {cur.domain.term}</span>
            </h2>
            <p className="mt-1 text-sm text-slate-600">{cur.domain.desc}</p>
            <p className="mt-2 text-xs text-slate-400">
              {p.ageLabel} yaş üçün {cur.items.length} tapşırıq göstərilir.
              {cur.domain.id === "dislaliya" && " Şəkli göstərin, uşaq sözü adlandırsın və ya təkrar etsin; səsin tələffüzünü qiymətləndirin."}
            </p>
          </div>

          {cur.items.length === 0 && (
            <div className="card text-center text-sm text-slate-500">
              Bu yaş üçün bu sahədə uyğun tapşırıq yoxdur. Növbəti bölməyə keçin.
            </div>
          )}

          {cur.domain.id === "dislaliya" ? (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {cur.items.map((it) => {
                const a = answers[it.id];
                return (
                  <div key={it.id} className={`card !p-4 text-center ${a ? (a.v === 1 ? "border-emerald-300 bg-emerald-50/40" : "border-red-300 bg-red-50/40") : ""}`}>
                    <div className="text-5xl">{it.emoji}</div>
                    <div className="mt-2 text-xl font-extrabold">{it.word}</div>
                    <div className="text-xs text-slate-500">
                      hədəf səs: <b className="text-base text-rose-600">/{it.sound}/</b> · {it.pos}
                    </div>
                    <div className="mt-3 grid grid-cols-2 gap-1.5">
                      {SOUND_OPTS.map((o) => {
                        const active = a && a.v === o.v && a.t === o.t;
                        return (
                          <button
                            key={o.label}
                            className={`rounded-lg border px-2 py-1.5 text-xs font-semibold ${active ? o.cls : idleBtn}`}
                            onClick={() => (active ? clearAnswer(it.id) : setAnswer(it.id, { v: o.v, ...(o.t ? { t: o.t } : {}) }))}
                          >
                            {o.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="space-y-5">
              {[...new Set(cur.items.map((i) => i.sub))].map((sub) => (
                <div key={sub}>
                  <h3 className="mb-2 text-sm font-bold uppercase tracking-wide text-slate-500">{sub}</h3>
                  <div className="space-y-3">
                    {cur.items
                      .filter((i) => i.sub === sub)
                      .map((it) => (
                        <ItemCard
                          key={it.id}
                          n={cur.items.indexOf(it) + 1}
                          item={it}
                          value={answers[it.id]}
                          ageYears={ageYears}
                          onSet={(v) => setAnswer(it.id, v)}
                          onClear={() => clearAnswer(it.id)}
                        />
                      ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {cur.key === "oro" && (
        <div className="space-y-4">
          <div className="card border-l-4 border-l-pink-500">
            <h2 className="text-xl font-bold">🦷 Orofasial müayinə</h2>
            <p className="mt-1 text-sm text-slate-600">
              Üz quruluşu, dodaqlar, dişlər, dil, yanaqlar və damaq üzrə müşahidə. Yaşıl – norma, sarı – diqqət tələb edir,
              qırmızı – problem.
            </p>
          </div>
          {ORO_SECTIONS.map((s) => (
            <div key={s.id} className="card">
              <h3 className="text-lg font-bold">
                {s.icon} {s.title}
              </h3>
              <p className="mb-3 text-xs text-slate-500">🔎 {s.how}</p>
              <div className="space-y-4">
                {s.fields.map((f) => {
                  const sel = oro[f.id] ?? [];
                  return (
                    <div key={f.id}>
                      <div className="mb-1.5 text-sm font-semibold text-slate-700">
                        {f.label} {f.multi && <span className="text-xs font-normal text-slate-400">(bir neçə seçim)</span>}
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {f.options.map((o) => {
                          const on = sel.includes(o.id);
                          const col =
                            o.level === 0
                              ? "border-emerald-600 bg-emerald-600 text-white"
                              : o.level === 1
                                ? "border-amber-500 bg-amber-500 text-white"
                                : "border-red-500 bg-red-500 text-white";
                          return (
                            <button
                              key={o.id}
                              className={`rounded-lg border px-3 py-1.5 text-left text-sm font-medium ${on ? col : idleBtn}`}
                              onClick={() => toggleOro(f.id, o.id, !!f.multi, o.level, f.options)}
                            >
                              {o.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
          <div className="card">
            <label className="label">Orofasial müayinə üzrə əlavə qeydlər</label>
            <textarea
              className="input"
              rows={3}
              value={oroNotes}
              onChange={(e) => {
                dirty.current = true;
                setOroNotes(e.target.value);
              }}
              placeholder="Məs.: dilaltı bağ 1/3 qısa, süd dişlərinin itkisi, tonuslar..."
            />
          </div>
        </div>
      )}

      {cur.key === "final" && (
        <div className="space-y-4">
          <div className="card">
            <h2 className="text-xl font-bold">🏁 Yekun</h2>
            <p className="mt-1 text-sm text-slate-600">
              Cəmi {totalAnswered} tapşırıq cavablandırılıb. Hesabat yalnız cavablandırılan tapşırıqlar əsasında hazırlanır.
            </p>
            <ul className="mt-3 space-y-1 text-sm">
              {steps
                .filter((s) => s.key !== "final")
                .map((s) => {
                  const c = countFor(s)!;
                  const label = s.domain ? s.domain.name : "Orofasial müayinə";
                  return (
                    <li key={s.key} className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2">
                      <span>{label}</span>
                      <span className={c.done < c.total ? "font-semibold text-amber-600" : "font-semibold text-emerald-600"}>
                        {c.done}/{c.total}
                      </span>
                    </li>
                  );
                })}
            </ul>
          </div>
          <div className="card">
            <label className="label">Ümumi qeydlər və davranış müşahidələri</label>
            <textarea
              className="input"
              rows={4}
              value={notes}
              onChange={(e) => {
                dirty.current = true;
                setNotes(e.target.value);
              }}
              placeholder="Əməkdaşlıq, diqqət, yorğunluq, motivasiya, valideyn şikayətləri..."
            />
          </div>
          <button className="btn !px-6 !py-3" disabled={finishing || totalAnswered === 0 && Object.keys(oro).length === 0} onClick={finish}>
            {finishing ? "Hesabat hazırlanır..." : "📊 Hesabatı yarat"}
          </button>
        </div>
      )}

      <div className="flex items-center justify-between border-t border-slate-200 pt-4">
        <button className="btn-ghost" disabled={step === 0} onClick={() => go(step - 1)}>
          ← Əvvəlki
        </button>
        <span className="text-sm text-slate-500">
          {step + 1} / {steps.length}
        </span>
        <button className="btn" disabled={step === steps.length - 1} onClick={() => go(step + 1)}>
          Növbəti →
        </button>
      </div>
    </div>
  );
}
