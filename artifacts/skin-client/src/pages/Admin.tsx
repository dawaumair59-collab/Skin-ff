import { useState } from "react";
import {
  useGetAdminStats, useGetAdminOrders, useGetAdminUsers,
  useGetAdminSkinTests, useUpdateAdminOrderStatus,
  getGetAdminStatsQueryKey, getGetAdminOrdersQueryKey,
  getGetAdminUsersQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Navbar } from "@/components/Navbar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import {
  ShoppingBag, Users, IndianRupee, Clock, TrendingUp,
  Package, ChevronRight, AlertCircle,
} from "lucide-react";

function formatPrice(n: number) {
  return `₹${n.toLocaleString("en-IN")}`;
}

const STATUS_COLORS: Record<string, string> = {
  pending: "bg-amber-100 text-amber-700 border-amber-200",
  confirmed: "bg-blue-100 text-blue-700 border-blue-200",
  shipped: "bg-indigo-100 text-indigo-700 border-indigo-200",
  delivered: "bg-green-100 text-green-700 border-green-200",
  cancelled: "bg-red-100 text-red-700 border-red-200",
};

function StatCard({ icon: Icon, label, value, sub, color }: {
  icon: React.ElementType; label: string; value: string | number; sub?: string; color?: string;
}) {
  return (
    <Card>
      <CardContent className="p-5 flex items-start gap-4">
        <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${color ?? "bg-primary/10"}`}>
          <Icon className="h-5 w-5 text-primary" />
        </div>
        <div>
          <p className="text-xs text-muted-foreground font-medium">{label}</p>
          <p className="text-2xl font-bold text-foreground mt-0.5">{value}</p>
          {sub && <p className="text-xs text-muted-foreground mt-0.5">{sub}</p>}
        </div>
      </CardContent>
    </Card>
  );
}

function OrdersTab() {
  const qc = useQueryClient();
  const { toast } = useToast();
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const { data, isLoading } = useGetAdminOrders(
    statusFilter !== "all" ? { status: statusFilter } : {},
    { query: { queryKey: getGetAdminOrdersQueryKey(statusFilter !== "all" ? { status: statusFilter } : {}) } }
  );
  const updateStatus = useUpdateAdminOrderStatus();

  const orders = (data as any)?.data ?? [];

  const handleStatusChange = (orderId: number, status: string) => {
    updateStatus.mutate(
      { id: orderId, data: { status: status as any } },
      {
        onSuccess: () => {
          qc.invalidateQueries({ queryKey: getGetAdminOrdersQueryKey({}) });
          qc.invalidateQueries({ queryKey: getGetAdminStatsQueryKey() });
          toast({ title: "Order status updated" });
        },
      }
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder="Filter status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All orders</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="confirmed">Confirmed</SelectItem>
            <SelectItem value="shipped">Shipped</SelectItem>
            <SelectItem value="delivered">Delivered</SelectItem>
            <SelectItem value="cancelled">Cancelled</SelectItem>
          </SelectContent>
        </Select>
        <span className="text-sm text-muted-foreground">{orders.length} orders</span>
      </div>

      {isLoading ? (
        <div className="space-y-3">{[...Array(4)].map((_, i) => <Skeleton key={i} className="h-28 rounded-xl" />)}</div>
      ) : orders.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">No orders found.</div>
      ) : (
        <div className="space-y-3">
          {orders.map((order: any) => (
            <Card key={order.id}>
              <CardContent className="p-4 space-y-3">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-semibold text-foreground">#{order.id}</span>
                      <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${STATUS_COLORS[order.status] ?? "bg-muted text-muted-foreground"}`}>
                        {order.status}
                      </span>
                      <span className="text-xs text-muted-foreground">{order.paymentStatus}</span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {order.user?.name} · {order.user?.email}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {format(new Date(order.createdAt), "d MMM yyyy, h:mm a")}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-bold text-foreground">{formatPrice(order.totalAmount)}</p>
                    <p className="text-xs text-muted-foreground">{order.items?.length} item(s)</p>
                  </div>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <div className="text-xs text-muted-foreground bg-muted/40 rounded px-2 py-1 truncate">
                    {order.items?.map((i: any) => `${i.name} ×${i.quantity}`).join(", ")}
                  </div>
                  <Select
                    value={order.status}
                    onValueChange={(v) => handleStatusChange(order.id, v)}
                  >
                    <SelectTrigger className="w-32 h-7 text-xs flex-shrink-0" data-testid={`select-order-status-${order.id}`}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {["pending","confirmed","shipped","delivered","cancelled"].map(s => (
                        <SelectItem key={s} value={s} className="text-xs">{s}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

function UsersTab() {
  const { data, isLoading } = useGetAdminUsers({ query: { queryKey: getGetAdminUsersQueryKey() } });
  const users = (data as any)?.data ?? [];

  return (
    <div className="space-y-3">
      {isLoading ? (
        <div className="space-y-3">{[...Array(4)].map((_, i) => <Skeleton key={i} className="h-16 rounded-xl" />)}</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left">
                <th className="pb-2 pr-4 text-xs font-medium text-muted-foreground">User</th>
                <th className="pb-2 pr-4 text-xs font-medium text-muted-foreground">Skin type</th>
                <th className="pb-2 pr-4 text-xs font-medium text-muted-foreground">Role</th>
                <th className="pb-2 pr-4 text-xs font-medium text-muted-foreground text-right">Orders</th>
                <th className="pb-2 text-xs font-medium text-muted-foreground text-right">Spent</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/50">
              {users.map((u: any) => (
                <tr key={u.id} className="hover:bg-muted/20 transition-colors">
                  <td className="py-3 pr-4">
                    <p className="font-medium text-foreground">{u.fullName}</p>
                    <p className="text-xs text-muted-foreground">{u.email}</p>
                  </td>
                  <td className="py-3 pr-4">
                    <span className="text-xs capitalize text-muted-foreground">{u.skinType ?? "—"}</span>
                  </td>
                  <td className="py-3 pr-4">
                    <Badge variant={u.role === "admin" ? "default" : "secondary"} className="text-xs capitalize">
                      {u.role}
                    </Badge>
                  </td>
                  <td className="py-3 pr-4 text-right text-muted-foreground">{u.orderCount}</td>
                  <td className="py-3 text-right font-medium">{formatPrice(u.totalSpent)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function SkinTestsTab() {
  const { data: rawData, isLoading } = useGetAdminSkinTests();
  const tests = (rawData as any)?.data ?? [];

  return (
    <div className="space-y-3">
      {isLoading ? (
        <div className="space-y-3">{[...Array(4)].map((_, i) => <Skeleton key={i} className="h-16 rounded-xl" />)}</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left">
                <th className="pb-2 pr-4 text-xs font-medium text-muted-foreground">User</th>
                <th className="pb-2 pr-4 text-xs font-medium text-muted-foreground">Skin type</th>
                <th className="pb-2 pr-4 text-xs font-medium text-muted-foreground">Concerns</th>
                <th className="pb-2 pr-4 text-xs font-medium text-muted-foreground text-right">Score</th>
                <th className="pb-2 text-xs font-medium text-muted-foreground">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/50">
              {tests.map((t: any) => (
                <tr key={t.id} className="hover:bg-muted/20 transition-colors">
                  <td className="py-3 pr-4">
                    <p className="font-medium text-foreground">{t.user?.name}</p>
                    <p className="text-xs text-muted-foreground">{t.user?.email}</p>
                  </td>
                  <td className="py-3 pr-4 capitalize text-muted-foreground">{t.skinType}</td>
                  <td className="py-3 pr-4">
                    <div className="flex gap-1 flex-wrap">
                      {(t.concerns ?? []).map((c: string) => (
                        <span key={c} className="text-xs bg-muted/60 border border-border/60 rounded-full px-1.5 py-0.5 capitalize">{c}</span>
                      ))}
                    </div>
                  </td>
                  <td className="py-3 pr-4 text-right">
                    <span className="font-bold text-primary">{t.score}</span>
                  </td>
                  <td className="py-3 text-xs text-muted-foreground whitespace-nowrap">
                    {format(new Date(t.createdAt), "d MMM yyyy")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default function Admin() {
  const { data: statsRaw, isLoading: statsLoading } = useGetAdminStats({
    query: { queryKey: getGetAdminStatsQueryKey() }
  });
  const stats = (statsRaw as any)?.data;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">Admin dashboard</h1>
          <p className="text-sm text-muted-foreground mt-1">Platform overview and management</p>
        </div>

        {/* Stats */}
        {statsLoading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {[...Array(6)].map((_, i) => <Skeleton key={i} className="h-24 rounded-xl" />)}
          </div>
        ) : stats ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            <StatCard icon={ShoppingBag} label="Total orders" value={stats.totalOrders} />
            <StatCard icon={IndianRupee} label="Total revenue" value={formatPrice(stats.totalRevenue)} />
            <StatCard icon={Users} label="Total users" value={stats.totalUsers} />
            <StatCard icon={Clock} label="Pending orders" value={stats.pendingOrders} color="bg-amber-100" />
            <StatCard icon={TrendingUp} label="Today's orders" value={stats.todayOrders} />
            <StatCard icon={IndianRupee} label="Today's revenue" value={formatPrice(stats.todayRevenue)} />
          </div>
        ) : (
          <div className="flex items-center gap-2 p-4 bg-amber-50 border border-amber-200 rounded-xl text-amber-700 text-sm">
            <AlertCircle className="h-4 w-4 flex-shrink-0" />
            Admin access required. Make sure your account has the admin role.
          </div>
        )}

        {/* Tabs */}
        <Tabs defaultValue="orders">
          <TabsList>
            <TabsTrigger value="orders" className="gap-2">
              <Package className="h-3.5 w-3.5" /> Orders
            </TabsTrigger>
            <TabsTrigger value="users" className="gap-2">
              <Users className="h-3.5 w-3.5" /> Users
            </TabsTrigger>
            <TabsTrigger value="skintests" className="gap-2">
              <TrendingUp className="h-3.5 w-3.5" /> Skin tests
            </TabsTrigger>
          </TabsList>

          <TabsContent value="orders" className="mt-6">
            <OrdersTab />
          </TabsContent>
          <TabsContent value="users" className="mt-6">
            <UsersTab />
          </TabsContent>
          <TabsContent value="skintests" className="mt-6">
            <SkinTestsTab />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
