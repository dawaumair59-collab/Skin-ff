import { useState } from "react";
import {
  useGetProduct, getGetProductQueryKey,
  useListProductReviews, getListProductReviewsQueryKey,
  useCreateReview, useAddToCart,
  getGetCartQueryKey,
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
import { Link, useParams } from "wouter";
import { ArrowLeft, Star, ShieldCheck, Leaf, ShoppingCart, Truck, RotateCcw, MessageSquare, CheckCircle2 } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { useToast } from "@/hooks/use-toast";

function formatPrice(price: number) {
  return `₹${price.toLocaleString("en-IN")}`;
}

function StarPicker({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  const [hover, setHover] = useState(0);
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map(n => (
        <button key={n} type="button" onClick={() => onChange(n)}
          onMouseEnter={() => setHover(n)} onMouseLeave={() => setHover(0)}>
          <Star className={`h-6 w-6 transition-colors ${n <= (hover || value) ? "fill-primary text-primary" : "fill-muted text-muted"}`} />
        </button>
      ))}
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

  const { data: product, isLoading } = useGetProduct(id, {
    query: { enabled: id > 0, queryKey: getGetProductQueryKey(id) }
  });
  const { data: reviews } = useListProductReviews(id, {
    query: { enabled: id > 0, queryKey: getListProductReviewsQueryKey(id) }
  });

  const addToCart = useAddToCart();
  const createReview = useCreateReview();

  const handleAddToCart = () => {
    addToCart.mutate(
      { data: { productId: id, quantity: 1 } },
      {
        onSuccess: () => {
          qc.invalidateQueries({ queryKey: getGetCartQueryKey() });
          toast({ title: "Added to cart", description: product?.name });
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
          toast({ title: "Review submitted", description: "Thank you for your feedback!" });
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
          <Link to="/shop"><Button className="mt-4">Browse products</Button></Link>
        </main>
      </div>
    );
  }

  const avgRating = reviews && reviews.length > 0
    ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length
    : product.rating;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Link to="/shop">
          <Button variant="ghost" size="sm" className="gap-2 text-muted-foreground mb-6 -ml-2">
            <ArrowLeft className="h-4 w-4" /> Back to shop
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
              <div className="flex items-center gap-0.5">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className={`h-4 w-4 ${i < Math.round(Number(avgRating)) ? "fill-primary/70 text-primary/70" : "fill-muted text-muted"}`} />
                ))}
              </div>
              <span className="text-sm font-medium">{Number(avgRating).toFixed(1)}</span>
              <span className="text-sm text-muted-foreground">({product.reviewCount} reviews)</span>
            </div>

            <div className="flex items-end gap-3" data-testid="text-product-price">
              <span className="text-3xl font-bold text-foreground">{formatPrice(product.price)}</span>
              {product.originalPrice && Number(product.originalPrice) > Number(product.price) && (
                <>
                  <span className="text-lg text-muted-foreground line-through">{formatPrice(Number(product.originalPrice))}</span>
                  <Badge className="bg-green-600 text-white border-0 text-xs">
                    {Math.round(((Number(product.originalPrice) - Number(product.price)) / Number(product.originalPrice)) * 100)}% off
                  </Badge>
                </>
              )}
            </div>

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

            {/* Add to cart */}
            <div className="flex gap-3 pt-2">
              <Button className="flex-1 gap-2" onClick={handleAddToCart} disabled={addToCart.isPending} data-testid="button-add-to-cart">
                <ShoppingCart className="h-4 w-4" />
                {addToCart.isPending ? "Adding..." : "Add to cart"}
              </Button>
              <Link to="/cart">
                <Button variant="outline" size="icon">
                  <ShoppingCart className="h-4 w-4" />
                </Button>
              </Link>
            </div>

            {/* Trust signals */}
            <div className="grid grid-cols-3 gap-2 text-xs text-muted-foreground">
              <div className="flex flex-col items-center gap-1 bg-muted/30 rounded-lg p-2 text-center">
                <ShieldCheck className="h-4 w-4 text-primary" />
                <span>Dermatologist verified</span>
              </div>
              <div className="flex flex-col items-center gap-1 bg-muted/30 rounded-lg p-2 text-center">
                <Truck className="h-4 w-4 text-primary" />
                <span>Free delivery ₹499+</span>
              </div>
              <div className="flex flex-col items-center gap-1 bg-muted/30 rounded-lg p-2 text-center">
                <RotateCcw className="h-4 w-4 text-primary" />
                <span>7-day returns</span>
              </div>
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

        {/* Reviews */}
        <div className="mt-12 border-t border-border pt-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-semibold text-foreground flex items-center gap-2">
              <MessageSquare className="h-4 w-4 text-primary" /> Customer reviews
              {reviews && reviews.length > 0 && (
                <span className="text-sm font-normal text-muted-foreground">({reviews.length})</span>
              )}
            </h2>
            <Button variant="outline" size="sm" className="gap-2" onClick={() => setShowReviewDialog(true)} data-testid="button-write-review">
              <Star className="h-3.5 w-3.5" /> Write a review
            </Button>
          </div>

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
              {reviews.map(review => (
                <Card key={review.id} data-testid={`review-${review.id}`}>
                  <CardContent className="p-4 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-sm text-foreground">{review.userName}</span>
                          {review.isVerified && (
                            <span className="flex items-center gap-0.5 text-xs text-green-600 font-medium">
                              <CheckCircle2 className="h-3 w-3" /> Verified purchase
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-1 mt-0.5">
                          {[...Array(5)].map((_, i) => (
                            <Star key={i} className={`h-3 w-3 ${i < review.rating ? "fill-primary text-primary" : "fill-muted text-muted"}`} />
                          ))}
                        </div>
                      </div>
                      <span className="text-xs text-muted-foreground flex-shrink-0">
                        {format(new Date(review.createdAt), "d MMM yyyy")}
                      </span>
                    </div>
                    <p className="text-sm text-foreground leading-relaxed">{review.comment}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </main>

      {/* Review Dialog */}
      <Dialog open={showReviewDialog} onOpenChange={setShowReviewDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Write a review</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label className="text-sm font-medium mb-2 block">Your rating</Label>
              <StarPicker value={reviewRating} onChange={setReviewRating} />
            </div>
            <div>
              <Label className="text-sm font-medium mb-2 block">Your review</Label>
              <Textarea
                placeholder="Share your experience with this product — skin type, results, how long you've used it..."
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
              {createReview.isPending ? "Submitting..." : "Submit review"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
