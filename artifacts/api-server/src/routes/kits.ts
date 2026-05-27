import { Router, type IRouter } from "express";
import { db, kitsTable, kitProductsTable, productsTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router: IRouter = Router();

function serializeKit(kit: typeof kitsTable.$inferSelect, products: any[] = []) {
  return {
    id: kit.id,
    name: kit.name,
    description: kit.description,
    price: parseFloat(kit.price),
    originalPrice: kit.originalPrice ? parseFloat(kit.originalPrice) : null,
    concern: kit.concern,
    imageUrl: kit.imageUrl,
    isActive: kit.isActive,
    products,
  };
}

router.get("/kits", async (_req, res): Promise<void> => {
  const kits = await db.select().from(kitsTable).where(eq(kitsTable.isActive, true));
  const result = await Promise.all(
    kits.map(async (kit) => {
      const kitProds = await db
        .select({ product: productsTable })
        .from(kitProductsTable)
        .innerJoin(productsTable, eq(kitProductsTable.productId, productsTable.id))
        .where(eq(kitProductsTable.kitId, kit.id));
      return serializeKit(
        kit,
        kitProds.map(({ product: p }) => ({
          id: p.id,
          name: p.name,
          brand: p.brand,
          category: p.category,
          imageUrl: p.imageUrl,
          price: parseFloat(p.price),
        }))
      );
    })
  );
  res.json(result);
});

router.get("/kits/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }
  const [kit] = await db.select().from(kitsTable).where(eq(kitsTable.id, id));
  if (!kit) { res.status(404).json({ error: "Kit not found" }); return; }
  const kitProds = await db
    .select({ product: productsTable })
    .from(kitProductsTable)
    .innerJoin(productsTable, eq(kitProductsTable.productId, productsTable.id))
    .where(eq(kitProductsTable.kitId, id));
  res.json(
    serializeKit(
      kit,
      kitProds.map(({ product: p }) => ({
        id: p.id,
        name: p.name,
        brand: p.brand,
        category: p.category,
        imageUrl: p.imageUrl,
        price: parseFloat(p.price),
      }))
    )
  );
});

export default router;
