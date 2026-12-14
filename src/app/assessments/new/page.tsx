import Link from "next/link";
import { db } from "@/db";
import { children } from "@/db/schema";
import { desc } from "drizzle-orm";
import NewAssessmentForm from "@/components/NewAssessmentForm";
import { ageMonthsFrom, ageText } from "@/lib/scoring";

export const dynamic = "force-dynamic";

export default async function NewAssessmentPage({
  searchParams,
}: {
  searchParams: Promise<{ childId?: string }>;
}) {
  const sp = await searchParams;
  const rows = await db.select().from(children).orderBy(desc(children.createdAt));
  const kids = rows.map((c) => {
    const m = ageMonthsFrom(c.birthDate);
    return { id: c.id, name: c.fullName, ageMonths: m, ageLabel: ageText(m) };
  });
  const initial = sp.childId ? Number(sp.childId) : undefined;
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold">Yeni qiymətləndirmə</h1>
        <p className="text-sm text-slate-500">Uşağı və qiymətləndiriləcək sahələri seçin.</p>
      </div>
      {kids.length === 0 ? (
        <div className="card text-center">
          <p className="mb-3 text-slate-600">Qiymətləndirməyə başlamaq üçün əvvəlcə uşaq əlavə edin.</p>
          <Link href="/children" className="btn">
            Uşaq əlavə et
          </Link>
        </div>
      ) : (
        <NewAssessmentForm kids={kids} initialId={initial && kids.some((k) => k.id === initial) ? initial : undefined} />
      )}
    </div>
  );
}
