import Link from "next/link";
import { db } from "@/db";
import { assessments, children } from "@/db/schema";
import { desc, eq, sql } from "drizzle-orm";
import { DOMAINS } from "@/lib/content";
import { ageText } from "@/lib/scoring";

export const dynamic = "force-dynamic";

export default async function Home() {
  const [[c], [a], [done]] = await Promise.all([
    db.select({ n: sql<number>`count(*)::int` }).from(children),
    db.select({ n: sql<number>`count(*)::int` }).from(assessments),
    db
      .select({ n: sql<number>`count(*)::int` })
      .from(assessments)
      .where(eq(assessments.status, "completed")),
  ]);
  const recent = await db
    .select({
      id: assessments.id,
      status: assessments.status,
      createdAt: assessments.createdAt,
      ageMonths: assessments.ageMonths,
      domains: assessments.domains,
      name: children.fullName,
    })
    .from(assessments)
    .innerJoin(children, eq(children.id, assessments.childId))
    .orderBy(desc(assessments.createdAt))
    .limit(6);

  return (
    <div className="space-y-8">
      <section className="overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-700 via-indigo-600 to-cyan-500 p-8 text-white shadow-lg md:p-10">
        <p className="mb-2 text-sm font-semibold uppercase tracking-widest text-indigo-100">
          Rəqəmsal loqopedik qiymətləndirmə
        </p>
        <h1 className="max-w-3xl text-3xl font-extrabold leading-tight md:text-4xl">
          LoqopedPRO – loqopedik qiymətləndirmədə yeni rəqəmsal yanaşma
        </h1>
        <p className="mt-3 max-w-2xl text-indigo-50">
          Nitq inkişafı, dislaliya, disleksiya, disqrafiya, diskalkuliya və fonematik qavrama üzrə
          yaşa uyğun tapşırıqlar, orofasial (üz, dodaq, diş, dil, yanaq) müayinə və fərdi inkişaf planı ilə
          detallı hesabat.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/assessments/new" className="btn !bg-white !text-indigo-700 hover:!bg-indigo-50">
            ▶ Yeni qiymətləndirməyə başla
          </Link>
          <Link href="/children" className="btn-ghost !border-white/40 !bg-white/10 !text-white hover:!bg-white/20">
            Uşaq əlavə et
          </Link>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[
          { label: "Qeydiyyatdakı uşaqlar", v: c.n, icon: "🧒" },
          { label: "Bütün qiymətləndirmələr", v: a.n, icon: "📋" },
          { label: "Tamamlanmış hesabatlar", v: done.n, icon: "📊" },
        ].map((s) => (
          <div key={s.label} className="card flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-2xl">
              {s.icon}
            </div>
            <div>
              <div className="text-3xl font-extrabold">{s.v}</div>
              <div className="text-sm text-slate-500">{s.label}</div>
            </div>
          </div>
        ))}
      </section>

      <section>
        <h2 className="h-section">Qiymətləndirmə sahələri</h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {DOMAINS.map((d) => (
            <div key={d.id} className="card border-t-4" style={{ borderTopColor: d.color }}>
              <div className="mb-2 flex items-center gap-3">
                <span
                  className="flex h-11 w-11 items-center justify-center rounded-xl text-2xl"
                  style={{ background: d.color + "22" }}
                >
                  {d.icon}
                </span>
                <div>
                  <div className="font-bold">{d.name}</div>
                  <div className="text-xs text-slate-500">{d.term}</div>
                </div>
              </div>
              <p className="text-sm text-slate-600">{d.desc}</p>
              <p className="mt-3 text-xs text-slate-400">
                {d.items.length} tapşırıq · tövsiyə olunan yaş: {d.recommendedAge}+
              </p>
            </div>
          ))}
          <div className="card border-t-4 border-t-pink-500">
            <div className="mb-2 flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-pink-100 text-2xl">🦷</span>
              <div>
                <div className="font-bold">Orofasial müayinə</div>
                <div className="text-xs text-slate-500">Üz, dişlər, dil, yanaqlar</div>
              </div>
            </div>
            <p className="text-sm text-slate-600">
              Üz quruluşu, dodaqlar, dişləmə və diş düzülüşü, dil və dilaltı bağ, yanaqlar, damaq və funksiyalar
              (udma, tənəffüs) üzrə strukturlaşdırılmış müayinə; tapıntıların səs xətaları ilə əlaqələndirilməsi.
            </p>
            <p className="mt-3 text-xs text-slate-400">7 bölmə · 30+ meyar</p>
          </div>
        </div>
      </section>

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="h-section !mb-0">Son qiymətləndirmələr</h2>
          <Link href="/children" className="text-sm font-semibold text-indigo-600 hover:underline">
            Bütün uşaqlar →
          </Link>
        </div>
        {recent.length === 0 ? (
          <div className="card text-center text-sm text-slate-500">
            Hələ qiymətləndirmə yoxdur. <Link href="/children" className="font-semibold text-indigo-600">İlk uşağı əlavə edin</Link>.
          </div>
        ) : (
          <div className="card divide-y divide-slate-100 !p-0">
            {recent.map((r) => (
              <Link
                key={r.id}
                href={r.status === "completed" ? `/reports/${r.id}` : `/assessments/${r.id}`}
                className="flex flex-wrap items-center justify-between gap-2 px-5 py-4 transition hover:bg-slate-50"
              >
                <div>
                  <div className="font-semibold">{r.name}</div>
                  <div className="text-xs text-slate-500">
                    {ageText(r.ageMonths)} · {r.createdAt.toLocaleDateString("az-AZ")} · {r.domains.filter((x) => x !== "oro").length} sahə
                  </div>
                </div>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${
                    r.status === "completed" ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"
                  }`}
                >
                  {r.status === "completed" ? "Hesabata bax" : "Davam et"}
                </span>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
