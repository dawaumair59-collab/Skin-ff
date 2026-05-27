import { Router, type IRouter } from "express";
import { db, routinesTable, productsTable, skinAnalysesTable, usersTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { requireAuth } from "../middlewares/requireAuth";
import { CreateRoutineBody, UpdateRoutineBody } from "@workspace/api-zod";

const router: IRouter = Router();

function serializeRoutine(r: typeof routinesTable.$inferSelect) {
  return {
    id: r.id,
    name: r.name,
    timeOfDay: r.timeOfDay,
    steps: (r.steps as Array<{ order: number; productId: number | null; productName: string; instruction: string }>) ?? [],
    isActive: r.isActive,
    notes: r.notes ?? null,
    createdAt: r.createdAt.toISOString(),
  };
}

router.get("/routines", requireAuth, async (req, res): Promise<void> => {
  const routines = await db
    .select()
    .from(routinesTable)
    .where(eq(routinesTable.userId, req.userId!))
    .orderBy(desc(routinesTable.createdAt));
  res.json(routines.map(serializeRoutine));
});

router.post("/routines", requireAuth, async (req, res): Promise<void> => {
  const parsed = CreateRoutineBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [routine] = await db
    .insert(routinesTable)
    .values({ ...parsed.data, userId: req.userId! })
    .returning();
  res.status(201).json(serializeRoutine(routine));
});

router.post("/routines/generate", requireAuth, async (req, res): Promise<void> => {
  const [analysis] = await db
    .select()
    .from(skinAnalysesTable)
    .where(eq(skinAnalysesTable.userId, req.userId!))
    .orderBy(desc(skinAnalysesTable.createdAt))
    .limit(1);

  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, req.userId!));

  const skinType = user?.skinType ?? "combination";
  const amSteps = [
    { order: 1, productId: null, productName: "Gentle Cleanser", instruction: "Massage onto damp skin for 60 seconds, rinse with lukewarm water" },
    { order: 2, productId: null, productName: "Hydrating Toner", instruction: "Pat gently onto skin using hands or cotton pad" },
    { order: 3, productId: null, productName: "Vitamin C Serum", instruction: "Apply 3-4 drops to face and neck, let absorb for 60 seconds" },
    { order: 4, productId: null, productName: skinType === "oily" ? "Oil-Free Moisturizer" : "Rich Moisturizer", instruction: "Apply a pea-sized amount to face and neck" },
    { order: 5, productId: null, productName: "SPF 50+ Sunscreen", instruction: "Apply generously 15 minutes before sun exposure, reapply every 2 hours" },
  ];
  const pmSteps = [
    { order: 1, productId: null, productName: "Makeup Remover / Micellar Water", instruction: "Saturate cotton pad and sweep across face to remove makeup" },
    { order: 2, productId: null, productName: "Gentle Cleanser", instruction: "Double cleanse to remove all impurities" },
    { order: 3, productId: null, productName: "Exfoliating Toner", instruction: "Apply 2-3x per week only, rest nights use hydrating toner" },
    { order: 4, productId: null, productName: "Retinol Serum", instruction: "Use pea-sized amount on nights not using exfoliating toner" },
    { order: 5, productId: null, productName: "Night Moisturizer", instruction: "Apply a generous amount before sleep" },
  ];

  const [morning] = await db
    .insert(routinesTable)
    .values({ userId: req.userId!, name: "Morning Routine", timeOfDay: "morning", steps: amSteps, isActive: true })
    .returning();

  res.json(serializeRoutine(morning));
});

router.get("/routines/:id", requireAuth, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }
  const [routine] = await db
    .select().from(routinesTable)
    .where(eq(routinesTable.id, id));
  if (!routine || routine.userId !== req.userId) {
    res.status(404).json({ error: "Routine not found" });
    return;
  }
  res.json(serializeRoutine(routine));
});

router.patch("/routines/:id", requireAuth, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }
  const parsed = UpdateRoutineBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }
  const [existing] = await db.select().from(routinesTable).where(eq(routinesTable.id, id));
  if (!existing || existing.userId !== req.userId) {
    res.status(404).json({ error: "Routine not found" }); return;
  }
  const [routine] = await db
    .update(routinesTable).set(parsed.data)
    .where(eq(routinesTable.id, id)).returning();
  res.json(serializeRoutine(routine));
});

router.delete("/routines/:id", requireAuth, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }
  const [existing] = await db.select().from(routinesTable).where(eq(routinesTable.id, id));
  if (!existing || existing.userId !== req.userId) {
    res.status(404).json({ error: "Routine not found" }); return;
  }
  await db.delete(routinesTable).where(eq(routinesTable.id, id));
  res.sendStatus(204);
});

export default router;
