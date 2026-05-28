import { useListKits, getListKitsQueryKey } from "@workspace/api-client-react";
import { Navbar } from "@/components/Navbar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "wouter";
import { Check, Star, ArrowRight, Sparkles, FlaskConical, PackageOpen } from "lucide-react";

const CONCERN_GRADIENTS: Record<string, string> = {
  acne: "from-red-400 to-rose-600",
  pigmentation: "from-amber-400 to-orange-600",
  dullness: "from-yellow-400 to-amber-500",
  "anti-aging": "from-purple-400 to-violet-600",
  "dark circles": "from-blue-400 to-indigo-600",
  default: "from-teal-400 to-emerald-600",
};

const CONCERN_COLORS: Record<string, string> = {
  acne: "bg-red-100 text-red-700",
  pigmentation: "bg-orange-100 text-orange-700",
  dullness: "bg-yellow-100 text-yellow-700",
  "anti-aging": "bg-purple-100 text-purple-700",
  "dark circles": "bg-blue-100 text-blue-700",
  default: "bg-teal-100 text-teal-700",
};

function getConcernGradient(concern: string) {
  const key = concern?.toLowerCase();
  return Object.keys(CONCERN_GRADIENTS).find(k => key?.includes(k))
    ? CONCERN_GRADIENTS[Object.keys(CONCERN_GRADIENTS).find(k => key?.includes(k))!]
    : CONCERN_GRADIENTS.default;
}

function getConcernColor(concern: string) {
  const key = concern?.toLowerCase();
  const match = Object.keys(CONCERN_COLORS).find(k => key?.includes(k));
  return match ? CONCERN_COLORS[match] : CONCERN_COLORS.default;
}

const TESTIMONIALS: Record<string, string> = {
  acne: "Cleared my acne in 45 days",
  pigmentation: "My dark spots faded so fast!",
  dullness: "Skin looks radiant and glowy",
  "anti-aging": "Fine lines almost invisible now",
  "dark circles": "Eyes look so much brighter",
  default: "Completely transformed my skin",
};

const TIMELINES: Record<string, string> = {
  acne: "30",
  pigmentation: "45",
  dullness: "21",
  "anti-aging": "60",
  default: "30",
};

function getTimeline(concern: string) {
  const key = concern?.toLowerCase();
  const match = Object.keys(TIMELINES).find(k => key?.includes(k));
  return match ? TIMELINES[match] : TIMELINES.default;
}

const COMPARISON_ROWS = [
  { feature: "Products Included", basic: "2", kit: "4", premium: "6" },
  { feature: "Skin Coach", basic: "❌", kit: "✅", premium: "✅" },
  { feature: "Diet Plan", basic: "❌", kit: "❌", premium: "✅" },
  { feature: "Priority Support", basic: "❌", kit: "❌", premium: "✅" },
  { feature: "Free Shipping", basic: "❌", kit: "✅", premium: "✅" },
];

function KitCard({ kit, index }: { kit: any; index: number }) {
  const isMostPopular = index === 0;
  const savings = kit.originalPrice ? Math.round(kit.originalPrice - kit.price) : 0;
  const concernKey = kit.concern?.toLowerCase() ?? "";
  const testimonialKey = Object.keys(TESTIMONIALS).find(k => concernKey.includes(k)) ?? "default";
  const testimonial = TESTIMONIALS[testimonialKey];
  const timeline = getTimeline(kit.concern);

  return (
    <div className={`relative rounded-2xl border bg-card overflow-hidden transition-all duration-300 hover:shadow-xl ${isMostPopular ? "border-primary shadow-primary/10 shadow-lg" : "border-border"}`}>
      {isMostPopular && (
        <div className="bg-primary text-primary-foreground text-xs font-semibold text-center py-1.5 tracking-wide">
          ⭐ Most Popular
        </div>
      )}
      <div className="flex flex-col md:flex-row">
        {/* Left: image */}
        <div className={`md:w-48 lg:w-56 shrink-0 bg-gradient-to-br ${getConcernGradient(kit.concern)} flex items-center justify-center min-h-40 md:min-h-full`}>
          {kit.imageUrl ? (
            <img src={kit.imageUrl} alt={kit.name} className="w-full h-full object-cover" />
          ) : (
            <FlaskConical className="h-16 w-16 text-white/80" />
          )}
        </div>

        {/* Center: info */}
        <div className="flex-1 p-5 space-y-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full capitalize ${getConcernColor(kit.concern)}`}>
                {kit.concern}
              </span>
            </div>
            <h2 className="text-xl font-bold text-foreground">{kit.name}</h2>
            <p className="text-sm text-muted-foreground leading-relaxed line-clamp-2">{kit.description}</p>
          </div>

          <div className="space-y-1.5">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">What's Included</p>
            {(kit.products ?? []).slice(0, 4).map((p: any) => (
              <div key={p.id} className="flex items-center gap-2 text-sm">
                <Check className="h-3.5 w-3.5 text-green-600 shrink-0" />
                <span className="text-foreground">{p.name}</span>
                <span className="text-xs text-muted-foreground capitalize">({p.category})</span>
              </div>
            ))}
            {(kit.products ?? []).length === 0 && (
              <>
                <div className="flex items-center gap-2 text-sm"><Check className="h-3.5 w-3.5 text-green-600" /><span>Face Wash</span></div>
                <div className="flex items-center gap-2 text-sm"><Check className="h-3.5 w-3.5 text-green-600" /><span>Treatment Serum</span></div>
                <div className="flex items-center gap-2 text-sm"><Check className="h-3.5 w-3.5 text-green-600" /><span>Moisturizer</span></div>
                <div className="flex items-center gap-2 text-sm"><Check className="h-3.5 w-3.5 text-green-600" /><span>Sunscreen SPF 50</span></div>
              </>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
            <span className="flex items-center gap-1 font-medium text-foreground">
              ⏱ See results in {timeline} days
            </span>
            <div className="flex items-center gap-1">
              <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
              <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
              <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
              <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
              <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
              <span className="ml-1 italic text-foreground">"Priya from Mumbai — '{testimonial}'"</span>
            </div>
          </div>
        </div>

        {/* Right: pricing + CTA */}
        <div className="md:w-52 shrink-0 border-t md:border-t-0 md:border-l border-border bg-muted/30 p-5 flex flex-col justify-between gap-4">
          <div className="space-y-1">
            {kit.originalPrice && kit.originalPrice > kit.price && (
              <p className="text-sm text-muted-foreground line-through">₹{Math.round(kit.originalPrice)}</p>
            )}
            <p className="text-3xl font-bold text-foreground">₹{Math.round(kit.price)}</p>
            {savings > 0 && (
              <p className="text-xs text-green-600 font-semibold">You save ₹{savings}</p>
            )}
            <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
              <Sparkles className="h-3 w-3 text-primary" />
              Free Skin Coach included
            </p>
          </div>

          <div className="space-y-2">
            <Link to={`/kits/${kit.id}`}>
              <Button className={`w-full gap-2 ${isMostPopular ? "bg-primary hover:bg-primary/90" : ""}`}>
                Get This Kit <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link to="/skin-test">
              <Button variant="ghost" className="w-full text-xs text-muted-foreground hover:text-primary h-8">
                Or take skin test first
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Kits() {
  const { data: kits, isLoading, isError, refetch } = useListKits({
    query: { queryKey: getListKitsQueryKey() },
  });

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12">
        {/* Header */}
        <div className="text-center space-y-3">
          <Badge variant="outline" className="gap-1 text-xs">
            <FlaskConical className="h-3 w-3" /> Dermatologist Designed
          </Badge>
          <h1 className="text-3xl font-bold text-foreground">Personalized Skin Kits</h1>
          <p className="text-muted-foreground max-w-xl mx-auto">
            Complete systems designed by dermatologists for your specific skin concern. Everything you need, nothing you don't.
          </p>
        </div>

        {/* Kits list */}
        {isLoading ? (
          <div className="space-y-6">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="rounded-2xl border border-border overflow-hidden">
                <div className="flex">
                  <Skeleton className="w-48 h-48" />
                  <div className="flex-1 p-5 space-y-3">
                    <Skeleton className="h-5 w-40" />
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-4 w-1/2" />
                    <Skeleton className="h-4 w-2/3" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : isError ? (
          <div className="text-center py-16 space-y-3">
            <p className="text-muted-foreground">Failed to load kits.</p>
            <Button variant="outline" size="sm" onClick={() => refetch()}>Try again</Button>
          </div>
        ) : !kits || kits.length === 0 ? (
          <div className="text-center py-20 space-y-3">
            <PackageOpen className="h-12 w-12 text-muted-foreground/30 mx-auto" />
            <p className="font-medium">No kits available yet</p>
            <p className="text-sm text-muted-foreground">Check back soon or browse individual products.</p>
            <Link to="/products"><Button variant="outline">Browse Products</Button></Link>
          </div>
        ) : (
          <div className="space-y-6">
            {kits.map((kit, i) => <KitCard key={kit.id} kit={kit} index={i} />)}
          </div>
        )}

        {/* Comparison table */}
        <div className="rounded-2xl border border-border overflow-hidden">
          <div className="bg-muted/50 px-6 py-4">
            <h2 className="font-bold text-lg text-foreground">Kit Comparison</h2>
            <p className="text-sm text-muted-foreground">Find the right plan for your skin journey</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left px-6 py-3 font-medium text-muted-foreground">Feature</th>
                  <th className="px-6 py-3 font-medium text-muted-foreground text-center">Basic</th>
                  <th className="px-6 py-3 font-semibold text-primary text-center bg-primary/5">Kit</th>
                  <th className="px-6 py-3 font-medium text-muted-foreground text-center">Premium</th>
                </tr>
              </thead>
              <tbody>
                {COMPARISON_ROWS.map((row, i) => (
                  <tr key={row.feature} className={`border-b border-border/60 ${i % 2 === 0 ? "" : "bg-muted/20"}`}>
                    <td className="px-6 py-3 font-medium text-foreground">{row.feature}</td>
                    <td className="px-6 py-3 text-center text-muted-foreground">{row.basic}</td>
                    <td className="px-6 py-3 text-center font-semibold text-foreground bg-primary/5">{row.kit}</td>
                    <td className="px-6 py-3 text-center text-muted-foreground">{row.premium}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* CTA */}
        <div className="text-center py-6 space-y-3">
          <p className="text-muted-foreground text-sm">Not sure which kit is right for you?</p>
          <Link to="/skin-test">
            <Button size="lg" variant="outline" className="gap-2">
              <Sparkles className="h-4 w-4" /> Take Free Skin Test
            </Button>
          </Link>
        </div>
      </main>
    </div>
  );
}
