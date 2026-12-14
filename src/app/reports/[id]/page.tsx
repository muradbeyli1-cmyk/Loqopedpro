import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/db";
import { assessments, children } from "@/db/schema";
import { and, desc, eq, lt } from "drizzle-orm";
import { Badge, Bar, Gauge, Radar } from "@/components/Charts";
import PrintButton from "@/components/PrintButton";
import { ageText, buildReport, PLANS, SEVERITY, severityOf } from "@/lib/scoring";

export const dynamic = "force-dynamic";

function nextReview(sev: string) {
  if (sev === "severe" || sev === "moderate") return "3 ay";
  if (sev === "mild") return "4–6 ay";
  return "12 ay";
}

export default async function ReportPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const n = Number(id);
  if (!Number.isInteger(n)) notFound();
  const [a] = await db.select().from(assessments).where(eq(assessments.id, n));
  if (!a) notFound();
  const [child] = await db.select().from(children).where(eq(children.id, a.childId));
  if (!child) notFound();

  const rep = buildReport(a.domains, a.answers, a.oro, a.ageMonths);
  const date = (a.completedAt ?? a.createdAt).toLocaleDateString("az-AZ");

  const [prev] = await db
    .select()
    .from(assessments)
    .where(and(eq(assessments.childId, a.childId), eq(assessments.status, "completed"), lt(assessments.createdAt, a.createdAt)))
    .orderBy(desc(assessments.createdAt))
    .limit(1);
  const prevRep = prev ? buildReport(prev.domains, prev.answers, prev.oro, prev.ageMonths) : null;

  const sev = SEVERITY[rep.overallSeverity];
  const ordered = [...rep.results].sort((x, y) => x.pct - y.pct);
  const wrongSounds = rep.results.find((r) => r.id === "dislaliya")?.dislaliya?.wrong ?? [];

  return (
    <div className="space-y-6">
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <Link href={`/children/${child.id}`} className="text-sm font-medium text-indigo-600 hover:underline">
          ← {child.fullName}
        </Link>
        <PrintButton />
      </div>

      {/* Başlıq */}
      <section className="overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-700 to-cyan-600 p-6 text-white md:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-indigo-100">LoqopedPRO · Hesabat №{a.id}</p>
            <h1 className="mt-1 text-2xl font-extrabold md:text-3xl">Loqopedik qiymətləndirmə hesabatı</h1>
            <p className="mt-1 text-indigo-100">Tarix: {date}{a.examiner ? ` · Mütəxəssis: ${a.examiner}` : ""}</p>
          </div>
          <div className="text-5xl">🗣️</div>
        </div>
      </section>

      {/* Uşaq */}
      <section className="card">
        <h2 className="h-section">1. Uşaq haqqında məlumat</h2>
        <div className="grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2 lg:grid-cols-4">
          {[
            ["Ad, soyad", child.fullName],
            ["Doğum tarixi", child.birthDate],
            ["Yaş (qiymətləndirmə zamanı)", ageText(a.ageMonths)],
            ["Cins", child.gender],
            ["Valideyn", child.parentName ?? "—"],
            ["Məktəb / bağça", [child.school, child.grade].filter(Boolean).join(", ") || "—"],
            ["Ana dili", child.language],
            ["Telefon", child.phone ?? "—"],
          ].map(([k, v]) => (
            <div key={k}>
              <div className="text-xs font-semibold uppercase tracking-wide text-slate-400">{k}</div>
              <div className="font-medium">{v}</div>
            </div>
          ))}
        </div>
        {child.history && (
          <div className="mt-4 rounded-xl bg-slate-50 p-3 text-sm">
            <div className="text-xs font-semibold uppercase tracking-wide text-slate-400">Anamnez</div>
            <p className="whitespace-pre-wrap text-slate-700">{child.history}</p>
          </div>
        )}
      </section>

      {/* Xülasə */}
      {rep.results.length > 0 && (
        <section className="card">
          <h2 className="h-section">2. Ümumi nəticə</h2>
          <div className="grid items-center gap-6 md:grid-cols-[auto_1fr]">
            <div className="flex flex-col items-center gap-2">
              <Gauge pct={rep.overallPct} />
              <span
                className="rounded-full border px-3 py-1 text-xs font-bold"
                style={{ background: sev.bg, color: sev.color, borderColor: sev.border }}
              >
                {sev.label}
              </span>
            </div>
            <div className="space-y-3">
              {rep.results.map((r) => (
                <div key={r.id}>
                  <div className="mb-1 flex items-center justify-between text-sm">
                    <span className="font-semibold">
                      {r.icon} {r.name}
                    </span>
                    <span className="flex items-center gap-2">
                      <span className="font-bold">{r.pct}%</span>
                      <Badge pct={r.pct} />
                    </span>
                  </div>
                  <Bar pct={r.pct} />
                </div>
              ))}
              <p className="text-xs text-slate-400">
                Şaquli xətlər 70% və 85% hədlərini göstərir (85%+ yaşa uyğun · 70–84% yüngül risk · 50–69% orta · &lt;50% əhəmiyyətli çətinlik).
              </p>
            </div>
          </div>
          {rep.results.length >= 3 && (
            <div className="mt-6">
              <Radar data={rep.results.map((r) => ({ label: r.name, pct: r.pct, color: r.color }))} />
            </div>
          )}
        </section>
      )}

      {/* Əsas tapıntılar */}
      {rep.insights.length > 0 && (
        <section className="card">
          <h2 className="h-section">3. Əsas tapıntılar və klinik şərh</h2>
          <div className="space-y-3">
            {rep.insights.map((i) => (
              <div
                key={i.title}
                className={`rounded-xl border-l-4 p-4 text-sm ${
                  i.level === "alert"
                    ? "border-red-500 bg-red-50"
                    : i.level === "warn"
                      ? "border-amber-500 bg-amber-50"
                      : "border-sky-500 bg-sky-50"
                }`}
              >
                <div className="font-bold">{i.title}</div>
                <p className="mt-1 text-slate-700">{i.text}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Sahələr */}
      {rep.results.map((r, idx) => (
        <section key={r.id} className="card page-break">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-bold">
              {4 + idx}. {r.icon} {r.name} <span className="text-sm font-normal text-slate-500">– {r.term}</span>
            </h2>
            <div className="flex items-center gap-2">
              <span className="text-2xl font-extrabold" style={{ color: SEVERITY[r.severity].color }}>
                {r.pct}%
              </span>
              <Badge pct={r.pct} />
            </div>
          </div>
          <p className="mb-4 rounded-xl bg-slate-50 p-3 text-sm text-slate-700">{rep.interpretations[r.id]}</p>

          <div className="grid gap-6 md:grid-cols-2">
            <div>
              <h3 className="mb-2 text-sm font-bold uppercase tracking-wide text-slate-500">Alt sahələr üzrə xallar</h3>
              <div className="space-y-2.5">
                {r.subs.map((s) => (
                  <div key={s.name}>
                    <div className="mb-0.5 flex justify-between text-sm">
                      <span>{s.name}</span>
                      <span className="font-semibold">
                        {s.score}/{s.max} · {s.pct}%
                      </span>
                    </div>
                    <Bar pct={s.pct} />
                  </div>
                ))}
              </div>
              <p className="mt-3 text-xs text-slate-400">
                Cavablandırılan tapşırıq: {r.answered}/{r.total}
              </p>
            </div>

            <div>
              {r.dislaliya && (
                <>
                  <h3 className="mb-2 text-sm font-bold uppercase tracking-wide text-slate-500">Səs xəritəsi</h3>
                  <div className="flex flex-wrap gap-1.5">
                    {r.dislaliya.sounds.map((s) => (
                      <span
                        key={s.sound + s.pos}
                        title={`${s.word} (${s.pos})${s.type ? " – " + s.type : ""}`}
                        className={`rounded-lg border px-2 py-1 text-sm font-bold ${
                          s.ok ? "border-emerald-300 bg-emerald-100 text-emerald-800" : "border-red-300 bg-red-100 text-red-800"
                        }`}
                      >
                        {s.sound}
                        <span className="ml-1 text-[10px] font-medium opacity-70">{s.pos[0]}</span>
                      </span>
                    ))}
                  </div>
                  <p className="mt-1 text-[11px] text-slate-400">b – başlanğıc, o – orta, s – son mövqe · yaşıl: düzgün, qırmızı: xəta</p>
                  {Object.keys(r.dislaliya.errorTypes).length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-2 text-sm">
                      {Object.entries(r.dislaliya.errorTypes).map(([k, v]) => (
                        <span key={k} className="rounded-lg bg-slate-100 px-2.5 py-1">
                          {k}: <b>{v}</b>
                        </span>
                      ))}
                    </div>
                  )}
                  <h4 className="mb-1 mt-4 text-xs font-bold uppercase tracking-wide text-slate-500">Səs qrupları üzrə</h4>
                  <ul className="space-y-1 text-sm">
                    {r.dislaliya.groups.map((g) => (
                      <li key={g.name} className="flex justify-between">
                        <span>{g.name}</span>
                        <span className={`font-semibold ${g.ok === g.total ? "text-emerald-600" : "text-red-600"}`}>
                          {g.ok}/{g.total}
                        </span>
                      </li>
                    ))}
                  </ul>
                </>
              )}
              {r.fluency && (
                <>
                  <h3 className="mb-2 text-sm font-bold uppercase tracking-wide text-slate-500">Oxu sürəti və dəqiqliyi</h3>
                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div className="rounded-xl bg-indigo-50 p-3">
                      <div className="text-2xl font-extrabold text-indigo-700">{r.fluency.wpm}</div>
                      <div className="text-[11px] text-slate-500">söz/dəq.</div>
                    </div>
                    <div className="rounded-xl bg-indigo-50 p-3">
                      <div className="text-2xl font-extrabold text-indigo-700">{r.fluency.accuracy}%</div>
                      <div className="text-[11px] text-slate-500">dəqiqlik</div>
                    </div>
                    <div className="rounded-xl bg-slate-100 p-3">
                      <div className="text-2xl font-extrabold text-slate-700">≈{r.fluency.expected}</div>
                      <div className="text-[11px] text-slate-500">yaş normasına yaxın</div>
                    </div>
                  </div>
                  <p className="mt-2 text-xs text-slate-500">
                    {r.fluency.seconds} saniyə, {r.fluency.errors} səhv, {r.fluency.words} sözlük mətn.
                  </p>
                </>
              )}
              {!r.dislaliya && !r.fluency && (
                <>
                  <h3 className="mb-2 text-sm font-bold uppercase tracking-wide text-slate-500">Çətinlik aşkarlanan tapşırıqlar</h3>
                  {r.rows.filter((x) => x.v < x.max).length === 0 ? (
                    <p className="text-sm text-emerald-700">Cavablandırılan bütün tapşırıqlar tam xalla yerinə yetirilib.</p>
                  ) : (
                    <ul className="max-h-72 space-y-1 overflow-auto text-sm print:max-h-none">
                      {r.rows
                        .filter((x) => x.v < x.max)
                        .map((x) => (
                          <li key={x.id} className="flex items-start justify-between gap-2 rounded-lg bg-slate-50 px-2.5 py-1.5">
                            <span>
                              <span className="text-xs font-semibold text-slate-400">{x.sub}: </span>
                              {x.label}
                            </span>
                            <span className="shrink-0 font-bold text-red-600">
                              {x.v}/{x.max}
                            </span>
                          </li>
                        ))}
                    </ul>
                  )}
                </>
              )}
            </div>
          </div>
          {r.fluency && r.rows.filter((x) => x.v < x.max && x.id !== "dsk_9").length > 0 && (
            <div className="mt-4">
              <h3 className="mb-2 text-sm font-bold uppercase tracking-wide text-slate-500">Çətinlik aşkarlanan tapşırıqlar</h3>
              <ul className="space-y-1 text-sm">
                {r.rows
                  .filter((x) => x.v < x.max)
                  .map((x) => (
                    <li key={x.id} className="flex items-start justify-between gap-2 rounded-lg bg-slate-50 px-2.5 py-1.5">
                      <span>
                        <span className="text-xs font-semibold text-slate-400">{x.sub}: </span>
                        {x.label}
                      </span>
                      <span className="shrink-0 font-bold text-red-600">
                        {x.v}/{x.max}
                      </span>
                    </li>
                  ))}
              </ul>
            </div>
          )}
        </section>
      ))}

      {/* Orofasial */}
      {a.domains.includes("oro") && (
        <section className="card page-break">
          <h2 className="h-section">
            {4 + rep.results.length}. 🦷 Orofasial müayinə (üz quruluşu, dişlər, dil, yanaqlar)
          </h2>
          {rep.oro.examined === 0 ? (
            <p className="text-sm text-slate-500">Orofasial müayinə məlumatı daxil edilməyib.</p>
          ) : (
            <>
              <div className="mb-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {rep.oro.sections.map((s) => {
                  const st = s.examined === 0 ? "none" : s.level2 > 0 ? "red" : s.level1 > 0 ? "amber" : "green";
                  const cls = {
                    none: "bg-slate-50 border-slate-200 text-slate-500",
                    green: "bg-emerald-50 border-emerald-200 text-emerald-800",
                    amber: "bg-amber-50 border-amber-200 text-amber-800",
                    red: "bg-red-50 border-red-200 text-red-800",
                  }[st];
                  return (
                    <div key={s.id} className={`rounded-xl border p-3 text-sm ${cls}`}>
                      <div className="font-bold">
                        {s.icon} {s.title}
                      </div>
                      <div className="text-xs">
                        {st === "none"
                          ? "Yoxlanılmayıb"
                          : st === "green"
                            ? "Norma"
                            : `${s.level2 ? s.level2 + " problem" : ""}${s.level2 && s.level1 ? ", " : ""}${s.level1 ? s.level1 + " diqqət" : ""}`}
                      </div>
                    </div>
                  );
                })}
              </div>

              {rep.oro.flagged.length === 0 ? (
                <p className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800">
                  Müayinə olunan strukturlarda patoloji dəyişiklik aşkarlanmayıb.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-500">
                        <th className="py-2 pr-3">Bölmə</th>
                        <th className="py-2 pr-3">Tapıntı</th>
                        <th className="py-2">Nitqə mümkün təsiri</th>
                      </tr>
                    </thead>
                    <tbody>
                      {rep.oro.flagged.map((f, i) => (
                        <tr key={i} className="border-b border-slate-100 align-top">
                          <td className="py-2 pr-3 font-medium">
                            {f.sectionIcon} {f.section}
                            <div className="text-xs font-normal text-slate-500">{f.field}</div>
                          </td>
                          <td className="py-2 pr-3">
                            <span
                              className={`inline-block rounded-md px-2 py-0.5 text-xs font-bold ${
                                f.level === 2 ? "bg-red-100 text-red-700" : "bg-amber-100 text-amber-700"
                              }`}
                            >
                              {f.level === 2 ? "Problem" : "Diqqət"}
                            </span>
                            <div className="mt-1">{f.option}</div>
                          </td>
                          <td className="py-2 text-slate-600">{f.impact || "—"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {rep.oroLinks.length > 0 && (
                <div className="mt-4 rounded-xl border-l-4 border-indigo-500 bg-indigo-50 p-4 text-sm">
                  <div className="font-bold">Orofasial tapıntılar və səs xətaları arasında əlaqə</div>
                  <ul className="mt-1 list-disc space-y-1 pl-5 text-slate-700">
                    {rep.oroLinks.map((l) => (
                      <li key={l.label}>
                        <b>{l.label}</b> aşkarlanıb və {l.sounds.map((s) => `/${s}/`).join(", ")} səs(lər)ində xəta qeydə alınıb – bu xətalar
                        anatomik/funksional amillə əlaqəli ola bilər.
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {a.oroNotes && (
                <p className="mt-4 rounded-xl bg-slate-50 p-3 text-sm">
                  <b>Qeydlər: </b>
                  {a.oroNotes}
                </p>
              )}
            </>
          )}
        </section>
      )}

      {/* Plan */}
      {rep.results.length > 0 && (
        <section className="card page-break">
          <h2 className="h-section">
            {4 + rep.results.length + (a.domains.includes("oro") ? 1 : 0)}. Fərdi inkişaf planı
          </h2>
          <p className="mb-4 text-sm text-slate-500">
            Prioritet sırası ən zəif sahədən başlayır. Plan skrininq nəticələrinə əsaslanır və mütəxəssis tərəfindən dəqiqləşdirilməlidir.
          </p>
          <div className="space-y-4">
            {ordered.map((r, i) => {
              const plan = PLANS[r.id];
              const s = SEVERITY[r.severity];
              const sdom = severityOf(r.pct);
              return (
                <div key={r.id} className="rounded-2xl border p-4" style={{ borderColor: s.border, background: s.bg + "55" }}>
                  <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                    <div className="font-bold">
                      {i + 1}. {r.icon} {r.name}{" "}
                      <span className="text-sm font-medium" style={{ color: s.color }}>
                        ({s.label}, {r.pct}%)
                      </span>
                    </div>
                    <div className="text-xs text-slate-500">Təkrar qiymətləndirmə: {nextReview(sdom)} sonra</div>
                  </div>
                  <p className="mb-3 text-sm text-slate-700">
                    <b>Tezlik:</b> {s.freq}
                  </p>
                  {sdom === "normal" ? (
                    <p className="text-sm text-emerald-800">
                      Bu sahədə yaşa uyğun nəticə var. Gündəlik ünsiyyət, oxu və oyunlarla bacarıqların saxlanılması kifayətdir.
                    </p>
                  ) : (
                    <div className="grid gap-4 text-sm md:grid-cols-3">
                      <div>
                        <div className="mb-1 font-semibold text-slate-700">🎯 Məqsədlər</div>
                        <ul className="list-disc space-y-1 pl-5 text-slate-600">
                          {plan.goals.map((g) => (
                            <li key={g}>{g}</li>
                          ))}
                          {r.weak.length > 0 && <li>Prioritet alt sahələr: <b>{r.weak.join(", ")}</b></li>}
                          {r.dislaliya && r.dislaliya.wrong.length > 0 && (
                            <li>
                              Hədəf səslər: <b>{r.dislaliya.wrong.map((x) => `/${x}/`).join(", ")}</b>
                            </li>
                          )}
                        </ul>
                      </div>
                      <div>
                        <div className="mb-1 font-semibold text-slate-700">🧩 Təklif olunan metodlar</div>
                        <ul className="list-disc space-y-1 pl-5 text-slate-600">
                          {plan.exercises.map((g) => (
                            <li key={g}>{g}</li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <div className="mb-1 font-semibold text-slate-700">🏠 Valideynlər üçün</div>
                        <ul className="list-disc space-y-1 pl-5 text-slate-600">
                          {plan.home.map((g) => (
                            <li key={g}>{g}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
            {a.domains.includes("oro") && rep.oro.flagged.some((f) => f.level > 0) && (
              <div className="rounded-2xl border border-pink-200 bg-pink-50 p-4 text-sm">
                <div className="mb-1 font-bold">🦷 Orofasial / miofunksional plan</div>
                <ul className="list-disc space-y-1 pl-5 text-slate-700">
                  <li>Miofunksional məşqlər: dil qaldırma, dil ilə damağa sıxma, dodaq bağlama və yanaq gimnastikası (gündə 2×5 dəq.).</li>
                  <li>Burun tənəffüsünün bərpası, düzgün udma və dilin istirahət mövqeyi (damaqda) üzərində iş.</li>
                  <li>Ortodontik/cərrahi müdaxilə və loqopedik terapiyanın birgə, koordinasiyalı planlaşdırılması.</li>
                </ul>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Yönləndirmə */}
      {(rep.oro.referrals.length > 0 || rep.extra.length > 0) && (
        <section className="card">
          <h2 className="h-section">Mütəxəssislərə yönləndirmə tövsiyələri</h2>
          <div className="grid gap-3 md:grid-cols-2">
            {rep.oro.referrals.map((r) => (
              <div key={r.who} className="rounded-xl border border-slate-200 p-3 text-sm">
                <div className="font-bold">🩺 {r.who}</div>
                <ul className="mt-1 list-disc pl-5 text-slate-600">
                  {r.reasons.slice(0, 4).map((x) => (
                    <li key={x}>{x}</li>
                  ))}
                </ul>
              </div>
            ))}
            {rep.extra
              .filter((e) => !rep.oro.referrals.some((r) => r.who === e.who))
              .map((e) => (
                <div key={e.who} className="rounded-xl border border-slate-200 p-3 text-sm">
                  <div className="font-bold">🩺 {e.who}</div>
                  <p className="mt-1 text-slate-600">{e.reason}</p>
                </div>
              ))}
          </div>
        </section>
      )}

      {/* Müqayisə */}
      {prevRep && prevRep.results.length > 0 && (
        <section className="card">
          <h2 className="h-section">İnkişaf dinamikası (əvvəlki qiymətləndirmə ilə müqayisə)</h2>
          <p className="mb-3 text-xs text-slate-500">
            Əvvəlki qiymətləndirmə: {prev.createdAt.toLocaleDateString("az-AZ")} ({ageText(prev.ageMonths)})
          </p>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left text-xs uppercase tracking-wide text-slate-500">
                <th className="py-2">Sahə</th>
                <th>Əvvəl</th>
                <th>İndi</th>
                <th>Dəyişiklik</th>
              </tr>
            </thead>
            <tbody>
              {rep.results.map((r) => {
                const p = prevRep.results.find((x) => x.id === r.id);
                if (!p) return null;
                const d = r.pct - p.pct;
                return (
                  <tr key={r.id} className="border-b border-slate-100">
                    <td className="py-2 font-medium">
                      {r.icon} {r.name}
                    </td>
                    <td>{p.pct}%</td>
                    <td>{r.pct}%</td>
                    <td className={`font-bold ${d > 0 ? "text-emerald-600" : d < 0 ? "text-red-600" : "text-slate-500"}`}>
                      {d > 0 ? "▲ +" : d < 0 ? "▼ " : "● "}
                      {d} faiz bəndi
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </section>
      )}

      {a.notes && (
        <section className="card">
          <h2 className="h-section">Mütəxəssisin qeydləri</h2>
          <p className="whitespace-pre-wrap text-sm text-slate-700">{a.notes}</p>
        </section>
      )}

      <section className="card text-sm">
        <div className="grid gap-8 pt-4 sm:grid-cols-2">
          <div>
            <div className="h-10 border-b border-slate-400" />
            <div className="mt-1 text-xs text-slate-500">Loqoped: {a.examiner ?? "________________"}</div>
          </div>
          <div>
            <div className="h-10 border-b border-slate-400" />
            <div className="mt-1 text-xs text-slate-500">Valideyn imzası</div>
          </div>
        </div>
        <p className="mt-6 rounded-xl bg-slate-50 p-3 text-xs leading-relaxed text-slate-500">
          <b>Qeyd:</b> Bu hesabat rəqəmsal skrininq və müşahidə nəticələrinə əsaslanır, yaş normaları təxminidir və rəsmi klinik
          diaqnoz əvəz etmir. Yekun diaqnoz və terapiya planı loqoped və lazım gəldikdə digər mütəxəssislər (LOR, ortodont, nevroloq,
          psixoloq) tərəfindən qoyulmalıdır. Nəticələr uşağın əhval-ruhiyyəsi, yorğunluq və test şəraitindən təsirlənə bilər.
        </p>
      </section>
    </div>
  );
}
