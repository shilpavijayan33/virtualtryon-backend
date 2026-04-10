"use client";

import { useEffect, useState } from "react";
import { Star } from "lucide-react";
import { AddReviewForm } from "./add-review-form";

type Review = {
  id: string;
  rating: number;
  title: string | null;
  body: string;
  isVerified: boolean;
  createdAt: string;
  user: { fullName: string };
};

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={`h-4 w-4 ${star <= rating ? "fill-accent text-accent" : "text-border"}`}
        />
      ))}
    </div>
  );
}

export function ProductReviews({ productId }: { productId: string }) {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchReviews = async () => {
    try {
      const response = await fetch(`/api/reviews?productId=${productId}`, { cache: "no-store" });
      if (response.ok) {
        const data = (await response.json()) as Review[];
        setReviews(data);
      }
    } catch {
      // silent fail
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, [productId]);

  return (
    <section className="mt-16">
      <div className="flex items-end justify-between mb-8">
        <div>
          <p className="text-accent text-xs tracking-[0.3em] uppercase mb-2">Customer Voices</p>
          <h2 className="font-serif text-2xl font-semibold">Verified Impressions</h2>
        </div>
      </div>

      <AddReviewForm productId={productId} onReviewAdded={fetchReviews} />

      {isLoading ? (
        <p className="text-muted-foreground">Loading reviews...</p>
      ) : reviews.length === 0 ? (
        <p className="text-muted-foreground">No reviews yet. Be the first to share your impression.</p>
      ) : (
        <div className="grid gap-6 mt-8">
          {reviews.map((review) => (
            <div key={review.id} className="border border-border rounded-lg p-6">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <StarRating rating={review.rating} />
                  {review.isVerified && (
                    <span className="text-xs text-success font-medium">Verified Purchase</span>
                  )}
                </div>
                <span className="text-xs text-muted-foreground">
                  {new Date(review.createdAt).toLocaleDateString()}
                </span>
              </div>
              {review.title && <h4 className="font-medium mb-1">{review.title}</h4>}
              <p className="text-sm text-muted-foreground leading-relaxed">{review.body}</p>
              <p className="text-xs text-muted-foreground mt-3">— {review.user.fullName}</p>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
