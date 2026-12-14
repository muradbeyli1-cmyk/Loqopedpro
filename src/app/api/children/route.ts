import { db } from "@/db";
import { children } from "@/db/schema";
import { desc } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function GET() {
  const rows = await db.select().from(children).orderBy(desc(children.createdAt));
  return Response.json(rows);
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  if (!body || !String(body.fullName ?? "").trim() || !body.birthDate) {
    return Response.json({ error: "Ad və doğum tarixi mütləqdir" }, { status: 400 });
  }
  const birth = new Date(body.birthDate);
  if (Number.isNaN(birth.getTime()) || birth > new Date()) {
    return Response.json({ error: "Doğum tarixi yanlışdır" }, { status: 400 });
  }
  const clean = (v: unknown) => {
    const s = String(v ?? "").trim();
    return s ? s : null;
  };
  const [row] = await db
    .insert(children)
    .values({
      fullName: String(body.fullName).trim(),
      birthDate: String(body.birthDate),
      gender: body.gender === "qız" ? "qız" : "oğlan",
      parentName: clean(body.parentName),
      phone: clean(body.phone),
      school: clean(body.school),
      grade: clean(body.grade),
      language: clean(body.language) ?? "Azərbaycan dili",
      history: clean(body.history),
    })
    .returning();
  return Response.json(row, { status: 201 });
}
