import { useGetProduct, getGetProductQueryKey } from "@workspace/api-client-react";
import { Navbar } from "@/components/Navbar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Link, useParams } from "wouter";
import { ArrowLeft, Star, ShieldCheck, Leaf } from "lucide-react";

export default function ProductDetail() {
  const params = useParams<{ id: string }>();
  const id = parseInt(params.id ?? "0", 10);

  const { data: product, isLoading } = useGetProduct(id, {
    query: { enabled: id > 0, queryKey: getGetProductQueryKey(id) }
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid md:grid-cols-2 gap-10">
            <Skeleton className="aspect-square rounded-2xl" />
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
        <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
          <p className="text-muted-foreground">Product not found.</p>
          <Link to="/products"><Button className="mt-4">Browse products</Button></Link>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Link to="/products">
          <Button variant="ghost" size="sm" className="gap-2 text-muted-foreground mb-6 -ml-2">
            <ArrowLeft className="h-4 w-4" /> All products
          </Button>
        </Link>

        <div className="grid md:grid-cols-2 gap-10">
          {/* Image */}
          <div className="aspect-square bg-muted rounded-2xl overflow-hidden">
            <img
              src={product.imageUrl}
              alt={product.name}
              className="w-full h-full object-cover"
              onError={e => { (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1556228578-8c89e6adf883?w=600&q=80"; }}
            />
          </div>

          {/* Details */}
          <div className="space-y-5">
            <div>
              <p className="text-sm text-muted-foreground font-medium">{product.brand}</p>
              <h1 className="font-serif text-3xl font-normal text-foreground mt-1" data-testid="text-product-name">
                {product.name}
              </h1>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className={`h-4 w-4 ${i < Math.round(product.rating) ? "fill-primary/70 text-primary/70" : "fill-muted text-muted"}`} />
                ))}
              </div>
              <span className="text-sm font-medium">{product.rating.toFixed(1)}</span>
              <span className="text-sm text-muted-foreground">({product.reviewCount} reviews)</span>
            </div>

            <p className="text-2xl font-bold text-foreground" data-testid="text-product-price">
              ${product.price.toFixed(2)}
            </p>

            <p className="text-sm text-muted-foreground leading-relaxed">{product.description}</p>

            <div className="space-y-3">
              <div>
                <p className="text-xs font-medium text-muted-foreground mb-2">Best for</p>
                <div className="flex flex-wrap gap-2">
                  {(product.skinTypes ?? []).map((st: string) => (
                    <Badge key={st} variant="secondary" className="capitalize">{st} skin</Badge>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-xs font-medium text-muted-foreground mb-2">Concerns addressed</p>
                <div className="flex flex-wrap gap-2">
                  {(product.concerns ?? []).map((c: string) => (
                    <Badge key={c} variant="outline" className="capitalize">{c}</Badge>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 text-xs text-muted-foreground bg-muted/50 rounded-lg p-3">
              <ShieldCheck className="h-4 w-4 text-primary flex-shrink-0" />
              Dermatologist reviewed · Clinically validated ingredients
            </div>
          </div>
        </div>

        {/* Ingredients */}
        {product.ingredients && product.ingredients.length > 0 && (
          <div className="mt-12 border-t border-border pt-8">
            <h2 className="font-semibold text-foreground mb-4 flex items-center gap-2">
              <Leaf className="h-4 w-4 text-primary" /> Key ingredients
            </h2>
            <div className="flex flex-wrap gap-2">
              {product.ingredients.map((ing: string) => (
                <span key={ing} className="text-xs bg-muted/60 border border-border/60 rounded-full px-3 py-1 text-foreground">
                  {ing}
                </span>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
