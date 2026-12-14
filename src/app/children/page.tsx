import Link from "next/link";
import { db } from "@/db";
import { children } from "@/db/schema";
import { desc } from "drizzle-orm";
import ChildForm from "@/components/ChildForm";
import { ageMonthsFrom, ageText } from "@/lib/scoring";

export const dynamic = "force-dynamic";

export default async function ChildrenPage() {
  const rows = await db.select().from(children).orderBy(desc(children.createdAt));
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold">Uşaqlar</h1>
          <p className="text-sm text-slate-500">Qeydiyyatdan keçmiş uşaqlar və onların qiymətləndirmə tarixçəsi.</p>
        </div>
      </div>
      <ChildForm />
      {rows.length === 0 ? (
        <div className="card text-center text-slate-500">Hələ heç bir uşaq əlavə edilməyib.</div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {rows.map((c) => (
            <Link key={c.id} href={`/children/${c.id}`} className="card transition hover:-translate-y-0.5 hover:shadow-md">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-indigo-100 text-2xl">
                  {c.gender === "qız" ? "👧" : "👦"}
                </div>
                <div className="min-w-0">
                  <div className="truncate font-bold">{c.fullName}</div>
                  <div className="text-sm text-slate-500">{ageText(ageMonthsFrom(c.birthDate))}</div>
                </div>
              </div>
              <div className="mt-3 text-xs text-slate-500">
                {[c.school, c.grade].filter(Boolean).join(" · ") || "Məktəb/qrup qeyd edilməyib"}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
