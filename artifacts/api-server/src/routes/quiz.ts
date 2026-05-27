import { Router, type IRouter } from "express";
import { db, quizQuestionsTable, skinAnalysesTable, usersTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { requireAuth } from "../middlewares/requireAuth";
import { SubmitQuizBody } from "@workspace/api-zod";

const router: IRouter = Router();

function analyzeSkin(answers: Array<{ questionId: number; answer: string }>): {
  skinType: string;
  concerns: string[];
  recommendations: string[];
  score: number;
} {
  const answerMap = Object.fromEntries(answers.map(a => [a.questionId, a.answer]));

  // Simple rule-based analysis
  let skinType = "combination";
  const concerns: string[] = [];
  const recommendations: string[] = [];

  // Determine skin type from question 1 (feel after cleansing)
  const feel = answerMap[1]?.toLowerCase() ?? "";
  if (feel.includes("oily") || feel.includes("shiny")) skinType = "oily";
  else if (feel.includes("tight") || feel.includes("dry")) skinType = "dry";
  else if (feel.includes("normal") || feel.includes("balanced")) skinType = "normal";
  else skinType = "combination";

  // Determine concerns from question 2 (main concerns)
  const concern = answerMap[2]?.toLowerCase() ?? "";
  if (concern.includes("acne") || concern.includes("breakout")) concerns.push("acne");
  if (concern.includes("dark") || concern.includes("pigment")) concerns.push("hyperpigmentation");
  if (concern.includes("aging") || concern.includes("wrinkle") || concern.includes("fine line")) concerns.push("anti-aging");
  if (concern.includes("sensitive") || concern.includes("redness")) concerns.push("sensitivity");
  if (concern.includes("dull") || concern.includes("uneven")) concerns.push("dullness");
  if (concerns.length === 0) concerns.push("general care");

  // Recommendations based on skin type
  if (skinType === "oily") {
    recommendations.push("Use a gentle foaming cleanser twice daily");
    recommendations.push("Apply a lightweight, oil-free moisturizer");
    recommendations.push("Use niacinamide serum to control sebum");
  } else if (skinType === "dry") {
    recommendations.push("Use a creamy, hydrating cleanser");
    recommendations.push("Apply a rich moisturizer with hyaluronic acid");
    recommendations.push("Add a hydrating serum to your routine");
  } else if (skinType === "normal") {
    recommendations.push("Maintain a simple, consistent routine");
    recommendations.push("Use SPF 30+ sunscreen daily");
    recommendations.push("Add antioxidant serum for protection");
  } else {
    recommendations.push("Use a gentle balanced cleanser");
    recommendations.push("Apply lightweight moisturizer to dry areas");
    recommendations.push("Use targeted treatments for T-zone");
  }

  if (concerns.includes("acne")) {
    recommendations.push("Incorporate salicylic acid or benzoyl peroxide");
    recommendations.push("Avoid touching your face throughout the day");
  }
  if (concerns.includes("hyperpigmentation")) {
    recommendations.push("Use vitamin C serum in the morning");
    recommendations.push("Apply SPF 50+ sunscreen every day");
  }
  if (concerns.includes("anti-aging")) {
    recommendations.push("Add retinol to your evening routine");
    recommendations.push("Use peptide-rich eye cream");
  }

  const score = Math.min(100, Math.max(40, 75 - concerns.length * 5 + (skinType === "normal" ? 10 : 0)));

  return { skinType, concerns, recommendations, score };
}

router.get("/quiz/questions", async (_req, res): Promise<void> => {
  const questions = await db
    .select()
    .from(quizQuestionsTable)
    .orderBy(quizQuestionsTable.orderIndex);
  res.json(
    questions.map(q => ({
      id: q.id,
      question: q.question,
      category: q.category,
      options: q.options,
    }))
  );
});

router.post("/quiz/submit", requireAuth, async (req, res): Promise<void> => {
  const parsed = SubmitQuizBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const { answers } = parsed.data;
  const analysis = analyzeSkin(answers);

  // Update user's skin profile
  await db
    .update(usersTable)
    .set({ skinType: analysis.skinType, skinConcerns: analysis.concerns })
    .where(eq(usersTable.id, req.userId!));

  const [result] = await db
    .insert(skinAnalysesTable)
    .values({
      userId: req.userId!,
      skinType: analysis.skinType,
      concerns: analysis.concerns,
      recommendations: analysis.recommendations,
      score: analysis.score,
      answers: answers,
    })
    .returning();

  res.json({
    id: result.id,
    skinType: result.skinType,
    concerns: result.concerns ?? [],
    recommendations: result.recommendations ?? [],
    score: result.score,
    createdAt: result.createdAt.toISOString(),
  });
});

router.get("/quiz/analysis", requireAuth, async (req, res): Promise<void> => {
  const [analysis] = await db
    .select()
    .from(skinAnalysesTable)
    .where(eq(skinAnalysesTable.userId, req.userId!))
    .orderBy(desc(skinAnalysesTable.createdAt))
    .limit(1);

  if (!analysis) {
    res.status(404).json({ error: "No analysis found" });
    return;
  }

  res.json({
    id: analysis.id,
    skinType: analysis.skinType,
    concerns: analysis.concerns ?? [],
    recommendations: analysis.recommendations ?? [],
    score: analysis.score,
    createdAt: analysis.createdAt.toISOString(),
  });
});

export default router;
