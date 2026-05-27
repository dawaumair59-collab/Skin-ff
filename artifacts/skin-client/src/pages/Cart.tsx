import { useGetCart, useUpdateCartItem, useRemoveCartItem, useClearCart, usePlaceOrder, getGetCartQueryKey } from "@workspace/api-client-react";
import { Navbar } from "@/components/Navbar";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { getListOrdersQueryKey } from "@workspace/api-client-react";
import { ShoppingCart, Trash2, Plus, Minus, Package, ArrowRight, CheckCircle2 } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";

function formatPrice(price: number) {
  return `₹${price.toLocaleString("en-IN")}`;
}

const addressSchema = z.object({
  fullName: z.string().min(2, "Full name required"),
  line1: z.string().min(3, "Address required"),
  line2: z.string().optional(),
  city: z.string().min(2, "City required"),
  state: z.string().min(2, "State required"),
  pincode: z.string().regex(/^\d{6}$/, "Enter valid 6-digit pincode"),
  phone: z.string().regex(/^\+?[6-9]\d{9}$/, "Enter valid 10-digit phone"),
});

type AddressValues = z.infer<typeof addressSchema>;

export default function Cart() {
  const qc = useQueryClient();
  const [, setLocation] = useLocation();
  const [showCheckout, setShowCheckout] = useState(false);
  const [orderPlaced, setOrderPlaced] = useState(false);

  const { data: cart, isLoading } = useGetCart({ query: { queryKey: getGetCartQueryKey() } });
  const updateItem = useUpdateCartItem();
  const removeItem = useRemoveCartItem();
  const clearCart = useClearCart();
  const placeOrder = usePlaceOrder();

  const form = useForm<AddressValues>({
    resolver: zodResolver(addressSchema),
    defaultValues: { fullName: "", line1: "", line2: "", city: "", state: "", pincode: "", phone: "" },
  });

  const invalidate = () => qc.invalidateQueries({ queryKey: getGetCartQueryKey() });

  const handleQuantity = (itemId: number, qty: number) => {
    if (qty < 1) return;
    updateItem.mutate({ id: itemId, data: { quantity: qty } }, { onSuccess: invalidate });
  };

  const handleRemove = (itemId: number) => {
    removeItem.mutate({ id: itemId }, { onSuccess: invalidate });
  };

  const onSubmitOrder = (values: AddressValues) => {
    placeOrder.mutate(
      { data: { address: values } },
      {
        onSuccess: () => {
          qc.invalidateQueries({ queryKey: getListOrdersQueryKey() });
          setOrderPlaced(true);
          setShowCheckout(false);
        },
      }
    );
  };

  if (orderPlaced) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <main className="max-w-lg mx-auto px-4 py-24 text-center space-y-6">
          <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
            <CheckCircle2 className="h-8 w-8 text-primary" />
          </div>
          <div>
            <h2 className="font-serif text-3xl font-normal text-foreground mb-2">Order confirmed!</h2>
            <p className="text-muted-foreground">Your skincare products are on their way. You'll receive a confirmation shortly.</p>
          </div>
          <div className="flex flex-col gap-3">
            <Button onClick={() => setLocation("/orders")} data-testid="button-view-orders">View my orders</Button>
            <Button variant="outline" onClick={() => { setOrderPlaced(false); setLocation("/shop"); }}>Continue shopping</Button>
          </div>
        </main>
      </div>
    );
  }

  const items = cart?.items ?? [];
  const total = cart?.total ?? 0;
  const isEmpty = items.length === 0;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-semibold text-foreground">Shopping cart</h1>
            <p className="text-sm text-muted-foreground mt-1">{items.length} item{items.length !== 1 ? "s" : ""}</p>
          </div>
          {!isEmpty && (
            <Button variant="ghost" size="sm" className="text-muted-foreground gap-2"
              onClick={() => clearCart.mutate(undefined, { onSuccess: invalidate })}>
              <Trash2 className="h-3.5 w-3.5" /> Clear cart
            </Button>
          )}
        </div>

        {isLoading ? (
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-28 rounded-xl" />)}
          </div>
        ) : isEmpty ? (
          <div className="text-center py-24 border-2 border-dashed border-border rounded-2xl">
            <ShoppingCart className="h-12 w-12 text-muted-foreground/30 mx-auto mb-4" />
            <h3 className="font-medium text-foreground mb-1">Your cart is empty</h3>
            <p className="text-sm text-muted-foreground mb-6">Discover clinically validated skincare products for your skin type.</p>
            <Button onClick={() => setLocation("/shop")} data-testid="button-browse-products">Browse products</Button>
          </div>
        ) : (
          <div className="grid lg:grid-cols-3 gap-8">
            {/* Items */}
            <div className="lg:col-span-2 space-y-3">
              {items.map(item => (
                <Card key={item.id} data-testid={`cart-item-${item.id}`}>
                  <CardContent className="p-4 flex items-start gap-4">
                    <div className="w-20 h-20 bg-muted rounded-lg overflow-hidden flex-shrink-0">
                      <img
                        src={item.imageUrl}
                        alt={item.name}
                        className="w-full h-full object-cover"
                        onError={e => { (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1556228578-8c89e6adf883?w=200&q=80"; }}
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          {item.type === "kit" && (
                            <span className="inline-flex items-center gap-1 text-xs text-primary font-medium mb-0.5">
                              <Package className="h-3 w-3" /> Kit
                            </span>
                          )}
                          <p className="font-medium text-sm text-foreground leading-snug">{item.name}</p>
                          {item.brand && <p className="text-xs text-muted-foreground">{item.brand}</p>}
                        </div>
                        <Button variant="ghost" size="icon" className="h-7 w-7 flex-shrink-0 text-muted-foreground hover:text-destructive"
                          onClick={() => handleRemove(item.id)}>
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                      <div className="flex items-center justify-between mt-3">
                        <div className="flex items-center gap-2 border border-border rounded-lg">
                          <button className="px-2 py-1 hover:bg-muted transition-colors rounded-l-lg"
                            onClick={() => handleQuantity(item.id, item.quantity - 1)}>
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="text-sm font-medium w-6 text-center">{item.quantity}</span>
                          <button className="px-2 py-1 hover:bg-muted transition-colors rounded-r-lg"
                            onClick={() => handleQuantity(item.id, item.quantity + 1)}>
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                        <span className="font-semibold text-foreground">{formatPrice(item.price * item.quantity)}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Summary */}
            <div className="space-y-4">
              <Card>
                <CardContent className="p-5 space-y-4">
                  <h2 className="font-semibold text-foreground">Order summary</h2>
                  <div className="space-y-2 text-sm">
                    {items.map(item => (
                      <div key={item.id} className="flex justify-between text-muted-foreground">
                        <span className="truncate mr-2">{item.name} × {item.quantity}</span>
                        <span className="flex-shrink-0">{formatPrice(item.price * item.quantity)}</span>
                      </div>
                    ))}
                  </div>
                  <Separator />
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Subtotal</span>
                    <span className="font-medium">{formatPrice(total)}</span>
                  </div>
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>Delivery</span>
                    <span className="text-green-600 font-medium">{total >= 499 ? "Free" : "₹49"}</span>
                  </div>
                  <Separator />
                  <div className="flex items-center justify-between font-bold">
                    <span>Total</span>
                    <span className="text-lg">{formatPrice(total >= 499 ? total : total + 49)}</span>
                  </div>
                  <Button className="w-full gap-2" onClick={() => setShowCheckout(true)} data-testid="button-checkout">
                    Checkout <ArrowRight className="h-4 w-4" />
                  </Button>
                  {total < 499 && (
                    <p className="text-xs text-center text-muted-foreground">
                      Add {formatPrice(499 - total)} more for free delivery
                    </p>
                  )}
                </CardContent>
              </Card>
              <div className="text-xs text-muted-foreground text-center space-y-1">
                <p>Free delivery on orders above ₹499</p>
                <p>3–5 business day delivery across India</p>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Checkout Dialog */}
      <Dialog open={showCheckout} onOpenChange={setShowCheckout}>
        <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Delivery address</DialogTitle>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmitOrder)} className="space-y-4">
              <FormField control={form.control} name="fullName" render={({ field }) => (
                <FormItem>
                  <FormLabel>Full name</FormLabel>
                  <FormControl><Input placeholder="As on ID" data-testid="input-address-name" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="line1" render={({ field }) => (
                <FormItem>
                  <FormLabel>Address line 1</FormLabel>
                  <FormControl><Input placeholder="Flat / House No., Building, Street" data-testid="input-address-line1" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="line2" render={({ field }) => (
                <FormItem>
                  <FormLabel>Address line 2 (optional)</FormLabel>
                  <FormControl><Input placeholder="Area, Colony, Landmark" {...field} /></FormControl>
                </FormItem>
              )} />
              <div className="grid grid-cols-2 gap-3">
                <FormField control={form.control} name="city" render={({ field }) => (
                  <FormItem>
                    <FormLabel>City</FormLabel>
                    <FormControl><Input placeholder="Mumbai" data-testid="input-address-city" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="state" render={({ field }) => (
                  <FormItem>
                    <FormLabel>State</FormLabel>
                    <FormControl><Input placeholder="Maharashtra" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <FormField control={form.control} name="pincode" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Pincode</FormLabel>
                    <FormControl><Input placeholder="400001" maxLength={6} data-testid="input-pincode" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="phone" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Phone</FormLabel>
                    <FormControl><Input placeholder="9876543210" data-testid="input-phone" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
              </div>
              <div className="bg-muted/40 rounded-lg p-3 text-xs text-muted-foreground space-y-1">
                <p className="font-medium text-foreground">Order total: {formatPrice(total >= 499 ? total : total + 49)}</p>
                <p>Cash on delivery · UPI · Net banking available at confirmation</p>
              </div>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setShowCheckout(false)}>Cancel</Button>
                <Button type="submit" disabled={placeOrder.isPending} data-testid="button-place-order">
                  {placeOrder.isPending ? "Placing..." : "Place order"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
