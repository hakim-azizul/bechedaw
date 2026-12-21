import { StarIcon } from "lucide-react";
import type { Metadata } from "next";
import { PageTitle } from "@/components/dashboard/page-title";
import { EmptyState } from "@/components/empty-state";
import { ListToolbar } from "@/components/list-toolbar";
import { Pages, readPage } from "@/components/pages";
import { MyReviewCard } from "@/components/reviews/my-review-card";
import { LIST_SORTS, readParams } from "@/lib/list";
import { filtersUrl } from "@/lib/listings";
import type { MyReview } from "@/lib/reviews";
import { apiGetPage } from "@/lib/server-api";
import { guardDashboard } from "@/lib/session";

export const metadata: Metadata = { title: "My Reviews" };

const PATH = "/dashboard/user/reviews";

// Approved sellers see the reviews of their purchases here too, with their own sidebar (Q-77).
export default async function MyReviewsPage({ searchParams }: PageProps<"/dashboard/user/reviews">) {
  await guardDashboard(PATH);
  const filters = readParams(await searchParams, ["sort", "page"]);
  const page = readPage(filters.page);
  const { data, meta } = await apiGetPage<MyReview>(filtersUrl("/reviews/mine", filters));

  return (
    <>
      <PageTitle title="My Reviews" text="What you wrote about your purchases. You can review an order after it is delivered." />
      <ListToolbar path={PATH} values={filters} sorts={LIST_SORTS.rating} />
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
      <Pages {...meta} url={(number) => filtersUrl(PATH, { ...filters, page: String(number) })} />
    </>
  );
}
