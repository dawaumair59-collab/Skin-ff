import { Router, type IRouter } from "express";
import { db, usersTable, ordersTable, orderItemsTable, skinAnalysesTable, productsTable } from "@workspace/db";
import { eq, count, sum, desc, gte, and, sql } from "drizzle-orm";
import { requireAuth } from "../middlewares/requireAuth";
import { requireAdmin } from "../middlewares/requireAdmin";
import { z } from "zod/v4";

const router: IRouter = Router();

// All admin routes require auth + admin role
router.use("/admin", requireAuth, requireAdmin);

// ---------------------------------------------------------------------------
// GET /admin/dashboard-stats
// ---------------------------------------------------------------------------
router.get("/admin/dashboard-stats", async (_req, res): Promise<void> => {
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);

  const [totalOrdersRow] = await db.select({ count: count() }).from(ordersTable);
  const [totalUsersRow] = await db.select({ count: count() }).from(usersTable);
  const [pendingRow] = await db
    .select({ count: count() })
    .from(ordersTable)
    .where(eq(ordersTable.status, "pending"));
  const [todayOrdersRow] = await db
    .select({ count: count() })
    .from(ordersTable)
    .where(gte(ordersTable.createdAt, todayStart));

  const revenueRows = await db
    .select({ total: sum(ordersTable.totalAmount) })
    .from(ordersTable)
    .where(eq(ordersTable.paymentStatus, "paid"));
  const todayRevenueRows = await db
    .select({ total: sum(ordersTable.totalAmount) })
    .from(ordersTable)
    .where(and(eq(ordersTable.paymentStatus, "paid"), gte(ordersTable.createdAt, todayStart)));

  res.json({
    success: true,
    data: {
      totalOrders: totalOrdersRow?.count ?? 0,
      totalRevenue: parseFloat(revenueRows[0]?.total ?? "0"),
      totalUsers: totalUsersRow?.count ?? 0,
      pendingOrders: pendingRow?.count ?? 0,
      todayOrders: todayOrdersRow?.count ?? 0,
      todayRevenue: parseFloat(todayRevenueRows[0]?.total ?? "0"),
    },
  });
});

// ---------------------------------------------------------------------------
// GET /admin/orders  (optionally ?status=pending)
// ---------------------------------------------------------------------------
router.get("/admin/orders", async (req, res): Promise<void> => {
  const { status } = req.query as Record<string, string>;
  let query = db
    .select({
      order: ordersTable,
      userName: usersTable.fullName,
      userEmail: usersTable.email,
    })
    .from(ordersTable)
    .innerJoin(usersTable, eq(ordersTable.userId, usersTable.id))
    .orderBy(desc(ordersTable.createdAt));

  const rows = await (status
    ? db
        .select({ order: ordersTable, userName: usersTable.fullName, userEmail: usersTable.email })
        .from(ordersTable)
        .innerJoin(usersTable, eq(ordersTable.userId, usersTable.id))
        .where(eq(ordersTable.status, status))
        .orderBy(desc(ordersTable.createdAt))
    : query);

  const result = await Promise.all(
    rows.map(async ({ order, userName, userEmail }) => {
      const items = await db.select().from(orderItemsTable).where(eq(orderItemsTable.orderId, order.id));
      return {
        id: order.id,
        status: order.status,
        paymentStatus: order.paymentStatus,
        totalAmount: parseFloat(order.totalAmount),
        address: order.address,
        createdAt: order.createdAt.toISOString(),
        user: { id: order.userId, name: userName, email: userEmail },
        items: items.map(i => ({
          id: i.id,
          name: i.name,
          quantity: i.quantity,
          price: parseFloat(i.price),
        })),
      };
    })
  );

  res.json({ success: true, data: result });
});

// ---------------------------------------------------------------------------
// PUT /admin/orders/:id/status
// ---------------------------------------------------------------------------
const UpdateOrderStatusSchema = z.object({
  status: z.enum(["pending", "confirmed", "shipped", "delivered", "cancelled"]),
});

router.put("/admin/orders/:id/status", async (req, res): Promise<void> => {
  const id = parseInt(req.params.id as string, 10);
  if (isNaN(id)) { res.status(400).json({ success: false, error: "Invalid id" }); return; }

  const parsed = UpdateOrderStatusSchema.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ success: false, error: parsed.error.message }); return; }

  const [updated] = await db
    .update(ordersTable)
    .set({ status: parsed.data.status })
    .where(eq(ordersTable.id, id))
    .returning();

  if (!updated) { res.status(404).json({ success: false, error: "Order not found" }); return; }

  res.json({ success: true, data: { id: updated.id, status: updated.status } });
});

// ---------------------------------------------------------------------------
// GET /admin/users
// ---------------------------------------------------------------------------
router.get("/admin/users", async (_req, res): Promise<void> => {
  const users = await db.select().from(usersTable).orderBy(desc(usersTable.createdAt));
  const result = await Promise.all(
    users.map(async (user) => {
      const [orderStats] = await db
        .select({ orderCount: count(), totalSpent: sum(ordersTable.totalAmount) })
        .from(ordersTable)
        .where(eq(ordersTable.userId, user.id));
      return {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        skinType: user.skinType,
        role: user.role,
        createdAt: user.createdAt.toISOString(),
        orderCount: orderStats?.orderCount ?? 0,
        totalSpent: parseFloat(orderStats?.totalSpent ?? "0"),
      };
    })
  );
  res.json({ success: true, data: result });
});

// ---------------------------------------------------------------------------
// GET /admin/skin-tests
// ---------------------------------------------------------------------------
router.get("/admin/skin-tests", async (_req, res): Promise<void> => {
  const rows = await db
    .select({
      analysis: skinAnalysesTable,
      userName: usersTable.fullName,
      userEmail: usersTable.email,
    })
    .from(skinAnalysesTable)
    .innerJoin(usersTable, eq(skinAnalysesTable.userId, usersTable.id))
    .orderBy(desc(skinAnalysesTable.createdAt));

  res.json({
    success: true,
    data: rows.map(({ analysis, userName, userEmail }) => ({
      id: analysis.id,
      userId: analysis.userId,
      skinType: analysis.skinType,
      concerns: analysis.concerns ?? [],
      score: analysis.score,
      createdAt: analysis.createdAt.toISOString(),
      user: { name: userName, email: userEmail },
    })),
  });
});

// ---------------------------------------------------------------------------
// GET /admin/products  (full list including inactive)
// ---------------------------------------------------------------------------
router.get("/admin/products", async (_req, res): Promise<void> => {
  const products = await db.select().from(productsTable).orderBy(desc(productsTable.createdAt));
  res.json({
    success: true,
    data: products.map(p => ({
      id: p.id,
      name: p.name,
      brand: p.brand,
      category: p.category,
      price: parseFloat(p.price),
      originalPrice: p.originalPrice ? parseFloat(p.originalPrice) : null,
      stock: p.stock,
      isActive: p.isActive,
      rating: parseFloat(p.rating),
      reviewCount: p.reviewCount,
    })),
  });
});

export default router;
