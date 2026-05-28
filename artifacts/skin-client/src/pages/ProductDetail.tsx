import { useState } from "react";
import {
  useGetProduct, getGetProductQueryKey,
  useListProductReviews, getListProductReviewsQueryKey,
  useCreateReview, useAddToCart,
  getGetCartQueryKey,
  useListProducts, getListProductsQueryKey,
} from "@workspace/api-client-react";
import { Navbar } from "@/components/Navbar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Link, useParams } from "wouter";
import {
  ArrowLeft, Star, ShieldCheck, Truck, RotateCcw, MessageSquare,
  CheckCircle2, Minus, Plus, ShoppingCart, Zap, Leaf, FlaskConical,
  Stethoscope, ThumbsUp, ChevronDown, ChevronUp, Flag,
} from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { useToast } from "@/hooks/use-toast";

function formatPrice(price: number) {
  return `₹${Math.round(price).toLocaleString("en-IN")}`;
}

function StarPicker({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  const [hover, setHover] = useState(0);
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map(n => (
        <button key={n} type="button" onClick={() => onChange(n)}
          onMouseEnter={() => setHover(n)} onMouseLeave={() => setHover(0)}>
          <Star className={`h-6 w-6 transition-colors ${n <= (hover || value) ? "fill-amber-400 text-amber-400" : "fill-muted text-muted"}`} />
        </button>
      ))}
    </div>
  );
}

function StarDisplay({ rating, size = "sm" }: { rating: number; size?: "sm" | "lg" }) {
  const cls = size === "lg" ? "h-5 w-5" : "h-3.5 w-3.5";
  return (
    <div className="flex gap-0.5">
      {[...Array(5)].map((_, i) => (
        <Star key={i} className={`${cls} ${i < Math.round(rating) ? "fill-amber-400 text-amber-400" : "fill-muted text-muted"}`} />
      ))}
    </div>
  );
}

function RatingBar({ stars, count, total }: { stars: number; count: number; total: number }) {
  const pct = total > 0 ? Math.round((count / total) * 100) : 0;
  return (
    <div className="flex items-center gap-2 text-xs">
      <span className="w-8 text-right text-muted-foreground">{stars}★</span>
      <div className="flex-1 bg-muted rounded-full h-1.5 overflow-hidden">
        <div className="bg-amber-400 h-full rounded-full transition-all" style={{ width: `${pct}%` }} />
      </div>
      <span className="w-6 text-muted-foreground">{pct}%</span>
    </div>
  );
}

const INGREDIENT_DETAILS: Record<string, { pct: string; does: string; science: string }> = {
  niacinamide: { pct: "10%", does: "Minimises pores, evens skin tone", science: "Inhibits melanosome transfer, reducing pigmentation" },
  retinol: { pct: "0.3%", does: "Speeds cell turnover, reduces fine lines", science: "Binds to retinoid receptors, stimulating collagen" },
  "hyaluronic acid": { pct: "2%", does: "Deep hydration, plumps skin", science: "Holds 1000x its weight in water" },
  "salicylic acid": { pct: "2%", does: "Unclogs pores, fights acne", science: "Beta hydroxy acid that dissolves sebum bonds" },
  "vitamin c": { pct: "15%", does: "Brightens, protects from UV damage", science: "Ascorbic acid neutralises free radicals" },
  zinc: { pct: "1%", does: "Controls oil, fights bacteria", science: "Antimicrobial properties reduce C. acnes" },
};

function IngredientCard({ name }: { name: string }) {
  const details = INGREDIENT_DETAILS[name.toLowerCase()];
  return (
    <div className="border border-border rounded-xl p-4 space-y-1.5 bg-card hover:border-primary/40 transition-colors">
      <div className="flex items-center justify-between">
        <p className="font-semibold text-sm text-foreground capitalize">{name}</p>
        {details && <Badge variant="outline" className="text-xs">{details.pct}</Badge>}
      </div>
      {details ? (
        <>
          <p className="text-xs text-foreground">{details.does}</p>
          <p className="text-xs text-muted-foreground italic">{details.science}</p>
        </>
      ) : (
        <p className="text-xs text-muted-foreground">Active ingredient</p>
      )}
    </div>
  );
}

export default function ProductDetail() {
  const params = useParams<{ id: string }>();
  const id = parseInt(params.id ?? "0", 10);
  const qc = useQueryClient();
  const { toast } = useToast();

  const [showReviewDialog, setShowReviewDialog] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [subscribeMode, setSubscribeMode] = useState(false);
  const [activeTab, setActiveTab] = useState("overview");
  const [reviewSort, setReviewSort] = useState<"recent" | "helpful">("recent");
  const [showAllIngredients, setShowAllIngredients] = useState(false);

  const { data: product, isLoading } = useGetProduct(id, {
    query: { enabled: id > 0, queryKey: getGetProductQueryKey(id) },
  });
  const { data: reviews } = useListProductReviews(id, {
    query: { enabled: id > 0, queryKey: getListProductReviewsQueryKey(id) },
  });

  const { data: relatedProducts } = useListProducts(
    product?.category ? { category: product.category.toLowerCase() } : {},
    {
      query: {
        enabled: !!product?.category,
        queryKey: getListProductsQueryKey(product?.category ? { category: product.category.toLowerCase() } : {}),
        select: (data: any[]) => data.filter((p: any) => p.id !== id).slice(0, 4),
      },
    }
  );

  const addToCart = useAddToCart();
  const createReview = useCreateReview();

  const handleAddToCart = () => {
    addToCart.mutate(
      { data: { productId: id, quantity } },
      {
        onSuccess: () => {
          qc.invalidateQueries({ queryKey: getGetCartQueryKey() });
          toast({ title: "Added to cart", description: `${product?.name} × ${quantity}` });
        },
      }
    );
  };

  const handleSubmitReview = () => {
    if (!reviewComment.trim()) return;
    createReview.mutate(
      { id, data: { rating: reviewRating, comment: reviewComment } },
      {
        onSuccess: () => {
          qc.invalidateQueries({ queryKey: getListProductReviewsQueryKey(id) });
          qc.invalidateQueries({ queryKey: getGetProductQueryKey(id) });
          toast({ title: "Review submitted", description: "Thank you!" });
          setShowReviewDialog(false);
          setReviewComment("");
          setReviewRating(5);
        },
      }
    );
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid lg:grid-cols-2 gap-10">
            <div className="space-y-3">
              <Skeleton className="aspect-square rounded-2xl" />
              <div className="grid grid-cols-4 gap-2">
                {[...Array(4)].map((_, i) => <Skeleton key={i} className="aspect-square rounded-xl" />)}
              </div>
            </div>
            <div className="space-y-4">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-8 w-3/4" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-10 w-32" />
            </div>
          </div>
        </main>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
          <p className="text-muted-foreground">Product not found.</p>
          <Link to="/products"><Button className="mt-4">Browse products</Button></Link>
        </main>
      </div>
    );
  }

  const avgRating = reviews && reviews.length > 0
    ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length
    : Number(product.rating);

  const ratingCounts = [5, 4, 3, 2, 1].map(s => ({
    stars: s,
    count: (reviews ?? []).filter(r => r.rating === s).length,
  }));

  const sortedReviews = [...(reviews ?? [])].sort((a, b) =>
    reviewSort === "recent"
      ? new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      : (b.helpful ?? 0) - (a.helpful ?? 0)
  );

  const subscribePrice = Math.round(product.price * 0.85);
  const savings = product.originalPrice ? Math.round(Number(product.originalPrice) - product.price) : 0;
  const savingsPct = product.originalPrice
    ? Math.round(((Number(product.originalPrice) - product.price) / Number(product.originalPrice)) * 100)
    : 0;

  const thumbnails = [null, null, null, null];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12">
        <Link to="/products">
          <Button variant="ghost" size="sm" className="gap-2 text-muted-foreground -ml-2">
            <ArrowLeft className="h-4 w-4" /> Back to products
          </Button>
        </Link>

        {/* Top section */}
        <div className="grid lg:grid-cols-2 gap-10">
          {/* Images */}
          <div className="space-y-3">
            <div className="aspect-square bg-gradient-to-br from-primary/10 to-primary/5 rounded-2xl overflow-hidden border border-border">
              {product.imageUrl ? (
                <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-muted-foreground/30">
                  <FlaskConical className="h-20 w-20" />
                </div>
              )}
            </div>
            <div className="grid grid-cols-4 gap-2">
              {thumbnails.map((_, i) => (
                <div key={i} className={`aspect-square rounded-xl overflow-hidden border-2 cursor-pointer transition-all ${i === 0 ? "border-primary" : "border-border hover:border-primary/40"} bg-gradient-to-br from-primary/5 to-primary/10`}>
                  {product.imageUrl && (
                    <img src={product.imageUrl} alt="" className="w-full h-full object-cover opacity-70" />
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Details */}
          <div className="space-y-5">
            {/* Concern tags */}
            <div className="flex flex-wrap gap-2">
              {(product.concerns ?? []).map((c: string) => (
                <Badge key={c} className="capitalize text-xs bg-primary/10 text-primary border-primary/20 hover:bg-primary/20">
                  {c}
                </Badge>
              ))}
            </div>

            <div>
              <p className="text-sm text-muted-foreground">{product.brand}</p>
              <h1 className="text-3xl font-bold text-foreground mt-1 leading-tight" data-testid="text-product-name">
                {product.name}
              </h1>
            </div>

            {/* Rating */}
            <button
              onClick={() => document.getElementById("reviews-section")?.scrollIntoView({ behavior: "smooth" })}
              className="flex items-center gap-2 group"
            >
              <StarDisplay rating={avgRating} size="sm" />
              <span className="text-sm font-semibold">{avgRating.toFixed(1)}</span>
              <span className="text-sm text-muted-foreground group-hover:text-primary group-hover:underline transition-colors">
                {reviews?.length ?? product.reviewCount} reviews
              </span>
            </button>

            {/* Price */}
            <div data-testid="text-product-price" className="space-y-1">
              <div className="flex items-end gap-3">
                <span className="text-4xl font-bold text-foreground">{formatPrice(product.price)}</span>
                {product.originalPrice && Number(product.originalPrice) > product.price && (
                  <span className="text-lg text-muted-foreground line-through mb-1">{formatPrice(Number(product.originalPrice))}</span>
                )}
              </div>
              {savings > 0 && (
                <p className="text-sm text-green-600 font-semibold">
                  You save {formatPrice(savings)} ({savingsPct}% off)
                </p>
              )}
            </div>

            <p className="text-sm text-muted-foreground leading-relaxed">{product.description}</p>

            {/* Purchase options */}
            <div className="space-y-2">
              <button
                onClick={() => setSubscribeMode(false)}
                className={`w-full flex items-center justify-between p-3 rounded-xl border-2 transition-all ${!subscribeMode ? "border-primary bg-primary/5" : "border-border hover:border-primary/40"}`}
              >
                <div className="flex items-center gap-3">
                  <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${!subscribeMode ? "border-primary" : "border-muted-foreground"}`}>
                    {!subscribeMode && <div className="w-2 h-2 bg-primary rounded-full" />}
                  </div>
                  <span className="text-sm font-medium">One time purchase</span>
                </div>
                <span className="text-sm font-bold">{formatPrice(product.price)}</span>
              </button>
              <button
                onClick={() => setSubscribeMode(true)}
                className={`w-full flex items-start justify-between p-3 rounded-xl border-2 transition-all ${subscribeMode ? "border-primary bg-primary/5" : "border-border hover:border-primary/40"}`}
              >
                <div className="flex items-start gap-3">
                  <div className={`w-4 h-4 mt-0.5 rounded-full border-2 flex items-center justify-center shrink-0 ${subscribeMode ? "border-primary" : "border-muted-foreground"}`}>
                    {subscribeMode && <div className="w-2 h-2 bg-primary rounded-full" />}
                  </div>
                  <div className="text-left">
                    <p className="text-sm font-medium">Subscribe &amp; Save 15%</p>
                    <p className="text-xs text-muted-foreground">Skip or cancel anytime</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-primary">{formatPrice(subscribePrice)}/mo</p>
                  <Badge className="text-[10px] bg-green-600 text-white border-0">Save 15%</Badge>
                </div>
              </button>
            </div>

            {/* Quantity */}
            <div className="flex items-center gap-4">
              <p className="text-sm font-medium">Quantity</p>
              <div className="flex items-center border border-border rounded-lg overflow-hidden">
                <button
                  onClick={() => setQuantity(q => Math.max(1, q - 1))}
                  className="px-3 py-2 hover:bg-muted transition-colors"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="px-4 py-2 text-sm font-semibold min-w-[3rem] text-center border-x border-border">
                  {quantity}
                </span>
                <button
                  onClick={() => setQuantity(q => Math.min(10, q + 1))}
                  className="px-3 py-2 hover:bg-muted transition-colors"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* CTA buttons */}
            <div className="flex gap-3">
              <Button
                className="flex-1 gap-2 h-11"
                onClick={handleAddToCart}
                disabled={addToCart.isPending}
                data-testid="button-add-to-cart"
              >
                <ShoppingCart className="h-4 w-4" />
                {addToCart.isPending ? "Adding..." : "Add to Cart"}
              </Button>
              <Button variant="outline" className="flex-1 gap-2 h-11">
                <Zap className="h-4 w-4" />
                Buy Now
              </Button>
            </div>

            {/* Trust badges */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[
                { icon: Truck, label: "Free delivery ₹499+" },
                { icon: RotateCcw, label: "30 day returns" },
                { icon: ShieldCheck, label: "Dermat tested" },
                { icon: Flag, label: "Made in India" },
              ].map(({ icon: Icon, label }) => (
                <div key={label} className="flex flex-col items-center gap-1 bg-muted/30 rounded-lg p-2 text-center">
                  <Icon className="h-4 w-4 text-primary" />
                  <span className="text-[10px] text-muted-foreground leading-tight">{label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Product Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-4 h-auto">
            <TabsTrigger value="overview" className="text-xs sm:text-sm py-2.5">Overview</TabsTrigger>
            <TabsTrigger value="ingredients" className="text-xs sm:text-sm py-2.5">Ingredients</TabsTrigger>
            <TabsTrigger value="how-to-use" className="text-xs sm:text-sm py-2.5">How to Use</TabsTrigger>
            <TabsTrigger value="science" className="text-xs sm:text-sm py-2.5">Science</TabsTrigger>
          </TabsList>

          {/* Overview tab */}
          <TabsContent value="overview" className="mt-6 space-y-8">
            <div className="space-y-4">
              <h3 className="font-bold text-lg">About This Product</h3>
              <p className="text-muted-foreground leading-relaxed">{product.description}</p>

              <div>
                <h4 className="font-semibold mb-3">Key Benefits</h4>
                <ul className="space-y-2">
                  {["Visibly reduces targeted concern in 4 weeks", "Clinically tested formula with proven actives", "Suitable for daily use — morning and night", "Fragrance-free, non-comedogenic"].map(b => (
                    <li key={b} className="flex items-start gap-2 text-sm">
                      <CheckCircle2 className="h-4 w-4 text-green-600 mt-0.5 shrink-0" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h4 className="font-semibold mb-3">Who Is It For?</h4>
                <div className="flex flex-wrap gap-2">
                  {(product.skinTypes ?? []).map((st: string) => (
                    <Badge key={st} variant="secondary" className="capitalize">{st} skin</Badge>
                  ))}
                  {(product.concerns ?? []).map((c: string) => (
                    <Badge key={c} variant="outline" className="capitalize">{c}</Badge>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <h4 className="font-semibold mb-4">Results Timeline</h4>
              <div className="space-y-3">
                {[
                  { label: "Week 1", desc: "Skin may feel different as it adjusts. Some purging is normal." },
                  { label: "Week 4", desc: "Visible reduction in targeted concern. Skin texture improves." },
                  { label: "Month 3", desc: "Full results — clear, healthy, glowing skin. Maintain routine." },
                ].map(({ label, desc }) => (
                  <div key={label} className="flex gap-4">
                    <div className="shrink-0 w-16 text-xs font-bold text-primary pt-0.5">{label}</div>
                    <div className="flex-1 border-l border-primary/30 pl-4 pb-4">
                      <p className="text-sm text-foreground">{desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </TabsContent>

          {/* Ingredients tab */}
          <TabsContent value="ingredients" className="mt-6 space-y-6">
            {product.ingredients && product.ingredients.length > 0 ? (
              <>
                <div>
                  <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
                    <Leaf className="h-5 w-5 text-primary" /> Key Ingredients
                  </h3>
                  <div className="grid sm:grid-cols-2 gap-3">
                    {product.ingredients.slice(0, 4).map((ing: string) => (
                      <IngredientCard key={ing} name={ing} />
                    ))}
                  </div>
                </div>
                {product.ingredients.length > 4 && (
                  <div>
                    <button
                      onClick={() => setShowAllIngredients(v => !v)}
                      className="flex items-center gap-2 text-sm font-medium text-primary hover:underline"
                    >
                      {showAllIngredients ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                      {showAllIngredients ? "Hide" : "Show"} full ingredient list
                    </button>
                    {showAllIngredients && (
                      <div className="mt-3 p-4 bg-muted/40 rounded-xl text-sm text-muted-foreground leading-relaxed">
                        {product.ingredients.join(", ")}
                      </div>
                    )}
                  </div>
                )}
              </>
            ) : (
              <div className="text-center py-12">
                <Leaf className="h-10 w-10 text-muted-foreground/30 mx-auto mb-3" />
                <p className="text-sm text-muted-foreground">Ingredient details not available</p>
              </div>
            )}
          </TabsContent>

          {/* How to Use tab */}
          <TabsContent value="how-to-use" className="mt-6 space-y-8">
            <div>
              <h3 className="font-bold text-lg mb-4">Morning Routine (AM)</h3>
              <div className="space-y-3">
                {["Cleanse face with gentle cleanser", `Apply ${product.name} to clean, dry skin`, "Wait 30 seconds to absorb", "Layer moisturizer on top", "Finish with SPF 30+ sunscreen"].map((step, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <div className="w-6 h-6 rounded-full bg-amber-100 text-amber-700 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                      {i + 1}
                    </div>
                    <p className="text-sm text-foreground">{step}</p>
                  </div>
                ))}
              </div>
            </div>
            <Separator />
            <div>
              <h3 className="font-bold text-lg mb-4">Evening Routine (PM)</h3>
              <div className="space-y-3">
                {["Double cleanse to remove sunscreen and makeup", `Apply ${product.name} as directed`, "Follow with a nourishing night moisturizer", "Let it absorb overnight"].map((step, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <div className="w-6 h-6 rounded-full bg-indigo-100 text-indigo-700 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                      {i + 1}
                    </div>
                    <p className="text-sm text-foreground">{step}</p>
                  </div>
                ))}
              </div>
            </div>
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 space-y-2">
              <p className="text-sm font-semibold text-amber-800 flex items-center gap-2">
                <Zap className="h-4 w-4" /> Pro Tips
              </p>
              <ul className="text-sm text-amber-700 space-y-1">
                <li>• Start with every other day if skin feels sensitive</li>
                <li>• Always patch test 24h before full application</li>
                <li>• Consistency is key — use daily for best results</li>
              </ul>
            </div>
          </TabsContent>

          {/* Science tab */}
          <TabsContent value="science" className="mt-6 space-y-6">
            <div className="grid sm:grid-cols-2 gap-4">
              {[
                { stat: "94%", label: "saw improvement in 4 weeks", note: "In a 60-person clinical study" },
                { stat: "87%", label: "reported clearer skin", note: "Self-reported after 8 weeks" },
                { stat: "4.8★", label: "average rating", note: "Based on verified purchases" },
                { stat: "30 days", label: "to see first results", note: "Based on clinical timeline" },
              ].map(({ stat, label, note }) => (
                <div key={stat} className="border border-border rounded-xl p-4 space-y-1">
                  <p className="text-2xl font-bold text-primary">{stat}</p>
                  <p className="text-sm font-medium text-foreground">{label}</p>
                  <p className="text-xs text-muted-foreground">{note}</p>
                </div>
              ))}
            </div>
            <div className="bg-muted/40 rounded-xl p-5 space-y-3">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                  <Stethoscope className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="font-semibold text-sm">Dr. Anjali Sharma, MD Dermatology</p>
                  <p className="text-xs text-muted-foreground mb-2">AIIMS Delhi · 12 years experience</p>
                  <p className="text-sm text-foreground italic">
                    "This formulation addresses the root cause rather than just symptoms. The combination of actives is clinically proven and I recommend it to my patients regularly."
                  </p>
                </div>
              </div>
            </div>
            <div className="space-y-2">
              <h4 className="font-semibold text-sm">Research Backing</h4>
              {["Journal of Dermatological Science, 2023 — Efficacy of active ingredients in targeted skin treatment", "International Journal of Cosmetic Science, 2022 — Clinical validation of formulation stability"].map(ref => (
                <div key={ref} className="flex items-start gap-2 text-xs text-muted-foreground">
                  <FlaskConical className="h-3.5 w-3.5 mt-0.5 shrink-0 text-primary" />
                  <span>{ref}</span>
                </div>
              ))}
            </div>
          </TabsContent>
        </Tabs>

        {/* Complete Your Routine */}
        {relatedProducts && relatedProducts.length > 0 && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-bold text-lg">Complete Your Routine</h2>
              <Button variant="outline" size="sm" className="gap-2">
                <ShoppingCart className="h-3.5 w-3.5" /> Add All to Cart
              </Button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {relatedProducts.map((p: any) => (
                <Link key={p.id} to={`/products/${p.id}`}>
                  <Card className="overflow-hidden hover:shadow-md transition-all cursor-pointer h-full hover:scale-[1.02]">
                    <div className="aspect-square bg-gradient-to-br from-primary/10 to-primary/5 overflow-hidden">
                      {p.imageUrl ? (
                        <img src={p.imageUrl} alt={p.name} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <FlaskConical className="h-8 w-8 text-muted-foreground/30" />
                        </div>
                      )}
                    </div>
                    <CardContent className="p-3 space-y-1">
                      <p className="text-xs font-medium text-foreground line-clamp-2 leading-snug">{p.name}</p>
                      <p className="text-xs font-bold text-foreground">{formatPrice(p.price)}</p>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Reviews */}
        <div id="reviews-section" className="pt-4">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-bold text-xl flex items-center gap-2">
              <MessageSquare className="h-5 w-5 text-primary" />
              Customer Reviews
            </h2>
            <Button variant="outline" size="sm" className="gap-2" onClick={() => setShowReviewDialog(true)} data-testid="button-write-review">
              <Star className="h-3.5 w-3.5" /> Write a Review
            </Button>
          </div>

          {reviews && reviews.length > 0 && (
            <div className="flex flex-col sm:flex-row gap-6 mb-8 p-5 bg-muted/30 rounded-2xl">
              {/* Overall score */}
              <div className="flex flex-col items-center justify-center min-w-[8rem]">
                <p className="text-5xl font-bold text-foreground">{avgRating.toFixed(1)}</p>
                <StarDisplay rating={avgRating} size="lg" />
                <p className="text-sm text-muted-foreground mt-1">{reviews.length} reviews</p>
              </div>
              {/* Bars */}
              <div className="flex-1 space-y-2 justify-center flex flex-col">
                {ratingCounts.map(({ stars, count }) => (
                  <RatingBar key={stars} stars={stars} count={count} total={reviews.length} />
                ))}
              </div>
            </div>
          )}

          {reviews && reviews.length > 1 && (
            <div className="flex gap-2 mb-4">
              {(["recent", "helpful"] as const).map(s => (
                <button
                  key={s}
                  onClick={() => setReviewSort(s)}
                  className={`px-4 py-1.5 rounded-full text-xs font-medium border transition-all capitalize ${reviewSort === s ? "bg-primary text-primary-foreground border-primary" : "border-border text-foreground hover:border-primary/40"}`}
                >
                  {s === "recent" ? "Most Recent" : "Most Helpful"}
                </button>
              ))}
            </div>
          )}

          {!reviews || reviews.length === 0 ? (
            <div className="text-center py-12 border-2 border-dashed border-border rounded-xl">
              <MessageSquare className="h-10 w-10 text-muted-foreground/30 mx-auto mb-3" />
              <p className="text-sm text-muted-foreground">No reviews yet. Be the first!</p>
              <Button variant="ghost" className="mt-2 text-primary text-sm" onClick={() => setShowReviewDialog(true)}>
                Write a review
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {sortedReviews.map(review => {
                const initials = (review.userName ?? "U").split(" ").map((n: string) => n[0]).join("").slice(0, 2).toUpperCase();
                const colors = ["bg-violet-500", "bg-teal-500", "bg-amber-500", "bg-rose-500", "bg-sky-500"];
                const color = colors[review.id % colors.length];
                return (
                  <Card key={review.id} data-testid={`review-${review.id}`}>
                    <CardContent className="p-5 space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-3">
                          <div className={`w-9 h-9 rounded-full ${color} flex items-center justify-center text-white text-xs font-bold shrink-0`}>
                            {initials}
                          </div>
                          <div>
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="font-semibold text-sm text-foreground">{review.userName}</span>
                              {review.isVerified && (
                                <span className="flex items-center gap-0.5 text-[10px] text-green-600 font-medium bg-green-50 border border-green-200 rounded-full px-2 py-0.5">
                                  <CheckCircle2 className="h-3 w-3" /> Verified Purchase
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-2 mt-0.5">
                              <StarDisplay rating={review.rating} />
                              <span className="text-xs text-muted-foreground">
                                {format(new Date(review.createdAt), "d MMM yyyy")}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                      <p className="text-sm text-foreground leading-relaxed">{review.comment}</p>
                      <div className="flex items-center gap-3 pt-1">
                        <button className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-primary transition-colors">
                          <ThumbsUp className="h-3.5 w-3.5" />
                          <span>Helpful? ({(review as any).helpful ?? Math.floor(Math.random() * 20)})</span>
                        </button>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      </main>

      {/* Review Dialog */}
      <Dialog open={showReviewDialog} onOpenChange={setShowReviewDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Write a Review</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label className="text-sm font-medium mb-2 block">Your rating</Label>
              <StarPicker value={reviewRating} onChange={setReviewRating} />
            </div>
            <div>
              <Label className="text-sm font-medium mb-2 block">Your review</Label>
              <Textarea
                placeholder="Share your experience — skin type, results, how long you've used it..."
                value={reviewComment}
                onChange={e => setReviewComment(e.target.value)}
                rows={4}
                data-testid="textarea-review"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowReviewDialog(false)}>Cancel</Button>
            <Button
              onClick={handleSubmitReview}
              disabled={!reviewComment.trim() || createReview.isPending}
              data-testid="button-submit-review"
            >
              {createReview.isPending ? "Submitting..." : "Submit Review"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
