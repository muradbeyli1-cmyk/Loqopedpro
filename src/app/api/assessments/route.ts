import { db } from "@/db";
import { assessments, children } from "@/db/schema";
import { DOMAINS } from "@/lib/content";
import { ageMonthsFrom } from "@/lib/scoring";
import { eq } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const childId = Number(body?.childId);
  if (!Number.isInteger(childId)) {
    return Response.json({ error: "Uşaq seçilməyib" }, { status: 400 });
  }
  const [child] = await db.select().from(children).where(eq(children.id, childId));
  if (!child) return Response.json({ error: "Uşaq tapılmadı" }, { status: 404 });
  const valid = new Set(DOMAINS.map((d) => d.id));
  const domains: string[] = Array.isArray(body.domains)
    ? body.domains.filter((d: unknown) => typeof d === "string" && valid.has(d))
    : [];
  const withOro = body.oro !== false;
  if (domains.length === 0 && !withOro) {
    return Response.json({ error: "Ən azı bir bölmə seçin" }, { status: 400 });
  }
  const [row] = await db
    .insert(assessments)
    .values({
      childId,
      domains: withOro ? [...domains, "oro"] : domains,
      examiner: body.examiner ? String(body.examiner).trim() || null : null,
      ageMonths: ageMonthsFrom(child.birthDate),
    })
    .returning();
  return Response.json(row, { status: 201 });
}
