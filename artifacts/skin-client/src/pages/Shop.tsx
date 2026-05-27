import { useState } from "react";
import { useListProducts, useListKits, useGetRecommendedProducts, useAddToCart, getListProductsQueryKey, getListKitsQueryKey } from "@workspace/api-client-react";
import { Navbar } from "@/components/Navbar";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "wouter";
import { Search, Star, Sparkles, SlidersHorizontal, ShoppingCart, Package, Tag, ChevronRight } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { getGetCartQueryKey } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";

const CATEGORIES = ["All", "Cleanser", "Moisturizer", "Serum", "Sunscreen", "Toner", "Treatment", "Eye cream"];
const SKIN_TYPES = ["All", "oily", "dry", "combination", "normal", "sensitive"];

function formatPrice(price: number) {
  return `₹${price.toLocaleString("en-IN")}`;
}

function DiscountBadge({ price, originalPrice }: { price: number; originalPrice?: number | null }) {
  if (!originalPrice || originalPrice <= price) return null;
  const pct = Math.round(((originalPrice - price) / originalPrice) * 100);
  return (
    <Badge className="text-xs bg-green-600 hover:bg-green-600 text-white border-0 absolute top-2 right-2">
      {pct}% off
    </Badge>
  );
}

function KitCard({ kit }: { kit: any }) {
  const qc = useQueryClient();
  const addToCart = useAddToCart();
  const { toast } = useToast();

  const handleAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    addToCart.mutate(
      { data: { kitId: kit.id, quantity: 1 } },
      {
        onSuccess: () => {
          qc.invalidateQueries({ queryKey: getGetCartQueryKey() });
          toast({ title: "Kit added to cart", description: kit.name });
        },
      }
    );
  };

  return (
    <Card className="overflow-hidden group hover:shadow-lg transition-all duration-200 border-primary/20 bg-gradient-to-br from-primary/3 to-accent/10" data-testid={`card-kit-${kit.id}`}>
      <div className="relative aspect-[4/3] bg-primary/8 overflow-hidden">
        <img
          src={kit.imageUrl}
          alt={kit.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          onError={e => { (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1556228578-8c89e6adf883?w=400&q=80"; }}
        />
        <DiscountBadge price={kit.price} originalPrice={kit.originalPrice} />
        <div className="absolute top-2 left-2">
          <Badge className="text-xs bg-primary text-primary-foreground border-0 gap-1">
            <Package className="h-2.5 w-2.5" /> Kit
          </Badge>
        </div>
      </div>
      <CardContent className="p-4 space-y-3">
        <div>
          <Badge variant="outline" className="text-xs capitalize mb-1.5">{kit.concern}</Badge>
          <h3 className="font-semibold text-sm text-foreground leading-snug">{kit.name}</h3>
          <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{kit.description}</p>
        </div>
        <div className="flex items-center gap-1.5 flex-wrap">
          {(kit.products ?? []).slice(0, 3).map((p: any) => (
            <span key={p.id} className="text-xs bg-muted/60 border border-border/60 rounded-full px-2 py-0.5">{p.name}</span>
          ))}
          {(kit.products ?? []).length > 3 && (
            <span className="text-xs text-muted-foreground">+{kit.products.length - 3} more</span>
          )}
        </div>
        <div className="flex items-center justify-between">
          <div>
            <span className="text-lg font-bold text-foreground">{formatPrice(kit.price)}</span>
            {kit.originalPrice && kit.originalPrice > kit.price && (
              <span className="text-xs text-muted-foreground line-through ml-1.5">{formatPrice(kit.originalPrice)}</span>
            )}
          </div>
          <Button size="sm" className="gap-1.5 text-xs" onClick={handleAdd} disabled={addToCart.isPending} data-testid={`button-add-kit-${kit.id}`}>
            <ShoppingCart className="h-3 w-3" /> Add kit
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

function ProductCard({ product }: { product: any }) {
  const qc = useQueryClient();
  const addToCart = useAddToCart();
  const { toast } = useToast();

  const handleAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    addToCart.mutate(
      { data: { productId: product.id, quantity: 1 } },
      {
        onSuccess: () => {
          qc.invalidateQueries({ queryKey: getGetCartQueryKey() });
          toast({ title: "Added to cart", description: product.name });
        },
      }
    );
  };

  return (
    <Card className="overflow-hidden hover:shadow-md transition-all duration-200 cursor-pointer group h-full" data-testid={`card-product-${product.id}`}>
      <Link to={`/products/${product.id}`} className="block">
        <div className="relative aspect-[4/3] bg-muted overflow-hidden">
          <img
            src={product.imageUrl}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            onError={e => { (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1556228578-8c89e6adf883?w=400&q=80"; }}
          />
          <DiscountBadge price={product.price} originalPrice={product.originalPrice} />
        </div>
        <CardContent className="p-4 space-y-2">
          <div>
            <p className="text-xs text-muted-foreground truncate">{product.brand}</p>
            <p className="font-medium text-sm text-foreground line-clamp-2 leading-tight">{product.name}</p>
          </div>
          <div className="flex items-center gap-1">
            <Star className="h-3 w-3 fill-primary/70 text-primary/70" />
            <span className="text-xs font-medium">{product.rating.toFixed(1)}</span>
            <span className="text-xs text-muted-foreground">({product.reviewCount})</span>
          </div>
        </CardContent>
      </Link>
      <CardContent className="px-4 pb-4 pt-0">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-base font-bold text-foreground">{formatPrice(product.price)}</span>
            {product.originalPrice && product.originalPrice > product.price && (
              <span className="text-xs text-muted-foreground line-through ml-1.5">{formatPrice(product.originalPrice)}</span>
            )}
          </div>
          <Button size="sm" variant="outline" className="gap-1.5 text-xs h-7" onClick={handleAdd} disabled={addToCart.isPending} data-testid={`button-add-product-${product.id}`}>
            <ShoppingCart className="h-3 w-3" /> Add
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

export default function Shop() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [skinType, setSkinType] = useState("All");
  const [showFilters, setShowFilters] = useState(false);
  const [activeTab, setActiveTab] = useState<"products" | "kits">("products");

  const params = {
    ...(category !== "All" ? { category: category.toLowerCase() } : {}),
    ...(skinType !== "All" ? { skinType } : {}),
  };

  const { data: products, isLoading: productsLoading } = useListProducts(params, {
    query: { queryKey: getListProductsQueryKey(params) }
  });
  const { data: kits, isLoading: kitsLoading } = useListKits({ query: { queryKey: getListKitsQueryKey() } });
  const { data: recommended } = useGetRecommendedProducts();

  const filteredProducts = (products ?? []).filter(p =>
    search === "" ||
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.brand.toLowerCase().includes(search.toLowerCase())
  );

  const filteredKits = (kits ?? []).filter(k =>
    search === "" || k.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold text-foreground">Shop skincare</h1>
            <p className="text-sm text-muted-foreground mt-1">Clinically validated, dermatologist reviewed — priced for India</p>
          </div>
          <Link to="/cart">
            <Button variant="outline" size="sm" className="gap-2 self-start" data-testid="link-cart">
              <ShoppingCart className="h-4 w-4" /> View cart
            </Button>
          </Link>
        </div>

        {/* Kits banner */}
        {kits && kits.length > 0 && (
          <div className="bg-gradient-to-r from-primary/8 to-accent/20 border border-primary/20 rounded-2xl p-6">
            <div className="flex items-center gap-2 mb-1">
              <Package className="h-4 w-4 text-primary" />
              <h2 className="text-sm font-semibold text-foreground">Curated skincare kits</h2>
            </div>
            <p className="text-xs text-muted-foreground mb-4">Everything your skin needs, bundled and discounted. Matched to your specific concerns.</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {kits.map(kit => <KitCard key={kit.id} kit={kit} />)}
            </div>
          </div>
        )}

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

        {/* Search and filter */}
        <div className="space-y-4">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search products or brands..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="pl-9"
                data-testid="input-search-products"
              />
            </div>
            <Button variant="outline" size="sm" className="gap-2 px-3" onClick={() => setShowFilters(v => !v)}>
              <SlidersHorizontal className="h-4 w-4" />
            </Button>
          </div>

          {showFilters && (
            <div className="space-y-3 p-4 bg-muted/40 rounded-xl border border-border/60">
              <div>
                <p className="text-xs font-medium text-muted-foreground mb-2">Category</p>
                <div className="flex flex-wrap gap-2">
                  {CATEGORIES.map(cat => (
                    <button key={cat} onClick={() => setCategory(cat)}
                      className={`px-3 py-1 rounded-full text-xs font-medium border transition-all ${category === cat ? "bg-primary text-primary-foreground border-primary" : "bg-card border-border text-foreground hover:border-primary/50"}`}>
                      {cat}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-xs font-medium text-muted-foreground mb-2">Skin type</p>
                <div className="flex flex-wrap gap-2">
                  {SKIN_TYPES.map(st => (
                    <button key={st} onClick={() => setSkinType(st)}
                      className={`px-3 py-1 rounded-full text-xs font-medium border capitalize transition-all ${skinType === st ? "bg-primary text-primary-foreground border-primary" : "bg-card border-border text-foreground hover:border-primary/50"}`}>
                      {st}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* All products */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-foreground">All products</h2>
            <span className="text-xs text-muted-foreground">{filteredProducts.length} products</span>
          </div>
          {productsLoading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
              {[...Array(10)].map((_, i) => <Skeleton key={i} className="h-72 rounded-xl" />)}
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground">No products match your search.</p>
              <Button variant="ghost" className="mt-2 text-primary" onClick={() => { setSearch(""); setCategory("All"); setSkinType("All"); }}>
                Clear filters
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
              {filteredProducts.map(p => <ProductCard key={p.id} product={p} />)}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
