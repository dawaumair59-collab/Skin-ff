import { useState, useMemo } from "react";
import {
  useGetAdminStats, getGetAdminStatsQueryKey,
  useGetAdminOrders, getGetAdminOrdersQueryKey,
  useGetAdminUsers, getGetAdminUsersQueryKey,
  useGetAdminSkinTests, getGetAdminSkinTestsQueryKey,
  useGetAdminProducts, getGetAdminProductsQueryKey,
  useUpdateAdminOrderStatus,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Navbar } from "@/components/Navbar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { format, subDays } from "date-fns";
import {
  BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip,
  ResponsiveContainer, CartesianGrid, PieChart, Pie, Cell, Legend,
} from "recharts";
import {
  LayoutDashboard, ShoppingBag, Users, IndianRupee, Clock,
  TrendingUp, Package, FlaskConical, ChevronRight, AlertCircle,
  Search, Eye, X, Menu, ArrowUpRight, ArrowDownRight,
  CheckCheck, Truck, XCircle, RefreshCw, Star, Tag,
} from "lucide-react";

/* ─────────────────────────────────────────
   UTILS
───────────────────────────────────────── */
function formatPrice(n: number) {
  return `₹${Math.round(n).toLocaleString("en-IN")}`;
}

type AdminSection = "overview" | "orders" | "products" | "users" | "skintests" | "analytics";

const NAV_ITEMS: { id: AdminSection; label: string; icon: React.ElementType }[] = [
  { id: "overview",  label: "Overview",    icon: LayoutDashboard },
  { id: "orders",    label: "Orders",      icon: ShoppingBag },
  { id: "products",  label: "Products",    icon: Package },
  { id: "users",     label: "Users",       icon: Users },
  { id: "skintests", label: "Skin Tests",  icon: FlaskConical },
  { id: "analytics", label: "Analytics",   icon: TrendingUp },
];

const STATUS_CFG: Record<string, { color: string; icon: React.ElementType }> = {
  pending:   { color: "bg-amber-100 text-amber-700 border-amber-200",   icon: Clock },
  confirmed: { color: "bg-blue-100 text-blue-700 border-blue-200",      icon: CheckCheck },
  shipped:   { color: "bg-indigo-100 text-indigo-700 border-indigo-200", icon: Truck },
  delivered: { color: "bg-green-100 text-green-700 border-green-200",   icon: CheckCheck },
  cancelled: { color: "bg-red-100 text-red-700 border-red-200",         icon: XCircle },
};

function SectionSkeleton() {
  return (
    <div className="space-y-4">
      <Skeleton className="h-8 w-40" />
      <div className="grid grid-cols-2 gap-4">
        {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-28 rounded-xl" />)}
      </div>
      <Skeleton className="h-56 rounded-xl" />
    </div>
  );
}

/* ─────────────────────────────────────────
   STAT CARD
───────────────────────────────────────── */
function StatCard({
  icon: Icon, label, value, sub, trend, iconBg = "bg-primary/10 text-primary",
}: {
  icon: React.ElementType; label: string; value: string | number;
  sub?: string; trend?: number; iconBg?: string;
}) {
  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardContent className="p-5">
        <div className="flex items-start justify-between mb-3">
          <p className="text-xs font-medium text-muted-foreground">{label}</p>
          <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${iconBg}`}>
            <Icon className="h-4 w-4" />
          </div>
        </div>
        <p className="text-2xl font-bold text-foreground">{value}</p>
        <div className="flex items-center gap-1.5 mt-1">
          {trend != null && (
            trend >= 0
              ? <ArrowUpRight className="h-3.5 w-3.5 text-green-600" />
              : <ArrowDownRight className="h-3.5 w-3.5 text-red-500" />
          )}
          {sub && <p className="text-xs text-muted-foreground">{sub}</p>}
        </div>
      </CardContent>
    </Card>
  );
}

/* ─────────────────────────────────────────
   OVERVIEW SECTION
───────────────────────────────────────── */
function Overview({ stats, isLoading, orders }: { stats: any; isLoading: boolean; orders: any[] }) {
  const recentOrders = orders.slice(0, 5);

  const revenueData = useMemo(() => {
    const buckets: Record<string, number> = {};
    const today = new Date();
    for (let i = 6; i >= 0; i--) {
      const d = format(subDays(today, i), "MMM d");
      buckets[d] = 0;
    }
    orders.forEach(o => {
      const d = format(new Date(o.createdAt), "MMM d");
      if (buckets[d] != null) buckets[d] += o.totalAmount;
    });
    return Object.entries(buckets).map(([date, revenue]) => ({ date, revenue: Math.round(revenue) }));
  }, [orders]);

  if (isLoading) return <SectionSkeleton />;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-foreground">Dashboard Overview</h2>
        <p className="text-sm text-muted-foreground mt-1">Platform health at a glance</p>
      </div>

      {/* Stats */}
      {stats ? (
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
          <StatCard icon={ShoppingBag} label="Total Orders"    value={stats.totalOrders}          sub="all time"        iconBg="bg-blue-100 text-blue-700" />
          <StatCard icon={IndianRupee} label="Total Revenue"   value={formatPrice(stats.totalRevenue)} sub="all time"    iconBg="bg-green-100 text-green-700" trend={1} />
          <StatCard icon={Users}       label="Total Users"     value={stats.totalUsers}            sub="registered"      iconBg="bg-purple-100 text-purple-700" />
          <StatCard icon={Clock}       label="Pending Orders"  value={stats.pendingOrders}         sub="needs action"    iconBg="bg-amber-100 text-amber-600" />
          <StatCard icon={TrendingUp}  label="Today's Orders"  value={stats.todayOrders}           sub="last 24h"        iconBg="bg-indigo-100 text-indigo-700" trend={1} />
          <StatCard icon={IndianRupee} label="Today's Revenue" value={formatPrice(stats.todayRevenue)} sub="last 24h"   iconBg="bg-rose-100 text-rose-700" trend={1} />
        </div>
      ) : (
        <div className="flex items-start gap-3 p-4 bg-amber-50 border border-amber-200 rounded-xl text-amber-700 text-sm">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>Admin access required. Make sure your account has the admin role.</span>
        </div>
      )}

      {/* Revenue chart */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-semibold">Revenue — Last 7 Days</CardTitle>
        </CardHeader>
        <CardContent>
          {revenueData.every(d => d.revenue === 0) ? (
            <div className="h-40 flex items-center justify-center flex-col gap-2">
              <TrendingUp className="h-8 w-8 text-muted-foreground/20" />
              <p className="text-sm text-muted-foreground">No revenue data yet</p>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={revenueData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(150 12% 92%)" />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} stroke="hsl(150 8% 65%)" />
                <YAxis tick={{ fontSize: 11 }} stroke="hsl(150 8% 65%)" tickFormatter={v => `₹${(v/1000).toFixed(0)}k`} />
                <Tooltip formatter={(v: any) => formatPrice(v)} contentStyle={{ fontSize: 12, borderRadius: 8 }} />
                <Bar dataKey="revenue" fill="hsl(152 28% 38%)" radius={[4, 4, 0, 0]} name="Revenue" />
              </BarChart>
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>

      {/* Recent orders */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold">Recent Orders</CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          {recentOrders.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-6">No orders yet</p>
          ) : (
            <div className="divide-y divide-border/60">
              {recentOrders.map(order => {
                const cfg = STATUS_CFG[order.status] ?? STATUS_CFG.pending;
                const Icon = cfg.icon;
                return (
                  <div key={order.id} className="py-3 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-medium text-sm text-foreground">#{order.id}</span>
                        <Badge className={`text-[10px] border ${cfg.color} gap-1 py-0`}>
                          <Icon className="h-2.5 w-2.5" />{order.status}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground truncate">{order.user?.fullName} · {format(new Date(order.createdAt), "d MMM, h:mm a")}</p>
                    </div>
                    <span className="font-semibold text-sm text-foreground shrink-0">{formatPrice(order.totalAmount)}</span>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

/* ─────────────────────────────────────────
   ORDERS SECTION
───────────────────────────────────────── */
function OrdersSection() {
  const qc = useQueryClient();
  const { toast } = useToast();
  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [selectedOrder, setSelectedOrder] = useState<any | null>(null);

  const params = statusFilter !== "all" ? { status: statusFilter } : {};
  const { data, isLoading } = useGetAdminOrders(params, {
    query: { queryKey: getGetAdminOrdersQueryKey(params) },
  });
  const updateStatus = useUpdateAdminOrderStatus();
  const orders: any[] = useMemo(() => {
    const raw = (data as any)?.data ?? [];
    if (!search.trim()) return raw;
    const q = search.toLowerCase();
    return raw.filter((o: any) =>
      String(o.id).includes(q) ||
      o.user?.fullName?.toLowerCase().includes(q) ||
      o.user?.email?.toLowerCase().includes(q)
    );
  }, [data, search]);

  const handleStatus = (id: number, status: string) => {
    updateStatus.mutate({ id, data: { status: status as any } }, {
      onSuccess: () => {
        qc.invalidateQueries({ queryKey: getGetAdminOrdersQueryKey({}) });
        qc.invalidateQueries({ queryKey: getGetAdminStatsQueryKey() });
        toast({ title: "Order status updated" });
      },
    });
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-bold text-foreground">Orders</h2>
        <p className="text-sm text-muted-foreground mt-1">{orders.length} order{orders.length !== 1 ? "s" : ""}</p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by order ID, name, email..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="pl-9 h-9"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full sm:w-44 h-9">
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            {["pending","confirmed","shipped","delivered","cancelled"].map(s => (
              <SelectItem key={s} value={s} className="capitalize">{s}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Status summary pills */}
      <div className="flex gap-2 flex-wrap">
        {["pending","confirmed","shipped","delivered","cancelled"].map(s => {
          const all = (data as any)?.data ?? [];
          const cnt = all.filter((o: any) => o.status === s).length;
          const cfg = STATUS_CFG[s];
          return (
            <button
              key={s}
              onClick={() => setStatusFilter(statusFilter === s ? "all" : s)}
              className={`text-xs px-3 py-1 rounded-full border font-medium transition-all capitalize ${
                statusFilter === s ? cfg.color : "bg-muted/50 text-muted-foreground border-border hover:border-primary/30"
              }`}
            >
              {s} ({cnt})
            </button>
          );
        })}
      </div>

      {/* Orders list */}
      {isLoading ? (
        <div className="space-y-3">{[...Array(5)].map((_, i) => <Skeleton key={i} className="h-28 rounded-xl" />)}</div>
      ) : orders.length === 0 ? (
        <div className="text-center py-14 text-muted-foreground">
          <ShoppingBag className="h-10 w-10 mx-auto mb-3 opacity-25" />
          <p>No orders found</p>
        </div>
      ) : (
        <div className="space-y-3">
          {orders.map(order => {
            const cfg = STATUS_CFG[order.status] ?? STATUS_CFG.pending;
            const Icon = cfg.icon;
            return (
              <Card key={order.id} className="hover:shadow-sm transition-shadow">
                <CardContent className="p-4 space-y-3">
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold text-sm text-foreground">#{order.id}</span>
                        <Badge className={`text-[10px] border ${cfg.color} flex items-center gap-1 py-0`}>
                          <Icon className="h-2.5 w-2.5" />{order.status}
                        </Badge>
                        <span className={`text-[10px] px-1.5 py-0.5 rounded border ${order.paymentStatus === "paid" ? "bg-green-50 text-green-700 border-green-200" : "bg-muted text-muted-foreground border-border"}`}>
                          {order.paymentStatus}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5 font-medium">{order.user?.fullName}</p>
                      <p className="text-xs text-muted-foreground">{order.user?.email}</p>
                      <p className="text-xs text-muted-foreground">{format(new Date(order.createdAt), "d MMM yyyy, h:mm a")}</p>
                    </div>
                    <div className="text-right shrink-0 space-y-1">
                      <p className="font-bold text-foreground">{formatPrice(order.totalAmount)}</p>
                      <p className="text-xs text-muted-foreground">{order.items?.length} item(s)</p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-muted-foreground bg-muted/40 rounded-lg px-2.5 py-1.5 truncate">
                        {order.items?.map((i: any) => `${i.name} ×${i.quantity}`).join(" · ")}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <Button variant="ghost" size="sm" className="h-7 px-2 text-xs gap-1" onClick={() => setSelectedOrder(order)}>
                        <Eye className="h-3 w-3" /> View
                      </Button>
                      <Select value={order.status} onValueChange={v => handleStatus(order.id, v)}>
                        <SelectTrigger className="w-32 h-7 text-xs">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {["pending","confirmed","shipped","delivered","cancelled"].map(s => (
                            <SelectItem key={s} value={s} className="text-xs capitalize">{s}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Order detail modal */}
      <Dialog open={!!selectedOrder} onOpenChange={() => setSelectedOrder(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Order #{selectedOrder?.id}</DialogTitle>
          </DialogHeader>
          {selectedOrder && (
            <div className="space-y-4 text-sm">
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <p className="text-muted-foreground">Customer</p>
                  <p className="font-medium mt-0.5">{selectedOrder.user?.fullName}</p>
                  <p className="text-muted-foreground">{selectedOrder.user?.email}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Placed</p>
                  <p className="font-medium mt-0.5">{format(new Date(selectedOrder.createdAt), "d MMM yyyy")}</p>
                  <p className="text-muted-foreground">{format(new Date(selectedOrder.createdAt), "h:mm a")}</p>
                </div>
              </div>
              <Separator />
              <div>
                <p className="text-xs text-muted-foreground mb-2 font-semibold">Items</p>
                <div className="space-y-1.5">
                  {(selectedOrder.items ?? []).map((item: any, i: number) => (
                    <div key={i} className="flex justify-between text-sm">
                      <span>{item.name} × {item.quantity}</span>
                      <span className="font-medium">{formatPrice(item.price * item.quantity)}</span>
                    </div>
                  ))}
                </div>
              </div>
              <Separator />
              <div className="flex justify-between font-bold">
                <span>Total</span>
                <span>{formatPrice(selectedOrder.totalAmount)}</span>
              </div>
              {selectedOrder.address && (
                <>
                  <Separator />
                  <div>
                    <p className="text-xs text-muted-foreground mb-1.5 font-semibold">Delivery Address</p>
                    <p className="text-xs leading-relaxed">
                      {selectedOrder.address.fullName}<br />
                      {selectedOrder.address.line1}{selectedOrder.address.line2 ? `, ${selectedOrder.address.line2}` : ""}<br />
                      {selectedOrder.address.city}, {selectedOrder.address.state} – {selectedOrder.address.pincode}<br />
                      Phone: {selectedOrder.address.phone}
                    </p>
                  </div>
                </>
              )}
              <div className="flex justify-between items-center pt-1">
                <p className="text-xs text-muted-foreground font-semibold">Update status</p>
                <Select value={selectedOrder.status} onValueChange={v => { handleStatus(selectedOrder.id, v); setSelectedOrder((p: any) => ({ ...p, status: v })); }}>
                  <SelectTrigger className="w-36 h-7 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {["pending","confirmed","shipped","delivered","cancelled"].map(s => (
                      <SelectItem key={s} value={s} className="text-xs capitalize">{s}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

/* ─────────────────────────────────────────
   PRODUCTS SECTION
───────────────────────────────────────── */
function ProductsSection() {
  const { data, isLoading } = useGetAdminProducts({ query: { queryKey: getGetAdminProductsQueryKey() } });
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");

  const products: any[] = useMemo(() => {
    const raw = (data as any)?.data ?? (Array.isArray(data) ? data : []);
    let filtered = raw;
    if (search.trim()) {
      const q = search.toLowerCase();
      filtered = filtered.filter((p: any) => p.name?.toLowerCase().includes(q) || p.concern?.toLowerCase().includes(q));
    }
    if (categoryFilter !== "all") {
      filtered = filtered.filter((p: any) => p.category === categoryFilter || p.concern === categoryFilter);
    }
    return filtered;
  }, [data, search, categoryFilter]);

  const categories: string[] = useMemo(() => {
    const raw = (data as any)?.data ?? (Array.isArray(data) ? data : []);
    const cats = new Set<string>();
    raw.forEach((p: any) => { if (p.category) cats.add(p.category); });
    return Array.from(cats);
  }, [data]);

  return (
    <div className="space-y-5">
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-xl font-bold text-foreground">Products</h2>
          <p className="text-sm text-muted-foreground mt-1">{products.length} product{products.length !== 1 ? "s" : ""}</p>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search products..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9 h-9" />
        </div>
        {categories.length > 0 && (
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger className="w-full sm:w-44 h-9">
              <SelectValue placeholder="All categories" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All categories</SelectItem>
              {categories.map(c => <SelectItem key={c} value={c} className="capitalize">{c}</SelectItem>)}
            </SelectContent>
          </Select>
        )}
      </div>

      {isLoading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => <Skeleton key={i} className="h-44 rounded-xl" />)}
        </div>
      ) : products.length === 0 ? (
        <div className="text-center py-14 text-muted-foreground">
          <Package className="h-10 w-10 mx-auto mb-3 opacity-25" />
          <p>No products found</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {products.map((product: any) => (
            <Card key={product.id} className="hover:shadow-md transition-shadow overflow-hidden">
              <div className="aspect-[16/9] bg-gradient-to-br from-primary/10 to-primary/5 flex items-center justify-center relative">
                {product.imageUrl ? (
                  <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover" />
                ) : (
                  <Package className="h-10 w-10 text-primary/30" />
                )}
                {product.stock <= 5 && product.stock != null && (
                  <Badge className="absolute top-2 right-2 bg-red-100 text-red-700 border-red-200 text-[10px]">Low stock</Badge>
                )}
                {product.isSubscribable && (
                  <Badge className="absolute top-2 left-2 bg-primary/10 text-primary border-primary/20 text-[10px]">Subscribe</Badge>
                )}
              </div>
              <CardContent className="p-4 space-y-2">
                <div>
                  <p className="font-semibold text-sm text-foreground line-clamp-1">{product.name}</p>
                  <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
                    {product.category && (
                      <span className="text-[10px] bg-muted/60 border border-border/60 rounded-full px-1.5 py-0.5 capitalize">{product.category}</span>
                    )}
                    {product.concern && (
                      <span className="text-[10px] bg-rose-50 border border-rose-200 text-rose-700 rounded-full px-1.5 py-0.5 capitalize">{product.concern}</span>
                    )}
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <span className="font-bold text-foreground">{formatPrice(product.price)}</span>
                    {product.originalPrice && product.originalPrice > product.price && (
                      <span className="text-xs text-muted-foreground line-through">{formatPrice(product.originalPrice)}</span>
                    )}
                  </div>
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    {product.rating != null && (
                      <><Star className="h-3 w-3 text-amber-500 fill-amber-500" />{product.rating}</>
                    )}
                  </div>
                </div>
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>Stock: <span className={product.stock <= 5 ? "text-red-600 font-medium" : "text-foreground font-medium"}>{product.stock ?? "—"}</span></span>
                  <span className={`px-1.5 py-0.5 rounded border text-[10px] ${product.isActive !== false ? "bg-green-50 text-green-700 border-green-200" : "bg-muted text-muted-foreground border-border"}`}>
                    {product.isActive !== false ? "Active" : "Inactive"}
                  </span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

/* ─────────────────────────────────────────
   USERS SECTION
───────────────────────────────────────── */
function UsersSection() {
  const { data, isLoading } = useGetAdminUsers({ query: { queryKey: getGetAdminUsersQueryKey() } });
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [selectedUser, setSelectedUser] = useState<any | null>(null);

  const users: any[] = useMemo(() => {
    const raw = (data as any)?.data ?? [];
    let filtered = raw;
    if (search.trim()) {
      const q = search.toLowerCase();
      filtered = filtered.filter((u: any) =>
        u.fullName?.toLowerCase().includes(q) || u.email?.toLowerCase().includes(q)
      );
    }
    if (roleFilter !== "all") filtered = filtered.filter((u: any) => u.role === roleFilter);
    return filtered;
  }, [data, search, roleFilter]);

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-bold text-foreground">Users</h2>
        <p className="text-sm text-muted-foreground mt-1">{users.length} registered user{users.length !== 1 ? "s" : ""}</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search by name or email..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9 h-9" />
        </div>
        <Select value={roleFilter} onValueChange={setRoleFilter}>
          <SelectTrigger className="w-full sm:w-36 h-9">
            <SelectValue placeholder="All roles" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All roles</SelectItem>
            <SelectItem value="user">User</SelectItem>
            <SelectItem value="admin">Admin</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <div className="space-y-2">{[...Array(6)].map((_, i) => <Skeleton key={i} className="h-16 rounded-xl" />)}</div>
      ) : users.length === 0 ? (
        <div className="text-center py-14 text-muted-foreground">
          <Users className="h-10 w-10 mx-auto mb-3 opacity-25" />
          <p>No users found</p>
        </div>
      ) : (
        <Card>
          <CardContent className="p-0 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/30">
                  <th className="text-left text-xs font-semibold text-muted-foreground px-4 py-3">User</th>
                  <th className="text-left text-xs font-semibold text-muted-foreground px-4 py-3 hidden sm:table-cell">Skin type</th>
                  <th className="text-left text-xs font-semibold text-muted-foreground px-4 py-3">Role</th>
                  <th className="text-right text-xs font-semibold text-muted-foreground px-4 py-3 hidden md:table-cell">Orders</th>
                  <th className="text-right text-xs font-semibold text-muted-foreground px-4 py-3">Spent</th>
                  <th className="text-xs font-semibold text-muted-foreground px-4 py-3 hidden lg:table-cell">Joined</th>
                  <th className="px-4 py-3"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/40">
                {users.map(u => (
                  <tr key={u.id} className="hover:bg-muted/20 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-xs font-bold text-primary shrink-0">
                          {u.fullName?.split(" ").map((n: string) => n[0]).join("").slice(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-medium text-foreground text-sm">{u.fullName}</p>
                          <p className="text-xs text-muted-foreground">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 hidden sm:table-cell">
                      <span className="text-xs capitalize text-muted-foreground">{u.skinType ?? "—"}</span>
                    </td>
                    <td className="px-4 py-3">
                      <Badge className={`text-[10px] capitalize ${u.role === "admin" ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground border-border"} border`}>
                        {u.role}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-right text-muted-foreground hidden md:table-cell">{u.orderCount}</td>
                    <td className="px-4 py-3 text-right font-medium text-foreground">{formatPrice(u.totalSpent)}</td>
                    <td className="px-4 py-3 hidden lg:table-cell text-xs text-muted-foreground whitespace-nowrap">
                      {format(new Date(u.createdAt), "d MMM yyyy")}
                    </td>
                    <td className="px-4 py-3">
                      <Button variant="ghost" size="sm" className="h-7 w-7 p-0" onClick={() => setSelectedUser(u)}>
                        <Eye className="h-3.5 w-3.5" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      )}

      {/* User detail modal */}
      <Dialog open={!!selectedUser} onOpenChange={() => setSelectedUser(null)}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>User Details</DialogTitle>
          </DialogHeader>
          {selectedUser && (
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center text-lg font-bold text-primary">
                  {selectedUser.fullName?.split(" ").map((n: string) => n[0]).join("").slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <p className="font-bold text-foreground">{selectedUser.fullName}</p>
                  <p className="text-sm text-muted-foreground">{selectedUser.email}</p>
                  <Badge className={`text-[10px] capitalize mt-1 ${selectedUser.role === "admin" ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground border-border"} border`}>
                    {selectedUser.role}
                  </Badge>
                </div>
              </div>
              <Separator />
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="bg-muted/30 rounded-xl p-3 text-center">
                  <p className="text-2xl font-bold text-foreground">{selectedUser.orderCount}</p>
                  <p className="text-xs text-muted-foreground">Orders</p>
                </div>
                <div className="bg-muted/30 rounded-xl p-3 text-center">
                  <p className="text-2xl font-bold text-foreground">{formatPrice(selectedUser.totalSpent)}</p>
                  <p className="text-xs text-muted-foreground">Total spent</p>
                </div>
              </div>
              <div className="text-xs text-muted-foreground space-y-1">
                <p>Skin type: <span className="text-foreground capitalize">{selectedUser.skinType ?? "Not set"}</span></p>
                <p>Joined: <span className="text-foreground">{format(new Date(selectedUser.createdAt), "d MMMM yyyy")}</span></p>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

/* ─────────────────────────────────────────
   SKIN TESTS SECTION
───────────────────────────────────────── */
function SkinTestsSection() {
  const { data: rawData, isLoading } = useGetAdminSkinTests({ query: { queryKey: getGetAdminSkinTestsQueryKey() } });
  const [search, setSearch] = useState("");
  const tests: any[] = useMemo(() => {
    const raw = (rawData as any)?.data ?? [];
    if (!search.trim()) return raw;
    const q = search.toLowerCase();
    return raw.filter((t: any) => t.user?.name?.toLowerCase().includes(q) || t.user?.email?.toLowerCase().includes(q));
  }, [rawData, search]);

  const skinTypeCounts = useMemo(() => {
    const all = (rawData as any)?.data ?? [];
    const counts: Record<string, number> = {};
    all.forEach((t: any) => { if (t.skinType) counts[t.skinType] = (counts[t.skinType] ?? 0) + 1; });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [rawData]);

  const PIE_COLORS = ["hsl(152 28% 38%)", "hsl(190 50% 45%)", "hsl(45 90% 55%)", "hsl(340 70% 55%)", "hsl(260 60% 60%)"];

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-bold text-foreground">Skin Tests</h2>
        <p className="text-sm text-muted-foreground mt-1">{tests.length} result{tests.length !== 1 ? "s" : ""}</p>
      </div>

      {skinTypeCounts.length > 0 && (
        <div className="grid sm:grid-cols-2 gap-5">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold">Skin Type Distribution</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={160}>
                <PieChart>
                  <Pie data={skinTypeCounts} cx="50%" cy="50%" outerRadius={60} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine={false}>
                    {skinTypeCounts.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold">Tests by Skin Type</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={160}>
                <BarChart data={skinTypeCounts} layout="vertical">
                  <XAxis type="number" tick={{ fontSize: 10 }} />
                  <YAxis type="category" dataKey="name" tick={{ fontSize: 11 }} width={60} />
                  <Tooltip contentStyle={{ fontSize: 12 }} />
                  <Bar dataKey="value" fill="hsl(152 28% 38%)" radius={[0, 4, 4, 0]} name="Tests" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>
      )}

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input placeholder="Search by user name or email..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9 h-9" />
      </div>

      {isLoading ? (
        <div className="space-y-2">{[...Array(5)].map((_, i) => <Skeleton key={i} className="h-14 rounded-xl" />)}</div>
      ) : tests.length === 0 ? (
        <div className="text-center py-14 text-muted-foreground">
          <FlaskConical className="h-10 w-10 mx-auto mb-3 opacity-25" />
          <p>No skin tests found</p>
        </div>
      ) : (
        <Card>
          <CardContent className="p-0 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/30">
                  <th className="text-left text-xs font-semibold text-muted-foreground px-4 py-3">User</th>
                  <th className="text-left text-xs font-semibold text-muted-foreground px-4 py-3">Skin type</th>
                  <th className="text-left text-xs font-semibold text-muted-foreground px-4 py-3 hidden md:table-cell">Concerns</th>
                  <th className="text-right text-xs font-semibold text-muted-foreground px-4 py-3">Score</th>
                  <th className="text-xs font-semibold text-muted-foreground px-4 py-3 hidden sm:table-cell">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/40">
                {tests.map((t: any) => (
                  <tr key={t.id} className="hover:bg-muted/20 transition-colors">
                    <td className="px-4 py-3">
                      <p className="font-medium text-foreground">{t.user?.name ?? t.user?.fullName}</p>
                      <p className="text-xs text-muted-foreground">{t.user?.email}</p>
                    </td>
                    <td className="px-4 py-3">
                      <span className="capitalize text-sm text-muted-foreground">{t.skinType}</span>
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell">
                      <div className="flex gap-1 flex-wrap">
                        {(t.concerns ?? []).slice(0, 3).map((c: string) => (
                          <span key={c} className="text-[10px] bg-rose-50 border border-rose-200 text-rose-700 rounded-full px-1.5 py-0.5 capitalize">{c}</span>
                        ))}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <span className={`font-bold text-sm ${t.score >= 70 ? "text-green-600" : t.score >= 50 ? "text-amber-600" : "text-red-600"}`}>
                        {t.score}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground whitespace-nowrap hidden sm:table-cell">
                      {format(new Date(t.createdAt), "d MMM yyyy")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

/* ─────────────────────────────────────────
   ANALYTICS SECTION
───────────────────────────────────────── */
function AnalyticsSection({ stats, orders, users }: { stats: any; orders: any[]; users: any[] }) {
  const ordersByStatus = useMemo(() => {
    const counts: Record<string, number> = { pending: 0, confirmed: 0, shipped: 0, delivered: 0, cancelled: 0 };
    orders.forEach(o => { if (counts[o.status] != null) counts[o.status]++; });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [orders]);

  const revenueByDay = useMemo(() => {
    const buckets: Record<string, number> = {};
    const today = new Date();
    for (let i = 13; i >= 0; i--) {
      const d = format(subDays(today, i), "MMM d");
      buckets[d] = 0;
    }
    orders.forEach(o => {
      const d = format(new Date(o.createdAt), "MMM d");
      if (buckets[d] != null) buckets[d] += o.totalAmount;
    });
    return Object.entries(buckets).map(([date, revenue]) => ({ date, revenue: Math.round(revenue) }));
  }, [orders]);

  const topCustomers = useMemo(() =>
    [...users].sort((a, b) => b.totalSpent - a.totalSpent).slice(0, 5),
  [users]);

  const PIE_COLORS = [
    "hsl(45 90% 55%)",
    "hsl(200 60% 50%)",
    "hsl(260 50% 60%)",
    "hsl(152 28% 38%)",
    "hsl(0 65% 55%)",
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-foreground">Analytics</h2>
        <p className="text-sm text-muted-foreground mt-1">Detailed platform insights</p>
      </div>

      {/* KPI row */}
      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: "Avg. Order Value", value: stats.totalOrders > 0 ? formatPrice(stats.totalRevenue / stats.totalOrders) : "₹0" },
            { label: "Delivery Rate", value: stats.totalOrders > 0 ? `${Math.round((orders.filter(o => o.status === "delivered").length / stats.totalOrders) * 100)}%` : "—" },
            { label: "Cancellation Rate", value: stats.totalOrders > 0 ? `${Math.round((orders.filter(o => o.status === "cancelled").length / stats.totalOrders) * 100)}%` : "—" },
            { label: "Revenue / User", value: stats.totalUsers > 0 ? formatPrice(stats.totalRevenue / stats.totalUsers) : "₹0" },
          ].map(({ label, value }) => (
            <Card key={label}>
              <CardContent className="p-4 text-center">
                <p className="text-xs text-muted-foreground mb-1">{label}</p>
                <p className="text-xl font-bold text-foreground">{value}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* 14-day revenue line chart */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-semibold">Revenue Trend — Last 14 Days</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={210}>
            <LineChart data={revenueByDay}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(150 12% 92%)" />
              <XAxis dataKey="date" tick={{ fontSize: 10 }} stroke="hsl(150 8% 65%)" interval={1} />
              <YAxis tick={{ fontSize: 10 }} tickFormatter={v => `₹${(v / 1000).toFixed(0)}k`} stroke="hsl(150 8% 65%)" />
              <Tooltip formatter={(v: any) => formatPrice(v)} contentStyle={{ fontSize: 12, borderRadius: 8 }} />
              <Line type="monotone" dataKey="revenue" stroke="hsl(152 28% 38%)" strokeWidth={2.5} dot={{ r: 3 }} name="Revenue" />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <div className="grid sm:grid-cols-2 gap-5">
        {/* Orders by status pie */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold">Orders by Status</CardTitle>
          </CardHeader>
          <CardContent>
            {ordersByStatus.every(d => d.value === 0) ? (
              <div className="h-40 flex items-center justify-center text-sm text-muted-foreground">No order data</div>
            ) : (
              <ResponsiveContainer width="100%" height={180}>
                <PieChart>
                  <Pie data={ordersByStatus.filter(d => d.value > 0)} cx="50%" cy="50%" outerRadius={65} dataKey="value" label={({ name, value }) => `${name} (${value})`} labelLine={false}>
                    {ordersByStatus.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        {/* Top customers */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold">Top Customers</CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            {topCustomers.length === 0 ? (
              <div className="h-40 flex items-center justify-center text-sm text-muted-foreground">No data yet</div>
            ) : (
              <div className="space-y-3">
                {topCustomers.map((u, i) => (
                  <div key={u.id} className="flex items-center gap-3">
                    <span className="text-xs font-bold text-muted-foreground w-4">{i + 1}</span>
                    <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center text-xs font-bold text-primary shrink-0">
                      {u.fullName?.split(" ").map((n: string) => n[0]).join("").slice(0, 2).toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">{u.fullName}</p>
                      <p className="text-xs text-muted-foreground">{u.orderCount} orders</p>
                    </div>
                    <span className="text-sm font-bold text-foreground shrink-0">{formatPrice(u.totalSpent)}</span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────
   MAIN ADMIN
───────────────────────────────────────── */
export default function Admin() {
  const [activeSection, setActiveSection] = useState<AdminSection>("overview");
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const { data: statsRaw, isLoading: statsLoading } = useGetAdminStats({ query: { queryKey: getGetAdminStatsQueryKey() } });
  const stats = (statsRaw as any)?.data ?? statsRaw;

  const { data: ordersRaw } = useGetAdminOrders({}, { query: { queryKey: getGetAdminOrdersQueryKey({}) } });
  const orders: any[] = (ordersRaw as any)?.data ?? [];

  const { data: usersRaw } = useGetAdminUsers({ query: { queryKey: getGetAdminUsersQueryKey() } });
  const users: any[] = (usersRaw as any)?.data ?? [];

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b border-border">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
            <LayoutDashboard className="h-4 w-4 text-primary" />
          </div>
          <div>
            <p className="text-sm font-bold text-foreground">Admin</p>
            <p className="text-[10px] text-muted-foreground">DermaCure</p>
          </div>
        </div>
      </div>
      <nav className="flex-1 p-3 space-y-1">
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
          const badge = id === "orders" && stats?.pendingOrders > 0 ? stats.pendingOrders : null;
          return (
            <button
              key={id}
              onClick={() => { setActiveSection(id); setMobileSidebarOpen(false); }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                activeSection === id
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted/60"
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span className="flex-1 text-left">{label}</span>
              {badge && (
                <span className={`text-[10px] font-bold min-w-[18px] h-[18px] rounded-full flex items-center justify-center px-1 ${
                  activeSection === id ? "bg-primary-foreground/20 text-primary-foreground" : "bg-amber-100 text-amber-700"
                }`}>{badge}</span>
              )}
              {activeSection === id && <ChevronRight className="h-3.5 w-3.5 shrink-0" />}
            </button>
          );
        })}
      </nav>
    </div>
  );

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Mobile sidebar overlay */}
      {mobileSidebarOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-black/30" onClick={() => setMobileSidebarOpen(false)} />
          <div className="absolute left-0 top-0 bottom-0 w-60 bg-background border-r border-border z-50 overflow-y-auto">
            <div className="flex items-center justify-between p-4 border-b">
              <span className="font-semibold text-sm">Admin Menu</span>
              <button onClick={() => setMobileSidebarOpen(false)}><X className="h-4 w-4 text-muted-foreground" /></button>
            </div>
            <SidebarContent />
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex gap-6">
          {/* Desktop sidebar */}
          <aside className="hidden lg:block w-52 shrink-0">
            <div className="sticky top-[4.5rem] rounded-2xl border border-border bg-card overflow-hidden shadow-sm">
              <SidebarContent />
            </div>
          </aside>

          {/* Main content */}
          <main className="flex-1 min-w-0">
            {/* Mobile header */}
            <div className="flex items-center gap-3 mb-5 lg:hidden">
              <button
                onClick={() => setMobileSidebarOpen(true)}
                className="flex items-center gap-2 text-sm font-medium text-foreground"
              >
                <Menu className="h-5 w-5" />
                {NAV_ITEMS.find(n => n.id === activeSection)?.label}
              </button>
            </div>

            <div className="bg-card rounded-2xl border border-border p-5 sm:p-7 min-h-[60vh]">
              {activeSection === "overview"  && <Overview stats={stats} isLoading={statsLoading} orders={orders} />}
              {activeSection === "orders"    && <OrdersSection />}
              {activeSection === "products"  && <ProductsSection />}
              {activeSection === "users"     && <UsersSection />}
              {activeSection === "skintests" && <SkinTestsSection />}
              {activeSection === "analytics" && <AnalyticsSection stats={stats} orders={orders} users={users} />}
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
