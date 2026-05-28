import { Router, type IRouter } from "express";
import { db, productsTable, skinAnalysesTable, usersTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { requireAuth } from "../middlewares/requireAuth";
import { requireAdmin } from "../middlewares/requireAdmin";
import { z } from "zod/v4";

const router: IRouter = Router();

function serializeProduct(p: typeof productsTable.$inferSelect) {
  return {
    id: p.id,
    name: p.name,
    brand: p.brand,
    category: p.category,
    description: p.description,
    price: parseFloat(p.price),
    imageUrl: p.imageUrl,
    skinTypes: p.skinTypes ?? [],
    concerns: p.concerns ?? [],
    ingredients: p.ingredients ?? [],
    rating: parseFloat(p.rating),
    reviewCount: p.reviewCount,
  };
}

router.get("/products", async (req, res): Promise<void> => {
  const { category, skinType, concern } = req.query as Record<string, string>;

  let products = await db.select().from(productsTable);

  if (category) {
    products = products.filter(p => p.category.toLowerCase() === category.toLowerCase());
  }
  if (skinType) {
    products = products.filter(p =>
      (p.skinTypes ?? []).some((s: string) => s.toLowerCase().includes(skinType.toLowerCase()))
    );
  }
  if (concern) {
    products = products.filter(p =>
      (p.concerns ?? []).some((c: string) => c.toLowerCase().includes(concern.toLowerCase()))
    );
  }

  res.json(products.map(serializeProduct));
});

router.get("/products/recommended", requireAuth, async (req, res): Promise<void> => {
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, req.userId!));
  if (!user || !user.skinType) {
    const all = await db.select().from(productsTable).limit(6);
    res.json(all.map(serializeProduct));
    return;
  }

  const all = await db.select().from(productsTable);
  const recommended = all.filter(p =>
    (p.skinTypes ?? []).some((s: string) => s.toLowerCase().includes(user.skinType!.toLowerCase())) ||
    (user.skinConcerns ?? []).some((c: string) =>
      (p.concerns ?? []).some((pc: string) => pc.toLowerCase().includes(c.toLowerCase()))
    )
  );

  res.json((recommended.length > 0 ? recommended : all.slice(0, 6)).map(serializeProduct));
});

router.get("/products/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid product id" });
    return;
  }
  const [product] = await db.select().from(productsTable).where(eq(productsTable.id, id));
  if (!product) {
    res.status(404).json({ error: "Product not found" });
    return;
  }
  res.json(serializeProduct(product));
});

// ---------------------------------------------------------------------------
// Admin: POST /products — create
// ---------------------------------------------------------------------------
const ProductInputSchema = z.object({
  name: z.string().min(1),
  brand: z.string().min(1),
  category: z.string().min(1),
  description: z.string().min(1),
  price: z.number().positive(),
  originalPrice: z.number().positive().optional(),
  imageUrl: z.string().url(),
  skinTypes: z.array(z.string()).default([]),
  concerns: z.array(z.string()).default([]),
  ingredients: z.array(z.string()).default([]),
  stock: z.number().int().min(0).default(100),
});

router.post("/products", requireAuth, requireAdmin, async (req, res): Promise<void> => {
  const parsed = ProductInputSchema.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ success: false, error: parsed.error.message }); return; }
  const [product] = await db.insert(productsTable).values({
    ...parsed.data,
    price: parsed.data.price.toString(),
    originalPrice: parsed.data.originalPrice?.toString(),
    isActive: true,
  }).returning();
  res.status(201).json({ success: true, data: serializeProduct(product) });
});

// ---------------------------------------------------------------------------
// Admin: PUT /products/:id — update
// ---------------------------------------------------------------------------
const ProductUpdateSchema = z.object({
  name: z.string().min(1).optional(),
  brand: z.string().min(1).optional(),
  category: z.string().min(1).optional(),
  description: z.string().min(1).optional(),
  price: z.number().positive().optional(),
  originalPrice: z.number().positive().optional(),
  imageUrl: z.string().url().optional(),
  skinTypes: z.array(z.string()).optional(),
  concerns: z.array(z.string()).optional(),
  ingredients: z.array(z.string()).optional(),
  stock: z.number().int().min(0).optional(),
  isActive: z.boolean().optional(),
});

router.put("/products/:id", requireAuth, requireAdmin, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) { res.status(400).json({ success: false, error: "Invalid id" }); return; }
  const parsed = ProductUpdateSchema.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ success: false, error: parsed.error.message }); return; }
  const updates: Record<string, unknown> = { ...parsed.data };
  if (parsed.data.price !== undefined) updates.price = parsed.data.price.toString();
  if (parsed.data.originalPrice !== undefined) updates.originalPrice = parsed.data.originalPrice.toString();
  const [updated] = await db.update(productsTable).set(updates).where(eq(productsTable.id, id)).returning();
  if (!updated) { res.status(404).json({ success: false, error: "Product not found" }); return; }
  res.json({ success: true, data: serializeProduct(updated) });
});

// ---------------------------------------------------------------------------
// Admin: DELETE /products/:id — soft delete (isActive = false)
// ---------------------------------------------------------------------------
router.delete("/products/:id", requireAuth, requireAdmin, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) { res.status(400).json({ success: false, error: "Invalid id" }); return; }
  const [updated] = await db
    .update(productsTable)
    .set({ isActive: false })
    .where(eq(productsTable.id, id))
    .returning();
  if (!updated) { res.status(404).json({ success: false, error: "Product not found" }); return; }
  res.json({ success: true, data: { id: updated.id, isActive: false } });
});

export default router;
