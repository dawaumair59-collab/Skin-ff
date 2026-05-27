import { useListOrders, getListOrdersQueryKey } from "@workspace/api-client-react";
import { Navbar } from "@/components/Navbar";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "wouter";
import { Package, MapPin, CheckCircle2, Clock, Truck, XCircle } from "lucide-react";
import { format } from "date-fns";

function formatPrice(price: number) {
  return `₹${price.toLocaleString("en-IN")}`;
}

const STATUS_CONFIG: Record<string, { icon: React.ElementType; color: string; label: string }> = {
  pending: { icon: Clock, color: "text-amber-500", label: "Pending" },
  confirmed: { icon: CheckCircle2, color: "text-green-600", label: "Confirmed" },
  shipped: { icon: Truck, color: "text-blue-500", label: "Shipped" },
  delivered: { icon: CheckCircle2, color: "text-primary", label: "Delivered" },
  cancelled: { icon: XCircle, color: "text-destructive", label: "Cancelled" },
};

function statusVariant(status: string): "default" | "secondary" | "outline" | "destructive" {
  if (status === "delivered") return "default";
  if (status === "confirmed" || status === "shipped") return "secondary";
  if (status === "cancelled") return "destructive";
  return "outline";
}

export default function Orders() {
  const { data: orders, isLoading } = useListOrders({ query: { queryKey: getListOrdersQueryKey() } });

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold text-foreground">My orders</h1>
            <p className="text-sm text-muted-foreground mt-1">Your DermaCare purchase history</p>
          </div>
          <Link to="/shop">
            <Button size="sm" variant="outline" className="gap-2 self-start">Browse shop</Button>
          </Link>
        </div>

        {isLoading ? (
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-40 rounded-xl" />)}
          </div>
        ) : (orders ?? []).length === 0 ? (
          <div className="text-center py-24 border-2 border-dashed border-border rounded-2xl">
            <Package className="h-12 w-12 text-muted-foreground/30 mx-auto mb-4" />
            <h3 className="font-medium text-foreground mb-1">No orders yet</h3>
            <p className="text-sm text-muted-foreground mb-6">Your orders will appear here once you place them.</p>
            <Link to="/shop">
              <Button data-testid="button-shop-now">Shop skincare</Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {(orders ?? []).map(order => {
              const statusConf = STATUS_CONFIG[order.status] ?? STATUS_CONFIG.pending;
              const StatusIcon = statusConf.icon;
              const address = order.address as Record<string, string>;
              return (
                <Card key={order.id} data-testid={`card-order-${order.id}`}>
                  <CardContent className="p-5 space-y-4">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="font-semibold text-foreground">Order #{order.id}</p>
                          <Badge variant={statusVariant(order.status)} className="text-xs">
                            <StatusIcon className={`h-3 w-3 mr-1 ${statusConf.color}`} />
                            {statusConf.label}
                          </Badge>
                        </div>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          Placed {format(new Date(order.createdAt), "d MMM yyyy, h:mm a")}
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="font-bold text-lg text-foreground">{formatPrice(order.totalAmount)}</p>
                        <p className="text-xs text-muted-foreground capitalize">{order.paymentStatus}</p>
                      </div>
                    </div>

                    {/* Items */}
                    <div className="space-y-1.5 bg-muted/30 rounded-lg p-3">
                      {order.items.map(item => (
                        <div key={item.id} className="flex justify-between text-sm">
                          <span className="text-foreground">{item.name} <span className="text-muted-foreground">× {item.quantity}</span></span>
                          <span className="font-medium text-foreground">{formatPrice(item.price * item.quantity)}</span>
                        </div>
                      ))}
                    </div>

                    {/* Address */}
                    {address && (
                      <div className="flex items-start gap-2 text-xs text-muted-foreground">
                        <MapPin className="h-3.5 w-3.5 mt-0.5 flex-shrink-0 text-primary" />
                        <span>
                          {address.fullName}, {address.line1}{address.line2 ? `, ${address.line2}` : ""}, {address.city}, {address.state} — {address.pincode}
                        </span>
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
