"use client";

import { useState } from "react";
import { Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

type AddReviewFormProps = {
  productId: string;
  onReviewAdded: () => void;
};

export function AddReviewForm({ productId, onReviewAdded }: AddReviewFormProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [rating, setRating] = useState(0);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function handleSubmit() {
    if (rating === 0 || body.length < 10) {
      setMessage("Please provide a rating and at least 10 characters for your review.");
      return;
    }

    setIsSubmitting(true);
    setMessage(null);

    try {
      const response = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, rating, title: title || undefined, body }),
      });

      const payload = (await response.json()) as { message?: string };

      if (!response.ok) {
        setMessage(payload.message ?? "Failed to submit review.");
        return;
      }

      setIsOpen(false);
      setRating(0);
      setTitle("");
      setBody("");
      onReviewAdded();
    } catch {
      setMessage("Unable to submit review.");
    } finally {
      setIsSubmitting(false);
    }
  }

  if (!isOpen) {
    return (
      <Button
        variant="outline"
        onClick={() => setIsOpen(true)}
        className="border-accent text-accent hover:bg-accent hover:text-accent-foreground"
      >
        Write a Review
      </Button>
    );
  }

  return (
    <div className="border border-border rounded-lg p-6 mb-6">
      <h3 className="font-medium mb-4">Share Your Impression</h3>

      <div className="flex gap-1 mb-4">
        {[1, 2, 3, 4, 5].map((star) => (
          <button key={star} type="button" onClick={() => setRating(star)}>
            <Star
              className={`h-6 w-6 cursor-pointer transition-colors ${
                star <= rating ? "fill-accent text-accent" : "text-border hover:text-accent"
              }`}
            />
          </button>
        ))}
      </div>

      <Input
        placeholder="Review title (optional)"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        className="mb-3"
      />

      <Textarea
        placeholder="Tell us about your experience (min 10 characters)..."
        value={body}
        onChange={(e) => setBody(e.target.value)}
        rows={4}
        className="mb-4"
      />

      {message && <p className="text-destructive text-sm mb-3">{message}</p>}

      <div className="flex gap-3">
        <Button onClick={handleSubmit} disabled={isSubmitting} className="bg-foreground text-primary-foreground">
          {isSubmitting ? "Submitting..." : "Submit Review"}
        </Button>
        <Button variant="ghost" onClick={() => setIsOpen(false)}>
          Cancel
        </Button>
      </div>
    </div>
  );
}
