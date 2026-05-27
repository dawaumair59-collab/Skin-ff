import { useState } from "react";
import { useListProducts, useGetRecommendedProducts, getListProductsQueryKey } from "@workspace/api-client-react";
import { Navbar } from "@/components/Navbar";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "wouter";
import { Search, Star, Sparkles, SlidersHorizontal } from "lucide-react";

const CATEGORIES = ["All", "Cleanser", "Moisturizer", "Serum", "Sunscreen", "Toner", "Treatment", "Eye cream"];
const SKIN_TYPES = ["All", "oily", "dry", "combination", "normal", "sensitive"];

function ProductCard({ product }: { product: any }) {
  return (
    <Link to={`/products/${product.id}`} data-testid={`card-product-${product.id}`}>
      <Card className="overflow-hidden hover:shadow-md transition-all duration-200 cursor-pointer group h-full">
        <div className="relative aspect-[4/3] bg-muted overflow-hidden">
          <img
            src={product.imageUrl}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            onError={e => { (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1556228578-8c89e6adf883?w=400&q=80"; }}
          />
        </div>
        <CardContent className="p-4 space-y-2">
          <div className="flex items-start justify-between gap-2">
            <div className="flex-1 min-w-0">
              <p className="text-xs text-muted-foreground truncate">{product.brand}</p>
              <p className="font-medium text-sm text-foreground line-clamp-2 leading-tight" data-testid={`text-product-name-${product.id}`}>
                {product.name}
              </p>
            </div>
            <Badge variant="outline" className="text-xs shrink-0">{product.category}</Badge>
          </div>
          <div className="flex items-center gap-1">
            <Star className="h-3 w-3 fill-primary/70 text-primary/70" />
            <span className="text-xs font-medium">{product.rating.toFixed(1)}</span>
            <span className="text-xs text-muted-foreground">({product.reviewCount})</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-base font-semibold text-foreground" data-testid={`text-product-price-${product.id}`}>
              ${product.price.toFixed(2)}
            </span>
            <div className="flex gap-1 flex-wrap justify-end">
              {(product.skinTypes ?? []).slice(0, 2).map((st: string) => (
                <Badge key={st} variant="secondary" className="text-xs capitalize py-0">{st}</Badge>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}

export default function Products() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [skinType, setSkinType] = useState("All");
  const [showFilters, setShowFilters] = useState(false);

  const params = {
    ...(category !== "All" ? { category: category.toLowerCase() } : {}),
    ...(skinType !== "All" ? { skinType } : {}),
  };

  const { data: products, isLoading } = useListProducts(params, {
    query: { queryKey: getListProductsQueryKey(params) }
  });

  const { data: recommended } = useGetRecommendedProducts();

  const filtered = (products ?? []).filter(p =>
    search === "" ||
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.brand.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold text-foreground">Skincare products</h1>
            <p className="text-sm text-muted-foreground mt-1">Clinically validated, dermatologist reviewed</p>
          </div>
          <Button variant="outline" size="sm" className="gap-2 self-start" onClick={() => setShowFilters(v => !v)}>
            <SlidersHorizontal className="h-4 w-4" /> Filters
          </Button>
        </div>

        {/* Recommended */}
        {recommended && recommended.length > 0 && (
          <div>
            <div className="flex items-center gap-2 mb-4">
              <Sparkles className="h-4 w-4 text-primary" />
              <h2 className="text-sm font-semibold text-foreground">Recommended for you</h2>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
              {recommended.slice(0, 5).map(p => <ProductCard key={p.id} product={p} />)}
            </div>
          </div>
        )}

        {/* Filters */}
        <div className="space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search products or brands..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="pl-9"
              data-testid="input-search-products"
            />
          </div>

          {showFilters && (
            <div className="space-y-3 p-4 bg-muted/40 rounded-xl border border-border/60">
              <div>
                <p className="text-xs font-medium text-muted-foreground mb-2">Category</p>
                <div className="flex flex-wrap gap-2">
                  {CATEGORIES.map(cat => (
                    <button
                      key={cat}
                      onClick={() => setCategory(cat)}
                      data-testid={`filter-category-${cat.toLowerCase()}`}
                      className={`px-3 py-1 rounded-full text-xs font-medium border transition-all ${
                        category === cat
                          ? "bg-primary text-primary-foreground border-primary"
                          : "bg-card border-border text-foreground hover:border-primary/50"
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-xs font-medium text-muted-foreground mb-2">Skin type</p>
                <div className="flex flex-wrap gap-2">
                  {SKIN_TYPES.map(st => (
                    <button
                      key={st}
                      onClick={() => setSkinType(st)}
                      data-testid={`filter-skin-${st}`}
                      className={`px-3 py-1 rounded-full text-xs font-medium border transition-all capitalize ${
                        skinType === st
                          ? "bg-primary text-primary-foreground border-primary"
                          : "bg-card border-border text-foreground hover:border-primary/50"
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Product grid */}
        {isLoading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {[...Array(10)].map((_, i) => <Skeleton key={i} className="h-64 rounded-xl" />)}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-muted-foreground">No products match your search.</p>
            <Button variant="ghost" className="mt-2 text-primary" onClick={() => { setSearch(""); setCategory("All"); setSkinType("All"); }}>
              Clear filters
            </Button>
          </div>
        ) : (
          <div>
            <p className="text-xs text-muted-foreground mb-4">{filtered.length} products</p>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
              {filtered.map(p => <ProductCard key={p.id} product={p} />)}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
