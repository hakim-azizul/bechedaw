import Link from "next/link";
import { ReviewCard } from "@/components/reviews/review-card";
import { formatDate } from "@/lib/format";
import type { MyReview } from "@/lib/reviews";

// A review that the logged-in user wrote, with a link to its order.
export function MyReviewCard({ review }: { review: MyReview }) {
  const { orderId, title, rating, comment, seller, createdAt } = review;
  return (
    <ReviewCard rating={rating} comment={comment}>
      <Link
        href={`/dashboard/user/orders/${orderId}`}
        className="font-medium text-foreground underline-offset-4 hover:underline"
      >
        {title}
      </Link>
      <p>
        Sold by {seller.name} · {formatDate(createdAt)}
      </p>
    </ReviewCard>
  );
}
