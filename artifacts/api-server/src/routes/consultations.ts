import { Router, type IRouter } from "express";
import { db, consultationsTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { requireAuth } from "../middlewares/requireAuth";
import { BookConsultationBody } from "@workspace/api-zod";

const router: IRouter = Router();

function serializeConsultation(c: typeof consultationsTable.$inferSelect) {
  return {
    id: c.id,
    expertName: c.expertName,
    expertSpecialty: c.expertSpecialty,
    scheduledAt: c.scheduledAt.toISOString(),
    status: c.status,
    notes: c.notes ?? null,
    meetingUrl: c.meetingUrl ?? null,
    createdAt: c.createdAt.toISOString(),
  };
}

router.get("/consultations", requireAuth, async (req, res): Promise<void> => {
  const consultations = await db
    .select().from(consultationsTable)
    .where(eq(consultationsTable.userId, req.userId!))
    .orderBy(desc(consultationsTable.scheduledAt));
  res.json(consultations.map(serializeConsultation));
});

router.post("/consultations", requireAuth, async (req, res): Promise<void> => {
  const parsed = BookConsultationBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [consultation] = await db
    .insert(consultationsTable)
    .values({ ...parsed.data, userId: req.userId!, scheduledAt: new Date(parsed.data.scheduledAt) })
    .returning();
  res.status(201).json(serializeConsultation(consultation));
});

router.get("/consultations/:id", requireAuth, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }
  const [consultation] = await db.select().from(consultationsTable).where(eq(consultationsTable.id, id));
  if (!consultation || consultation.userId !== req.userId) {
    res.status(404).json({ error: "Consultation not found" }); return;
  }
  res.json(serializeConsultation(consultation));
});

export default router;
