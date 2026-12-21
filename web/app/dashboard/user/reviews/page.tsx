import { StarIcon } from "lucide-react";
import type { Metadata } from "next";
import { PageTitle } from "@/components/dashboard/page-title";
import { EmptyState } from "@/components/empty-state";
import { Pages, readPage } from "@/components/pages";
import { MyReviewCard } from "@/components/reviews/my-review-card";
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
          {data.map((review) => (
            <li key={review._id}>
              <MyReviewCard review={review} />
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState
          icon={StarIcon}
          text={page > 1 ? "No reviews found here." : "No reviews yet"}
          href="/dashboard/user/orders"
          action="See your orders"
        />
      )}
      <Pages {...meta} url={(number) => `${PATH}?page=${number}`} />
    </>
  );
}
