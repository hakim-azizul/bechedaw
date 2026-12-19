import type { Metadata } from "next";
import Link from "next/link";
import { PageTitle } from "@/components/dashboard/page-title";
import { Pages, readPage } from "@/components/pages";
import { ReviewCard } from "@/components/reviews/review-card";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { formatDate } from "@/lib/format";
import type { MyReview } from "@/lib/reviews";
import { apiGetPage } from "@/lib/server-api";
import { guardDashboard } from "@/lib/session";

export const metadata: Metadata = { title: "My Reviews" };

const PATH = "/dashboard/user/reviews";

// Approved sellers see the reviews of their purchases here too, with their own sidebar (Q-77).
export default async function MyReviewsPage({ searchParams }: PageProps<"/dashboard/user/reviews">) {
  await guardDashboard(PATH);
  const page = readPage((await searchParams).page);
  const { data, meta } = await apiGetPage<MyReview>(`/reviews/mine?page=${page}`);

  return (
    <>
      <PageTitle title="My Reviews" text="What you wrote about your purchases. You can review an order after it is delivered." />
      {data.length ? (
        <ul className="space-y-4">
          {data.map(({ _id, orderId, title, rating, comment, seller, createdAt }) => (
            <li key={_id}>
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
            </li>
          ))}
        </ul>
      ) : (
        <Card className="items-center py-16 text-center">
          <p className="text-muted-foreground">{page > 1 ? "No reviews found here." : "No reviews yet"}</p>
          <Button asChild>
            <Link href="/dashboard/user/orders">See your orders</Link>
          </Button>
        </Card>
      )}
      <Pages {...meta} url={(number) => `${PATH}?page=${number}`} />
    </>
  );
}
