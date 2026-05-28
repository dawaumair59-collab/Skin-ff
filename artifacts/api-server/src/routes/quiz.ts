import { Router, type IRouter } from "express";
import { db, quizQuestionsTable, skinAnalysesTable, usersTable, kitsTable, kitProductsTable, productsTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { requireAuth } from "../middlewares/requireAuth";
import { SubmitQuizBody } from "@workspace/api-zod";

const router: IRouter = Router();

// ---------------------------------------------------------------------------
// Kit recommendation logic — maps primary concern to kit concern keyword
// ---------------------------------------------------------------------------
const CONCERN_TO_KIT: Record<string, string> = {
  acne: "Acne",
  hyperpigmentation: "Hyperpigmentation",
  dullness: "Hyperpigmentation",
  "anti-aging": "Anti-aging",
  sensitivity: "Sensitivity",
  dryness: "Sensitivity",
};

async function recommendKit(concerns: string[]) {
  const kits = await db.select().from(kitsTable).where(eq(kitsTable.isActive, true));
  if (!kits.length) return null;

  // Find the first kit whose concern matches any of the user's concerns
  for (const concern of concerns) {
    const target = CONCERN_TO_KIT[concern];
    if (target) {
      const match = kits.find(k => k.concern.toLowerCase() === target.toLowerCase());
      if (match) {
        const kitProds = await db
          .select({ product: productsTable })
          .from(kitProductsTable)
          .innerJoin(productsTable, eq(kitProductsTable.productId, productsTable.id))
          .where(eq(kitProductsTable.kitId, match.id));
        return {
          id: match.id,
          name: match.name,
          description: match.description,
          price: parseFloat(match.price),
          originalPrice: match.originalPrice ? parseFloat(match.originalPrice) : null,
          concern: match.concern,
          imageUrl: match.imageUrl,
          products: kitProds.map(({ product: p }) => ({
            id: p.id,
            name: p.name,
            brand: p.brand,
            category: p.category,
            imageUrl: p.imageUrl,
            price: parseFloat(p.price),
          })),
        };
      }
    }
  }
  return null;
}

function analyzeSkin(answers: Array<{ questionId: number; answer: string }>): {
  skinType: string;
  concerns: string[];
  recommendations: string[];
  score: number;
} {
  const answerMap = Object.fromEntries(answers.map(a => [a.questionId, a.answer]));

  let skinType = "combination";
  const concerns: string[] = [];
  const recommendations: string[] = [];

  const feel = answerMap[1]?.toLowerCase() ?? "";
  if (feel.includes("oily") || feel.includes("shiny")) skinType = "oily";
  else if (feel.includes("tight") || feel.includes("dry")) skinType = "dry";
  else if (feel.includes("normal") || feel.includes("balanced")) skinType = "normal";
  else skinType = "combination";

  const concern = answerMap[2]?.toLowerCase() ?? "";
  if (concern.includes("acne") || concern.includes("breakout")) concerns.push("acne");
  if (concern.includes("dark") || concern.includes("pigment")) concerns.push("hyperpigmentation");
  if (concern.includes("aging") || concern.includes("wrinkle") || concern.includes("fine line")) concerns.push("anti-aging");
  if (concern.includes("sensitive") || concern.includes("redness")) concerns.push("sensitivity");
  if (concern.includes("dull") || concern.includes("uneven")) concerns.push("dullness");
  if (concerns.length === 0) concerns.push("general care");

  // Skin-type recommendations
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

  // Concern-specific recommendations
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
  if (concerns.includes("sensitivity") || concerns.includes("dryness")) {
    recommendations.push("Look for fragrance-free, minimal ingredient formulas");
    recommendations.push("Strengthen your barrier with ceramide moisturizer");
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

  // Recommend a kit based on primary concern
  const recommendedKit = await recommendKit(analysis.concerns);

  res.json({
    id: result.id,
    skinType: result.skinType,
    concerns: result.concerns ?? [],
    recommendations: result.recommendations ?? [],
    score: result.score,
    createdAt: result.createdAt.toISOString(),
    recommendedKit,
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

  // Re-compute recommended kit from stored concerns
  const recommendedKit = await recommendKit(analysis.concerns ?? []);

  res.json({
    id: analysis.id,
    skinType: analysis.skinType,
    concerns: analysis.concerns ?? [],
    recommendations: analysis.recommendations ?? [],
    score: analysis.score,
    createdAt: analysis.createdAt.toISOString(),
    recommendedKit,
  });
});

export default router;
