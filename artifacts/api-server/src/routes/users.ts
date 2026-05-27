import { Router, type IRouter } from "express";
import { db, usersTable, skinAnalysesTable, routinesTable, consultationsTable, progressEntriesTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { requireAuth } from "../middlewares/requireAuth";
import { UpdateMyProfileBody } from "@workspace/api-zod";

const router: IRouter = Router();

function serializeUser(user: typeof usersTable.$inferSelect) {
  return {
    id: user.id,
    email: user.email,
    fullName: user.fullName,
    avatarUrl: user.avatarUrl ?? null,
    skinType: user.skinType ?? null,
    skinConcerns: user.skinConcerns ?? [],
    age: user.age ?? null,
    createdAt: user.createdAt.toISOString(),
  };
}

router.get("/users/me", requireAuth, async (req, res): Promise<void> => {
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, req.userId!));
  if (!user) {
    res.status(404).json({ error: "User not found" });
    return;
  }
  res.json(serializeUser(user));
});

router.patch("/users/me", requireAuth, async (req, res): Promise<void> => {
  const parsed = UpdateMyProfileBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [user] = await db
    .update(usersTable)
    .set(parsed.data)
    .where(eq(usersTable.id, req.userId!))
    .returning();
  if (!user) {
    res.status(404).json({ error: "User not found" });
    return;
  }
  res.json(serializeUser(user));
});

router.get("/dashboard/summary", requireAuth, async (req, res): Promise<void> => {
  const userId = req.userId!;

  const [latestAnalysis] = await db
    .select()
    .from(skinAnalysesTable)
    .where(eq(skinAnalysesTable.userId, userId))
    .orderBy(desc(skinAnalysesTable.createdAt))
    .limit(1);

  const routines = await db
    .select()
    .from(routinesTable)
    .where(eq(routinesTable.userId, userId));

  const consultations = await db
    .select()
    .from(consultationsTable)
    .where(eq(consultationsTable.userId, userId));

  const recentProgress = await db
    .select()
    .from(progressEntriesTable)
    .where(eq(progressEntriesTable.userId, userId))
    .orderBy(desc(progressEntriesTable.createdAt))
    .limit(7);

  res.json({
    skinScore: latestAnalysis?.score ?? null,
    streakDays: recentProgress.length,
    routinesCount: routines.length,
    consultationsCount: consultations.filter(c => c.status === "upcoming").length,
    latestAnalysis: latestAnalysis
      ? {
          id: latestAnalysis.id,
          skinType: latestAnalysis.skinType,
          concerns: latestAnalysis.concerns ?? [],
          recommendations: latestAnalysis.recommendations ?? [],
          score: latestAnalysis.score,
          createdAt: latestAnalysis.createdAt.toISOString(),
        }
      : null,
    recentProgress: recentProgress.map(p => ({
      id: p.id,
      overallScore: p.overallScore,
      hydration: p.hydration,
      clarity: p.clarity,
      texture: p.texture,
      photoUrl: p.photoUrl ?? null,
      notes: p.notes,
      createdAt: p.createdAt.toISOString(),
    })),
  });
});

export default router;
