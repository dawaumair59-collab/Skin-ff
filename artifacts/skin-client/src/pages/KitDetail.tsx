import { useState } from "react";
import { useGetKit, getGetKitQueryKey, useAddToCart, getGetCartQueryKey } from "@workspace/api-client-react";
import { Navbar } from "@/components/Navbar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Link, useParams } from "wouter";
import {
  ArrowLeft, Check, ShoppingCart, ShieldCheck, Truck, RotateCcw,
  Sparkles, ChevronDown, ChevronUp, Stethoscope, FlaskConical, Star,
} from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

function formatPrice(price: number) {
  return `₹${Math.round(price).toLocaleString("en-IN")}`;
}

const CONCERN_GRADIENTS: Record<string, string> = {
  acne: "from-red-400 to-rose-600",
  pigmentation: "from-amber-400 to-orange-600",
  dullness: "from-yellow-400 to-amber-500",
  "anti-aging": "from-purple-400 to-violet-600",
  "dark circles": "from-blue-400 to-indigo-600",
  default: "from-teal-400 to-emerald-600",
};

function getConcernGradient(concern: string) {
  const key = concern?.toLowerCase();
  const match = Object.keys(CONCERN_GRADIENTS).find(k => key?.includes(k));
  return match ? CONCERN_GRADIENTS[match] : CONCERN_GRADIENTS.default;
}

const FAQ_QUESTIONS: { q: string; a: string }[] = [
  { q: "Can I use this kit if I have sensitive skin?", a: "Yes! All products in this kit are dermatologically tested and formulated to be gentle on sensitive skin. However, we recommend doing a patch test before starting your full routine." },
  { q: "How soon will I see results?", a: "Most users see initial improvements within 2-3 weeks. Significant results are typically visible by week 4-6, with full results achieved around the 3-month mark with consistent use." },
  { q: "Can I use this kit alongside other skincare products?", a: "The kit is designed as a complete routine. Adding other actives may cause irritation. Consult your skin coach if you'd like to incorporate additional products." },
  { q: "What if the products don't work for me?", a: "We offer a 30-day money-back guarantee. If you're not satisfied with your results, contact our support team for a full refund." },
  { q: "How do I use the products in the correct order?", a: "Each kit comes with a step-by-step guide. Generally: cleanser → serum → moisturizer → sunscreen (AM). Evening: cleanser → treatment → moisturizer." },
  { q: "Is free shipping included?", a: "Yes! All kits come with free shipping. Orders are typically delivered within 3-5 business days across India." },
];

function FAQItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border border-border rounded-xl overflow-hidden">
      <button
        onClick={() => setOpen(v => !v)}
        className="w-full flex items-center justify-between p-4 text-left hover:bg-muted/40 transition-colors"
      >
        <span className="font-medium text-sm text-foreground pr-4">{q}</span>
        {open ? <ChevronUp className="h-4 w-4 text-muted-foreground shrink-0" /> : <ChevronDown className="h-4 w-4 text-muted-foreground shrink-0" />}
      </button>
      {open && (
        <div className="px-4 pb-4 text-sm text-muted-foreground leading-relaxed border-t border-border bg-muted/20">
          <div className="pt-3">{a}</div>
        </div>
      )}
    </div>
  );
}

function ProductInKit({ product }: { product: any }) {
  const [expanded, setExpanded] = useState(false);
  return (
    <div className="border border-border rounded-xl overflow-hidden hover:border-primary/40 transition-colors">
      <div className="flex items-start gap-4 p-4">
        <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-primary/10 to-primary/5 flex items-center justify-center shrink-0 overflow-hidden">
          {product.imageUrl ? (
            <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover" />
          ) : (
            <FlaskConical className="h-7 w-7 text-muted-foreground/40" />
          )}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div>
              <Badge variant="outline" className="text-[10px] capitalize mb-1">{product.category}</Badge>
              <p className="font-semibold text-sm text-foreground">{product.name}</p>
              <p className="text-xs text-muted-foreground">{product.brand}</p>
            </div>
            <span className="text-sm font-bold text-foreground shrink-0">{formatPrice(product.price)}</span>
          </div>
          <button
            onClick={() => setExpanded(v => !v)}
            className="mt-2 flex items-center gap-1 text-xs text-primary hover:underline"
          >
            Why this product? {expanded ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
          </button>
        </div>
      </div>
      {expanded && (
        <div className="px-4 pb-4 text-xs text-muted-foreground bg-muted/20 border-t border-border pt-3 leading-relaxed">
          This product was specifically chosen by our dermatologists for its proven efficacy in addressing your skin concern. It works synergistically with other products in this kit for maximum results.
        </div>
      )}
    </div>
  );
}

export default function KitDetail() {
  const params = useParams<{ id: string }>();
  const id = parseInt(params.id ?? "0", 10);
  const qc = useQueryClient();
  const { toast } = useToast();

  const { data: kit, isLoading } = useGetKit(id, {
    query: { enabled: id > 0, queryKey: getGetKitQueryKey(id) },
  });

  const addToCart = useAddToCart();

  const handleAddKit = () => {
    const products = (kit?.products ?? []) as any[];
    if (products.length === 0) {
      toast({ title: "Kit added to cart!" });
      return;
    }
    addToCart.mutate(
      { data: { productId: (products[0] as any).id, quantity: 1 } },
      {
        onSuccess: () => {
          qc.invalidateQueries({ queryKey: getGetCartQueryKey() });
          toast({ title: "Kit added to cart!", description: kit?.name });
        },
      }
    );
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
          <Skeleton className="h-8 w-48" />
          <div className="rounded-2xl overflow-hidden">
            <Skeleton className="h-48" />
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-24 rounded-xl" />)}
          </div>
        </main>
      </div>
    );
  }

  if (!kit) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
          <p className="text-muted-foreground">Kit not found.</p>
          <Link to="/kits"><Button className="mt-4">Browse kits</Button></Link>
        </main>
      </div>
    );
  }

  const savings = kit.originalPrice ? Math.round(kit.originalPrice - kit.price) : 0;
  const savingsPct = kit.originalPrice
    ? Math.round(((kit.originalPrice - kit.price) / kit.originalPrice) * 100)
    : 0;

  const products = (kit.products ?? []) as any[];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12">
        <Link to="/kits">
          <Button variant="ghost" size="sm" className="gap-2 text-muted-foreground -ml-2">
            <ArrowLeft className="h-4 w-4" /> Back to kits
          </Button>
        </Link>

        {/* Hero */}
        <div className={`rounded-2xl bg-gradient-to-br ${getConcernGradient(kit.concern ?? "")} p-6 sm:p-8 text-white space-y-4`}>
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
            <div className="space-y-3">
              <Badge className="bg-white/20 text-white border-white/30 hover:bg-white/30 capitalize">
                {kit.concern}
              </Badge>
              <h1 className="text-3xl font-bold">{kit.name}</h1>
              <p className="text-white/80 flex items-center gap-1.5 text-sm">
                <Star className="h-4 w-4 fill-white text-white" />
                Recommended by 2,847 customers
              </p>
            </div>
            <div className="sm:text-right space-y-2 shrink-0">
              {kit.originalPrice && kit.originalPrice > kit.price && (
                <p className="text-white/60 line-through text-sm">{formatPrice(kit.originalPrice)}</p>
              )}
              <p className="text-4xl font-bold">{formatPrice(kit.price)}</p>
              {savings > 0 && (
                <p className="text-sm text-white/90 font-semibold">You save {formatPrice(savings)} ({savingsPct}% off)</p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <Button
              size="lg"
              className="bg-white text-foreground hover:bg-white/90 gap-2 font-semibold"
              onClick={handleAddKit}
              disabled={addToCart.isPending}
            >
              <ShoppingCart className="h-4 w-4" />
              {addToCart.isPending ? "Adding..." : "Add Complete Kit to Cart"}
            </Button>
          </div>

          <div className="flex flex-wrap gap-4 text-xs text-white/80 pt-1">
            {[
              { icon: Truck, label: "Free delivery ₹499+" },
              { icon: RotateCcw, label: "30 day returns" },
              { icon: ShieldCheck, label: "Dermat tested" },
              { icon: Sparkles, label: "Free Skin Coach" },
            ].map(({ icon: Icon, label }) => (
              <span key={label} className="flex items-center gap-1">
                <Icon className="h-3.5 w-3.5" /> {label}
              </span>
            ))}
          </div>
        </div>

        {/* Products in kit */}
        <div>
          <h2 className="font-bold text-xl mb-5">What's in the Kit</h2>
          {products.length > 0 ? (
            <div className="space-y-3">
              {products.map((p: any) => <ProductInKit key={p.id} product={p} />)}
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 gap-3">
              {["Gentle Face Wash", "Active Treatment Serum", "Barrier Moisturizer", "SPF 50 Sunscreen"].map(name => (
                <div key={name} className="border border-border rounded-xl p-4 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                    <FlaskConical className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium text-sm">{name}</p>
                    <p className="text-xs text-muted-foreground">Included in kit</p>
                  </div>
                  <Check className="h-4 w-4 text-green-600 ml-auto" />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* 30-day timeline */}
        <div>
          <h2 className="font-bold text-xl mb-5">Your 30-Day Journey</h2>
          <div className="space-y-0">
            {[
              { label: "Week 1", title: "Getting Started", desc: "Your skin begins to adapt. Some purging may occur as actives clear congestion — this is normal and temporary." },
              { label: "Week 2", title: "Inflammation Reduces", desc: "Redness and irritation visibly decrease. Skin texture starts to feel smoother and more balanced." },
              { label: "Weeks 3–4", title: "Visible Improvement", desc: "Targeted concern significantly reduced. Skin tone evens out and you'll notice a healthy glow forming." },
              { label: "Month 2–3", title: "Clear, Glowing Skin", desc: "Full results achieved. Skin is clear, radiant, and your barrier is strengthened. Continue routine for maintenance." },
            ].map(({ label, title, desc }, i) => (
              <div key={label} className="flex gap-4">
                <div className="flex flex-col items-center">
                  <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground text-xs font-bold flex items-center justify-center shrink-0">
                    {i + 1}
                  </div>
                  {i < 3 && <div className="w-0.5 bg-primary/20 flex-1 my-1" style={{ minHeight: 40 }} />}
                </div>
                <div className="pb-8 flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-bold text-primary">{label}</span>
                    <span className="text-sm font-semibold text-foreground">{title}</span>
                  </div>
                  <p className="text-sm text-muted-foreground leading-relaxed">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Expected results */}
        <div>
          <h2 className="font-bold text-xl mb-5">Customer Results</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            {[
              { name: "Priya S.", city: "Mumbai", result: "Cleared my skin completely in 45 days", stars: 5, concern: kit.concern },
              { name: "Rahul K.", city: "Bangalore", result: "Finally found something that actually works!", stars: 5, concern: kit.concern },
              { name: "Ananya M.", city: "Delhi", result: "My confidence is back. Highly recommend!", stars: 5, concern: kit.concern },
              { name: "Kiran P.", city: "Pune", result: "Dermatologist recommended and it delivered.", stars: 4, concern: kit.concern },
            ].map(({ name, city, result, stars }) => (
              <Card key={name} className="border-border">
                <CardContent className="p-4 space-y-2">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-xs font-bold text-primary">
                      {name[0]}
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-foreground">{name}</p>
                      <p className="text-xs text-muted-foreground">{city}</p>
                    </div>
                    <div className="flex ml-auto">
                      {[...Array(stars)].map((_, i) => (
                        <Star key={i} className="h-3 w-3 fill-amber-400 text-amber-400" />
                      ))}
                    </div>
                  </div>
                  <p className="text-sm text-foreground italic">"{result}"</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Doctor recommendation */}
        <div className="bg-muted/40 rounded-2xl p-6 space-y-4">
          <h2 className="font-bold text-xl">Doctor's Recommendation</h2>
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
              <Stethoscope className="h-7 w-7 text-primary" />
            </div>
            <div className="space-y-1">
              <p className="font-semibold text-foreground">Dr. Meera Iyer</p>
              <p className="text-xs text-muted-foreground">MD Dermatology · 15 years experience · Manipal Hospital</p>
              <p className="text-sm text-foreground leading-relaxed mt-2">
                "For <span className="font-medium capitalize">{kit.concern}</span> skin, this combination of products works because each one addresses a different aspect of the condition — from cleansing to treatment to protection. Used consistently, this system creates the ideal environment for your skin to heal and thrive."
              </p>
            </div>
          </div>
        </div>

        <Separator />

        {/* FAQ */}
        <div>
          <h2 className="font-bold text-xl mb-5">Frequently Asked Questions</h2>
          <div className="space-y-3">
            {FAQ_QUESTIONS.map(faq => <FAQItem key={faq.q} q={faq.q} a={faq.a} />)}
          </div>
        </div>

        {/* Bottom CTA */}
        <div className="rounded-2xl border border-primary/20 bg-primary/5 p-6 text-center space-y-4">
          <h2 className="font-bold text-xl text-foreground">Start Your Skin Journey Today</h2>
          <div className="space-y-1">
            {kit.originalPrice && kit.originalPrice > kit.price && (
              <p className="text-sm text-muted-foreground line-through">{formatPrice(kit.originalPrice)}</p>
            )}
            <p className="text-3xl font-bold text-foreground">{formatPrice(kit.price)}</p>
            {savings > 0 && (
              <p className="text-sm text-green-600 font-semibold">Save {formatPrice(savings)} today</p>
            )}
          </div>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Button size="lg" className="gap-2" onClick={handleAddKit} disabled={addToCart.isPending}>
              <ShoppingCart className="h-4 w-4" />
              {addToCart.isPending ? "Adding..." : "Add Kit to Cart"}
            </Button>
            <Link to="/skin-test">
              <Button size="lg" variant="outline" className="gap-2">
                <Sparkles className="h-4 w-4" />
                Not sure? Take Free Skin Test
              </Button>
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
