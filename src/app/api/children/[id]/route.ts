import { db } from "@/db";
import { children } from "@/db/schema";
import { eq } from "drizzle-orm";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

export async function DELETE(_req: Request, ctx: Ctx) {
  const { id } = await ctx.params;
  const n = Number(id);
  if (!Number.isInteger(n)) return Response.json({ error: "Yanlış id" }, { status: 400 });
  await db.delete(children).where(eq(children.id, n));
  return Response.json({ ok: true });
}
