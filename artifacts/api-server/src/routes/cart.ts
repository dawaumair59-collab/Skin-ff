import { Router, type IRouter } from "express";
import { db, cartsTable, cartItemsTable, productsTable, kitsTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { requireAuth } from "../middlewares/requireAuth";
import { z } from "zod/v4";

const router: IRouter = Router();

const CartItemInputSchema = z.object({
  productId: z.number().int().optional(),
  kitId: z.number().int().optional(),
  quantity: z.number().int().min(1).default(1),
});

const CartItemUpdateSchema = z.object({
  quantity: z.number().int().min(1),
});

async function getOrCreateCart(userId: number) {
  const [existing] = await db.select().from(cartsTable).where(eq(cartsTable.userId, userId));
  if (existing) return existing;
  const [created] = await db.insert(cartsTable).values({ userId }).returning();
  return created;
}

async function buildCartResponse(cartId: number) {
  const items = await db.select().from(cartItemsTable).where(eq(cartItemsTable.cartId, cartId));

  const enriched = await Promise.all(
    items.map(async (item) => {
      if (item.productId) {
        const [product] = await db.select().from(productsTable).where(eq(productsTable.id, item.productId));
        return {
          id: item.id,
          quantity: item.quantity,
          type: "product",
          productId: item.productId,
          kitId: null,
          name: product?.name ?? "Unknown",
          brand: product?.brand ?? "",
          price: product ? parseFloat(product.price) : 0,
          imageUrl: product?.imageUrl ?? "",
        };
      } else if (item.kitId) {
        const [kit] = await db.select().from(kitsTable).where(eq(kitsTable.id, item.kitId!));
        return {
          id: item.id,
          quantity: item.quantity,
          type: "kit",
          productId: null,
          kitId: item.kitId,
          name: kit?.name ?? "Unknown Kit",
          brand: "",
          price: kit ? parseFloat(kit.price) : 0,
          imageUrl: kit?.imageUrl ?? "",
        };
      }
      return null;
    })
  );

  const validItems = enriched.filter(Boolean) as NonNullable<(typeof enriched)[0]>[];
  const total = validItems.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return { cartId, items: validItems, total };
}

router.get("/cart", requireAuth, async (req, res): Promise<void> => {
  const cart = await getOrCreateCart(req.userId!);
  res.json(await buildCartResponse(cart.id));
});

router.post("/cart/items", requireAuth, async (req, res): Promise<void> => {
  const parsed = CartItemInputSchema.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }
  if (!parsed.data.productId && !parsed.data.kitId) {
    res.status(400).json({ error: "productId or kitId required" }); return;
  }
  const cart = await getOrCreateCart(req.userId!);

  // Check if item already exists in cart
  const existing = await db.select().from(cartItemsTable).where(
    and(
      eq(cartItemsTable.cartId, cart.id),
      parsed.data.productId
        ? eq(cartItemsTable.productId, parsed.data.productId)
        : eq(cartItemsTable.kitId, parsed.data.kitId!)
    )
  );

  if (existing.length > 0) {
    await db
      .update(cartItemsTable)
      .set({ quantity: existing[0].quantity + parsed.data.quantity })
      .where(eq(cartItemsTable.id, existing[0].id));
  } else {
    await db.insert(cartItemsTable).values({
      cartId: cart.id,
      productId: parsed.data.productId ?? null,
      kitId: parsed.data.kitId ?? null,
      quantity: parsed.data.quantity,
    });
  }

  res.json(await buildCartResponse(cart.id));
});

router.patch("/cart/items/:id", requireAuth, async (req, res): Promise<void> => {
  const itemId = parseInt(req.params.id as string, 10);
  if (isNaN(itemId)) { res.status(400).json({ error: "Invalid id" }); return; }
  const parsed = CartItemUpdateSchema.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }
  const cart = await getOrCreateCart(req.userId!);
  await db.update(cartItemsTable)
    .set({ quantity: parsed.data.quantity })
    .where(and(eq(cartItemsTable.id, itemId), eq(cartItemsTable.cartId, cart.id)));
  res.json(await buildCartResponse(cart.id));
});

router.delete("/cart/items/:id", requireAuth, async (req, res): Promise<void> => {
  const itemId = parseInt(req.params.id as string, 10);
  if (isNaN(itemId)) { res.status(400).json({ error: "Invalid id" }); return; }
  const cart = await getOrCreateCart(req.userId!);
  await db.delete(cartItemsTable)
    .where(and(eq(cartItemsTable.id, itemId), eq(cartItemsTable.cartId, cart.id)));
  res.json(await buildCartResponse(cart.id));
});

router.delete("/cart", requireAuth, async (req, res): Promise<void> => {
  const cart = await getOrCreateCart(req.userId!);
  await db.delete(cartItemsTable).where(eq(cartItemsTable.cartId, cart.id));
  res.sendStatus(204);
});

export default router;
