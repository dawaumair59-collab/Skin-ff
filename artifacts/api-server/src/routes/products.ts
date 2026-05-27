import { Router, type IRouter } from "express";
import { db, productsTable, skinAnalysesTable, usersTable } from "@workspace/db";
import { eq, desc, ilike, sql } from "drizzle-orm";
import { requireAuth } from "../middlewares/requireAuth";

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

export default router;
