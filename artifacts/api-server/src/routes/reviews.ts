import { Router, type IRouter } from "express";
import { db, reviewsTable, usersTable, productsTable } from "@workspace/db";
import { eq, desc, avg, count } from "drizzle-orm";
import { requireAuth } from "../middlewares/requireAuth";
import { z } from "zod/v4";

const router: IRouter = Router();

const ReviewInputSchema = z.object({
  rating: z.number().int().min(1).max(5),
  comment: z.string().min(1).max(2000),
  beforePhoto: z.string().optional(),
  afterPhoto: z.string().optional(),
});

async function serializeReview(r: typeof reviewsTable.$inferSelect & { userName?: string }) {
  return {
    id: r.id,
    userId: r.userId,
    productId: r.productId,
    rating: r.rating,
    comment: r.comment,
    beforePhoto: r.beforePhoto ?? null,
    afterPhoto: r.afterPhoto ?? null,
    isVerified: r.isVerified,
    userName: (r as any).userName ?? "Anonymous",
    createdAt: r.createdAt.toISOString(),
  };
}

router.get("/products/:id/reviews", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const productId = parseInt(raw, 10);
  if (isNaN(productId)) { res.status(400).json({ error: "Invalid product id" }); return; }

  const reviews = await db
    .select({
      review: reviewsTable,
      userName: usersTable.fullName,
    })
    .from(reviewsTable)
    .innerJoin(usersTable, eq(reviewsTable.userId, usersTable.id))
    .where(eq(reviewsTable.productId, productId))
    .orderBy(desc(reviewsTable.createdAt));

  res.json(reviews.map(({ review, userName }) => ({
    id: review.id,
    userId: review.userId,
    productId: review.productId,
    rating: review.rating,
    comment: review.comment,
    beforePhoto: review.beforePhoto ?? null,
    afterPhoto: review.afterPhoto ?? null,
    isVerified: review.isVerified,
    userName,
    createdAt: review.createdAt.toISOString(),
  })));
});

router.post("/products/:id/reviews", requireAuth, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const productId = parseInt(raw, 10);
  if (isNaN(productId)) { res.status(400).json({ error: "Invalid product id" }); return; }

  const parsed = ReviewInputSchema.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }

  const [product] = await db.select().from(productsTable).where(eq(productsTable.id, productId));
  if (!product) { res.status(404).json({ error: "Product not found" }); return; }

  const [review] = await db.insert(reviewsTable).values({
    userId: req.userId!,
    productId,
    ...parsed.data,
  }).returning();

  // Update product's average rating and review count
  const stats = await db
    .select({ avgRating: avg(reviewsTable.rating), total: count() })
    .from(reviewsTable)
    .where(eq(reviewsTable.productId, productId));

  if (stats[0]) {
    await db.update(productsTable)
      .set({
        rating: parseFloat(stats[0].avgRating ?? "0").toFixed(2),
        reviewCount: stats[0].total,
      })
      .where(eq(productsTable.id, productId));
  }

  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, req.userId!));

  res.status(201).json({
    id: review.id,
    userId: review.userId,
    productId: review.productId,
    rating: review.rating,
    comment: review.comment,
    beforePhoto: review.beforePhoto ?? null,
    afterPhoto: review.afterPhoto ?? null,
    isVerified: review.isVerified,
    userName: user?.fullName ?? "Anonymous",
    createdAt: review.createdAt.toISOString(),
  });
});

export default router;
