import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/db";
import { assessments, children } from "@/db/schema";
import { desc, eq } from "drizzle-orm";
import DeleteButton from "@/components/DeleteButton";
import { ageMonthsFrom, ageText, buildReport, SEVERITY } from "@/lib/scoring";

export const dynamic = "force-dynamic";

export default async function ChildPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const n = Number(id);
  if (!Number.isInteger(n)) notFound();
  const [child] = await db.select().from(children).where(eq(children.id, n));
  if (!child) notFound();
  const list = await db
    .select()
    .from(assessments)
    .where(eq(assessments.childId, n))
    .orderBy(desc(assessments.createdAt));

  const summaries = list.map((a) => {
    const rep = a.status === "completed" ? buildReport(a.domains, a.answers, a.oro, a.ageMonths) : null;
    return { a, rep };
  });

  return (
    <div className="space-y-6">
      <Link href="/children" className="text-sm font-medium text-indigo-600 hover:underline">
        ← Uşaqlar
      </Link>
      <div className="card flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-indigo-100 text-4xl">
            {child.gender === "qız" ? "👧" : "👦"}
          </div>
          <div>
            <h1 className="text-2xl font-extrabold">{child.fullName}</h1>
            <p className="text-sm text-slate-500">
              {ageText(ageMonthsFrom(child.birthDate))} · doğum tarixi: {child.birthDate} · {child.gender}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Link href={`/assessments/new?childId=${child.id}`} className="btn">
            ▶ Yeni qiymətləndirmə
          </Link>
          <DeleteButton
            url={`/api/children/${child.id}`}
            redirectTo="/children"
            confirmText="Uşağı və bütün qiymətləndirmələrini silmək istəyirsiniz?"
            label="Uşağı sil"
          />
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="card text-sm">
          <h2 className="h-section">Məlumatlar</h2>
          <dl className="grid grid-cols-3 gap-y-2">
            <dt className="text-slate-500">Valideyn</dt>
            <dd className="col-span-2 font-medium">{child.parentName ?? "—"}</dd>
            <dt className="text-slate-500">Telefon</dt>
            <dd className="col-span-2 font-medium">{child.phone ?? "—"}</dd>
            <dt className="text-slate-500">Məktəb/bağça</dt>
            <dd className="col-span-2 font-medium">{child.school ?? "—"}</dd>
            <dt className="text-slate-500">Sinif/qrup</dt>
            <dd className="col-span-2 font-medium">{child.grade ?? "—"}</dd>
            <dt className="text-slate-500">Ana dili</dt>
            <dd className="col-span-2 font-medium">{child.language}</dd>
          </dl>
        </div>
        <div className="card text-sm">
          <h2 className="h-section">Anamnez</h2>
          <p className="whitespace-pre-wrap text-slate-600">{child.history ?? "Anamnez qeyd edilməyib."}</p>
        </div>
      </div>

      <section>
        <h2 className="h-section">Qiymətləndirmə tarixçəsi</h2>
        {summaries.length === 0 ? (
          <div className="card text-center text-sm text-slate-500">Hələ qiymətləndirmə aparılmayıb.</div>
        ) : (
          <div className="space-y-3">
            {summaries.map(({ a, rep }) => (
              <div key={a.id} className="card">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="font-semibold">
                      {a.createdAt.toLocaleDateString("az-AZ")} · {ageText(a.ageMonths)}
                    </div>
                    <div className="text-xs text-slate-500">
                      {a.examiner ? `Mütəxəssis: ${a.examiner} · ` : ""}
                      {a.domains.filter((d) => d !== "oro").length} sahə
                      {a.domains.includes("oro") ? " + orofasial müayinə" : ""}
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    {rep && (
                      <span
                        className="rounded-full px-3 py-1 text-xs font-bold"
                        style={{ background: SEVERITY[rep.overallSeverity].bg, color: SEVERITY[rep.overallSeverity].color }}
                      >
                        Ümumi: {rep.overallPct}%
                      </span>
                    )}
                    <Link
                      href={a.status === "completed" ? `/reports/${a.id}` : `/assessments/${a.id}`}
                      className="btn-ghost !py-1.5"
                    >
                      {a.status === "completed" ? "Hesabat" : "Davam et"}
                    </Link>
                    <DeleteButton
                      url={`/api/assessments/${a.id}`}
                      confirmText="Bu qiymətləndirməni silmək istəyirsiniz?"
                    />
                  </div>
                </div>
                {rep && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {rep.results.map((r) => (
                      <span
                        key={r.id}
                        className="rounded-lg px-2.5 py-1 text-xs font-medium"
                        style={{ background: SEVERITY[r.severity].bg, color: SEVERITY[r.severity].color }}
                      >
                        {r.icon} {r.name}: {r.pct}%
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
