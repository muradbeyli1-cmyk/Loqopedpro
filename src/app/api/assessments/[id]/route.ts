import { db } from "@/db";
import { assessments } from "@/db/schema";
import { eq } from "drizzle-orm";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, ctx: Ctx) {
  const { id } = await ctx.params;
  const n = Number(id);
  if (!Number.isInteger(n)) return Response.json({ error: "Yanlış id" }, { status: 400 });
  const body = await req.json().catch(() => null);
  if (!body) return Response.json({ error: "Boş sorğu" }, { status: 400 });

  const patch: Partial<typeof assessments.$inferInsert> = {};
  if (body.answers && typeof body.answers === "object") patch.answers = body.answers;
  if (body.oro && typeof body.oro === "object") patch.oro = body.oro;
  if (typeof body.oroNotes === "string") patch.oroNotes = body.oroNotes;
  if (typeof body.notes === "string") patch.notes = body.notes;
  if (body.status === "completed") {
    patch.status = "completed";
    patch.completedAt = new Date();
  }
  if (Object.keys(patch).length === 0) return Response.json({ ok: true });
  const [row] = await db.update(assessments).set(patch).where(eq(assessments.id, n)).returning();
  if (!row) return Response.json({ error: "Tapılmadı" }, { status: 404 });
  return Response.json({ ok: true });
}

export async function DELETE(_req: Request, ctx: Ctx) {
  const { id } = await ctx.params;
  const n = Number(id);
  if (!Number.isInteger(n)) return Response.json({ error: "Yanlış id" }, { status: 400 });
  await db.delete(assessments).where(eq(assessments.id, n));
  return Response.json({ ok: true });
}
