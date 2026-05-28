import { useState, useMemo } from "react";
import { useListProducts, useGetRecommendedProducts, getListProductsQueryKey } from "@workspace/api-client-react";
import { Navbar } from "@/components/Navbar";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Checkbox } from "@/components/ui/checkbox";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Link } from "wouter";
import { Search, Star, Sparkles, SlidersHorizontal, Heart, ShoppingCart, X, PackageOpen } from "lucide-react";

const CONCERNS = [
  "Acne & Pimples",
  "Pigmentation",
  "Dullness & Glow",
  "Anti-Aging",
  "Sensitive Skin",
  "Dark Circles",
];

const CATEGORIES = [
  "Serum",
  "Moisturizer",
  "Cleanser",
  "Sunscreen",
  "Supplement",
  "Oil",
  "Mask",
];

const PRICE_RANGES = [
  { label: "Under ₹299", value: "under_299", min: 0, max: 299 },
  { label: "₹299 - ₹499", value: "299_499", min: 299, max: 499 },
  { label: "₹499 - ₹799", value: "499_799", min: 499, max: 799 },
  { label: "Above ₹799", value: "above_799", min: 799, max: Infinity },
];

const CATEGORY_GRADIENTS: Record<string, string> = {
  serum: "from-violet-400 to-purple-600",
  moisturizer: "from-sky-400 to-blue-600",
  cleanser: "from-teal-400 to-green-600",
  sunscreen: "from-amber-400 to-orange-500",
  supplement: "from-emerald-400 to-green-600",
  oil: "from-yellow-400 to-amber-600",
  mask: "from-pink-400 to-rose-600",
  default: "from-slate-400 to-slate-600",
};

function getCategoryGradient(category: string) {
  return CATEGORY_GRADIENTS[category?.toLowerCase()] ?? CATEGORY_GRADIENTS.default;
}

function ProductCard({ product }: { product: any }) {
  const [wishlisted, setWishlisted] = useState(false);
  const savings = product.originalPrice ? Math.round(product.originalPrice - product.price) : 0;

  return (
    <div className="relative group">
      <Link to={`/products/${product.id}`}>
        <Card className="overflow-hidden hover:shadow-xl transition-all duration-300 cursor-pointer h-full hover:scale-[1.02]">
          <div className={`relative aspect-[4/3] bg-gradient-to-br ${getCategoryGradient(product.category)} overflow-hidden`}>
            {product.imageUrl ? (
              <img
                src={product.imageUrl}
                alt={product.name}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                onError={e => {
                  (e.target as HTMLImageElement).style.display = "none";
                }}
              />
            ) : null}
            <Badge className="absolute top-2 left-2 text-xs bg-white/90 text-gray-800 border-0 shadow-sm capitalize">
              {product.category}
            </Badge>
            {savings > 0 && (
              <Badge className="absolute bottom-2 right-2 text-xs bg-green-600 text-white border-0">
                Save ₹{savings}
              </Badge>
            )}
          </div>
          <CardContent className="p-4 space-y-2">
            <div className="flex flex-wrap gap-1 mb-1">
              {(product.concerns ?? []).slice(0, 2).map((c: string) => (
                <span key={c} className="text-[10px] px-2 py-0.5 rounded-full bg-primary/10 text-primary font-medium capitalize">
                  {c}
                </span>
              ))}
            </div>
            <p className="font-semibold text-sm text-foreground line-clamp-2 leading-snug">
              {product.name}
            </p>
            <div className="flex items-center gap-1">
              <div className="flex">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className={`h-3 w-3 ${i < Math.round(product.rating) ? "fill-amber-400 text-amber-400" : "fill-muted text-muted"}`} />
                ))}
              </div>
              <span className="text-xs font-medium">{Number(product.rating).toFixed(1)}</span>
              <span className="text-xs text-muted-foreground">({product.reviewCount})</span>
            </div>
            <div className="flex items-end gap-2">
              <span className="text-base font-bold text-foreground">₹{Math.round(product.price)}</span>
              {product.originalPrice && product.originalPrice > product.price && (
                <span className="text-xs text-muted-foreground line-through">₹{Math.round(product.originalPrice)}</span>
              )}
            </div>
          </CardContent>
        </Card>
      </Link>
      <button
        onClick={e => { e.preventDefault(); setWishlisted(v => !v); }}
        className={`absolute top-2 right-2 z-10 rounded-full p-1.5 shadow-md transition-all ${
          wishlisted ? "bg-red-500 text-white" : "bg-white/90 text-gray-500 hover:text-red-500"
        }`}
      >
        <Heart className={`h-3.5 w-3.5 ${wishlisted ? "fill-white" : ""}`} />
      </button>
    </div>
  );
}

function FilterPanel({
  selectedConcerns, setSelectedConcerns,
  selectedCategories, setSelectedCategories,
  priceRange, setPriceRange,
  onClear,
}: any) {
  const toggle = (arr: string[], val: string, setArr: (v: string[]) => void) => {
    setArr(arr.includes(val) ? arr.filter(x => x !== val) : [...arr, val]);
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">By Concern</p>
        <div className="space-y-2">
          {CONCERNS.map(c => (
            <div key={c} className="flex items-center gap-2">
              <Checkbox
                id={`concern-${c}`}
                checked={selectedConcerns.includes(c)}
                onCheckedChange={() => toggle(selectedConcerns, c, setSelectedConcerns)}
              />
              <Label htmlFor={`concern-${c}`} className="text-sm cursor-pointer">{c}</Label>
            </div>
          ))}
        </div>
      </div>

      <Separator />

      <div>
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">By Category</p>
        <div className="space-y-2">
          {CATEGORIES.map(c => (
            <div key={c} className="flex items-center gap-2">
              <Checkbox
                id={`cat-${c}`}
                checked={selectedCategories.includes(c)}
                onCheckedChange={() => toggle(selectedCategories, c, setSelectedCategories)}
              />
              <Label htmlFor={`cat-${c}`} className="text-sm cursor-pointer">{c}</Label>
            </div>
          ))}
        </div>
      </div>

      <Separator />

      <div>
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">By Price</p>
        <div className="space-y-2">
          {PRICE_RANGES.map(range => (
            <div key={range.value} className="flex items-center gap-2">
              <input
                type="radio"
                id={`price-${range.value}`}
                name="price"
                checked={priceRange === range.value}
                onChange={() => setPriceRange(range.value)}
                className="accent-primary"
              />
              <Label htmlFor={`price-${range.value}`} className="text-sm cursor-pointer">{range.label}</Label>
            </div>
          ))}
          {priceRange && (
            <button onClick={() => setPriceRange("")} className="text-xs text-muted-foreground hover:text-foreground underline mt-1">
              Clear price filter
            </button>
          )}
        </div>
      </div>

      <Separator />

      <Button variant="outline" size="sm" onClick={onClear} className="w-full gap-2">
        <X className="h-3.5 w-3.5" /> Clear all filters
      </Button>
    </div>
  );
}

export default function Products() {
  const [search, setSearch] = useState("");
  const [selectedConcerns, setSelectedConcerns] = useState<string[]>([]);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [priceRange, setPriceRange] = useState("");
  const [sortBy, setSortBy] = useState("popular");
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const skinTestConcern = localStorage.getItem("skinTestConcern") ?? localStorage.getItem("skin_concern");

  const apiParams: Record<string, string> = {};
  if (selectedCategories.length === 1) apiParams.category = selectedCategories[0].toLowerCase();
  if (selectedConcerns.length === 1) apiParams.concern = selectedConcerns[0].toLowerCase();

  const { data: products, isLoading, isError, refetch } = useListProducts(apiParams, {
    query: { queryKey: getListProductsQueryKey(apiParams) },
  });
  const { data: recommended } = useGetRecommendedProducts();

  const skinTestProducts = useMemo(() => {
    if (!skinTestConcern || !products) return [];
    return products.filter(p =>
      (p.concerns ?? []).some((c: string) => c.toLowerCase().includes(skinTestConcern.toLowerCase()))
    ).slice(0, 4);
  }, [products, skinTestConcern]);

  const filtered = useMemo(() => {
    let list = products ?? [];

    if (search) {
      list = list.filter(p =>
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.brand.toLowerCase().includes(search.toLowerCase())
      );
    }

    if (selectedConcerns.length > 1) {
      list = list.filter(p =>
        selectedConcerns.some(c =>
          (p.concerns ?? []).some((pc: string) => pc.toLowerCase().includes(c.toLowerCase()))
        )
      );
    }

    if (selectedCategories.length > 1) {
      list = list.filter(p =>
        selectedCategories.some(c => p.category.toLowerCase() === c.toLowerCase())
      );
    }

    if (priceRange) {
      const range = PRICE_RANGES.find(r => r.value === priceRange);
      if (range) {
        list = list.filter(p => p.price >= range.min && p.price < range.max);
      }
    }

    switch (sortBy) {
      case "price_asc":
        list = [...list].sort((a, b) => a.price - b.price);
        break;
      case "price_desc":
        list = [...list].sort((a, b) => b.price - a.price);
        break;
      case "rating":
        list = [...list].sort((a, b) => Number(b.rating) - Number(a.rating));
        break;
      case "newest":
        list = [...list].sort((a, b) => b.id - a.id);
        break;
      default:
        list = [...list].sort((a, b) => b.reviewCount - a.reviewCount);
    }

    return list;
  }, [products, search, selectedConcerns, selectedCategories, priceRange, sortBy]);

  const hasActiveFilters = selectedConcerns.length > 0 || selectedCategories.length > 0 || priceRange;

  const clearFilters = () => {
    setSelectedConcerns([]);
    setSelectedCategories([]);
    setPriceRange("");
    setSearch("");
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-bold text-foreground">All Products</h1>
            <p className="text-sm text-muted-foreground mt-1">Clinically validated, dermatologist reviewed</p>
          </div>
          <div className="flex items-center gap-3">
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-44 h-9 text-sm">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="popular">Popular</SelectItem>
                <SelectItem value="price_asc">Price: Low to High</SelectItem>
                <SelectItem value="price_desc">Price: High to Low</SelectItem>
                <SelectItem value="newest">Newest First</SelectItem>
                <SelectItem value="rating">Highest Rated</SelectItem>
              </SelectContent>
            </Select>

            <Sheet open={mobileFilterOpen} onOpenChange={setMobileFilterOpen}>
              <SheetTrigger asChild>
                <Button variant="outline" size="sm" className="gap-2 lg:hidden">
                  <SlidersHorizontal className="h-4 w-4" />
                  Filters
                  {hasActiveFilters && (
                    <span className="bg-primary text-primary-foreground text-xs rounded-full w-4 h-4 flex items-center justify-center">
                      {selectedConcerns.length + selectedCategories.length + (priceRange ? 1 : 0)}
                    </span>
                  )}
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-72 overflow-y-auto">
                <SheetHeader>
                  <SheetTitle>Filters</SheetTitle>
                </SheetHeader>
                <div className="mt-6">
                  <FilterPanel
                    selectedConcerns={selectedConcerns} setSelectedConcerns={setSelectedConcerns}
                    selectedCategories={selectedCategories} setSelectedCategories={setSelectedCategories}
                    priceRange={priceRange} setPriceRange={setPriceRange}
                    onClear={clearFilters}
                  />
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>

        {/* Based on Skin Test */}
        {skinTestConcern && skinTestProducts.length > 0 && (
          <div className="mb-8 p-5 rounded-2xl bg-gradient-to-r from-primary/5 to-primary/10 border border-primary/20">
            <div className="flex items-center gap-2 mb-4">
              <Sparkles className="h-4 w-4 text-primary" />
              <h2 className="text-sm font-semibold text-foreground">Based on Your Skin Test</h2>
              <Badge variant="outline" className="text-xs capitalize">{skinTestConcern}</Badge>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {skinTestProducts.map(p => <ProductCard key={p.id} product={p} />)}
            </div>
          </div>
        )}

        <div className="flex gap-8">
          {/* Desktop sidebar */}
          <aside className="hidden lg:block w-56 shrink-0">
            <div className="sticky top-6 bg-card border border-border rounded-xl p-5">
              <div className="flex items-center justify-between mb-5">
                <p className="font-semibold text-sm">Filters</p>
                {hasActiveFilters && (
                  <button onClick={clearFilters} className="text-xs text-primary hover:underline">Clear all</button>
                )}
              </div>
              <FilterPanel
                selectedConcerns={selectedConcerns} setSelectedConcerns={setSelectedConcerns}
                selectedCategories={selectedCategories} setSelectedCategories={setSelectedCategories}
                priceRange={priceRange} setPriceRange={setPriceRange}
                onClear={clearFilters}
              />
            </div>
          </aside>

          {/* Main content */}
          <div className="flex-1 min-w-0 space-y-6">
            {/* Search bar */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search products..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="pl-9 h-10"
              />
              {search && (
                <button onClick={() => setSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2">
                  <X className="h-4 w-4 text-muted-foreground hover:text-foreground" />
                </button>
              )}
            </div>

            {/* Active filter chips */}
            {hasActiveFilters && (
              <div className="flex flex-wrap gap-2">
                {selectedConcerns.map(c => (
                  <Badge key={c} variant="secondary" className="gap-1 pr-1 cursor-pointer" onClick={() => setSelectedConcerns(selectedConcerns.filter(x => x !== c))}>
                    {c} <X className="h-3 w-3" />
                  </Badge>
                ))}
                {selectedCategories.map(c => (
                  <Badge key={c} variant="secondary" className="gap-1 pr-1 cursor-pointer" onClick={() => setSelectedCategories(selectedCategories.filter(x => x !== c))}>
                    {c} <X className="h-3 w-3" />
                  </Badge>
                ))}
                {priceRange && (
                  <Badge variant="secondary" className="gap-1 pr-1 cursor-pointer" onClick={() => setPriceRange("")}>
                    {PRICE_RANGES.find(r => r.value === priceRange)?.label} <X className="h-3 w-3" />
                  </Badge>
                )}
              </div>
            )}

            {/* Grid */}
            {isLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="space-y-3">
                    <Skeleton className="aspect-[4/3] rounded-xl" />
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-4 w-1/2" />
                    <Skeleton className="h-4 w-1/4" />
                  </div>
                ))}
              </div>
            ) : isError ? (
              <div className="text-center py-16 space-y-3">
                <p className="text-muted-foreground">Failed to load products.</p>
                <Button variant="outline" size="sm" onClick={() => refetch()}>Try again</Button>
              </div>
            ) : filtered.length === 0 ? (
              <div className="text-center py-20 space-y-3">
                <PackageOpen className="h-12 w-12 text-muted-foreground/30 mx-auto" />
                <p className="font-medium text-foreground">No products found</p>
                <p className="text-sm text-muted-foreground">Try adjusting your filters or search term.</p>
                <Button variant="ghost" className="text-primary" onClick={clearFilters}>Clear filters</Button>
              </div>
            ) : (
              <div>
                <p className="text-xs text-muted-foreground mb-4">{filtered.length} product{filtered.length !== 1 ? "s" : ""}</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filtered.map(p => <ProductCard key={p.id} product={p} />)}
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
