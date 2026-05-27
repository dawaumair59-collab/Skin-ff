import { Router, type IRouter } from "express";
import { db, ordersTable, orderItemsTable, cartsTable, cartItemsTable, productsTable, kitsTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { requireAuth } from "../middlewares/requireAuth";
import { z } from "zod/v4";

const router: IRouter = Router();

const PlaceOrderSchema = z.object({
  address: z.object({
    fullName: z.string(),
    line1: z.string(),
    line2: z.string().optional(),
    city: z.string(),
    state: z.string(),
    pincode: z.string(),
    phone: z.string(),
  }),
});

async function serializeOrder(order: typeof ordersTable.$inferSelect) {
  const items = await db.select().from(orderItemsTable).where(eq(orderItemsTable.orderId, order.id));
  return {
    id: order.id,
    totalAmount: parseFloat(order.totalAmount),
    status: order.status,
    paymentStatus: order.paymentStatus,
    address: order.address,
    items: items.map(i => ({
      id: i.id,
      name: i.name,
      quantity: i.quantity,
      price: parseFloat(i.price),
      productId: i.productId,
      kitId: i.kitId,
    })),
    createdAt: order.createdAt.toISOString(),
  };
}

router.get("/orders", requireAuth, async (req, res): Promise<void> => {
  const orders = await db.select().from(ordersTable)
    .where(eq(ordersTable.userId, req.userId!))
    .orderBy(desc(ordersTable.createdAt));
  const result = await Promise.all(orders.map(serializeOrder));
  res.json(result);
});

router.post("/orders", requireAuth, async (req, res): Promise<void> => {
  const parsed = PlaceOrderSchema.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }

  // Get user's cart
  const [cart] = await db.select().from(cartsTable).where(eq(cartsTable.userId, req.userId!));
  if (!cart) { res.status(400).json({ error: "Cart is empty" }); return; }
  const cartItems = await db.select().from(cartItemsTable).where(eq(cartItemsTable.cartId, cart.id));
  if (cartItems.length === 0) { res.status(400).json({ error: "Cart is empty" }); return; }

  // Build order items with prices
  const orderItems: { name: string; quantity: number; price: string; productId: number | null; kitId: number | null }[] = [];
  let total = 0;

  for (const item of cartItems) {
    if (item.productId) {
      const [product] = await db.select().from(productsTable).where(eq(productsTable.id, item.productId));
      if (product) {
        const price = parseFloat(product.price);
        total += price * item.quantity;
        orderItems.push({ name: product.name, quantity: item.quantity, price: product.price, productId: item.productId, kitId: null });
      }
    } else if (item.kitId) {
      const [kit] = await db.select().from(kitsTable).where(eq(kitsTable.id, item.kitId!));
      if (kit) {
        const price = parseFloat(kit.price);
        total += price * item.quantity;
        orderItems.push({ name: kit.name, quantity: item.quantity, price: kit.price, productId: null, kitId: item.kitId });
      }
    }
  }

  // Create order
  const [order] = await db.insert(ordersTable).values({
    userId: req.userId!,
    totalAmount: total.toFixed(2),
    address: parsed.data.address,
    status: "confirmed",
    paymentStatus: "paid",
  }).returning();

  await db.insert(orderItemsTable).values(
    orderItems.map(i => ({ orderId: order.id, ...i }))
  );

  // Clear cart
  await db.delete(cartItemsTable).where(eq(cartItemsTable.cartId, cart.id));

  res.status(201).json(await serializeOrder(order));
});

router.get("/orders/:id", requireAuth, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }
  const [order] = await db.select().from(ordersTable).where(eq(ordersTable.id, id));
  if (!order || order.userId !== req.userId) { res.status(404).json({ error: "Order not found" }); return; }
  res.json(await serializeOrder(order));
});

export default router;
