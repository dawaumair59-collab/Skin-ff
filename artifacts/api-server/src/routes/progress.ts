import { Router, type IRouter } from "express";
import { db, progressEntriesTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { requireAuth } from "../middlewares/requireAuth";
import { CreateProgressEntryBody } from "@workspace/api-zod";

const router: IRouter = Router();

function serializeEntry(p: typeof progressEntriesTable.$inferSelect) {
  return {
    id: p.id,
    overallScore: p.overallScore,
    hydration: p.hydration,
    clarity: p.clarity,
    texture: p.texture,
    photoUrl: p.photoUrl ?? null,
    notes: p.notes,
    createdAt: p.createdAt.toISOString(),
  };
}

router.get("/progress", requireAuth, async (req, res): Promise<void> => {
  const entries = await db
    .select().from(progressEntriesTable)
    .where(eq(progressEntriesTable.userId, req.userId!))
    .orderBy(desc(progressEntriesTable.createdAt));
  res.json(entries.map(serializeEntry));
});

router.post("/progress", requireAuth, async (req, res): Promise<void> => {
  const parsed = CreateProgressEntryBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [entry] = await db
    .insert(progressEntriesTable)
    .values({ ...parsed.data, userId: req.userId!, notes: parsed.data.notes ?? "" })
    .returning();
  res.status(201).json(serializeEntry(entry));
});

export default router;
