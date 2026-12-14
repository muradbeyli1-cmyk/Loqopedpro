import { notFound, redirect } from "next/navigation";
import { db } from "@/db";
import { assessments, children } from "@/db/schema";
import { eq } from "drizzle-orm";
import Wizard from "@/components/Wizard";
import { ageText } from "@/lib/scoring";

export const dynamic = "force-dynamic";

export default async function AssessmentPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const n = Number(id);
  if (!Number.isInteger(n)) notFound();
  const [a] = await db.select().from(assessments).where(eq(assessments.id, n));
  if (!a) notFound();
  if (a.status === "completed") redirect(`/reports/${a.id}`);
  const [child] = await db.select().from(children).where(eq(children.id, a.childId));
  if (!child) notFound();
  return (
    <Wizard
      id={a.id}
      childName={child.fullName}
      ageLabel={ageText(a.ageMonths)}
      ageMonths={a.ageMonths}
      domains={a.domains}
      initialAnswers={a.answers}
      initialOro={a.oro}
      initialOroNotes={a.oroNotes ?? ""}
      initialNotes={a.notes ?? ""}
    />
  );
}
