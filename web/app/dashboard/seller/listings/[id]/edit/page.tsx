import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageTitle } from "@/components/dashboard/page-title";
import { ListingForm } from "@/components/listings/listing-form";
import { Card, CardContent } from "@/components/ui/card";
import { getCategories } from "@/lib/categories";
import { getListing, type ListingDetails } from "@/lib/listing-details";
import { guardDashboard } from "@/lib/session";

export const metadata: Metadata = { title: "Edit Listing" };

export default async function EditListingPage({ params }: PageProps<"/dashboard/seller/listings/[id]/edit">) {
  const { id } = await params;
  const { user } = await guardDashboard(`/dashboard/seller/listings/${id}/edit`);

  const listing = await getListing(id);
  if (listing?.seller._id !== user.id) notFound();

  const active = await getCategories({ activeOnly: true });
  // The current category may be inactive by now. The listing can still keep it.
  const categories = active.some(({ _id }) => _id === listing.category._id) ? active : [listing.category, ...active];

  return (
    <>
      <PageTitle title="Edit Listing" text={explain(listing)} />
      {listing.status !== "sold" && (
        <Card>
          <CardContent>
            <ListingForm listing={listing} categories={categories} />
          </CardContent>
        </Card>
      )}
    </>
  );
}

// What the API will accept (docs/api/listings.md, API-LISTING-05).
function explain({ status, isReserved, rejectionReason }: ListingDetails) {
  if (status === "sold") return "This listing is sold, so it can no longer be changed.";
  if (isReserved) return "A buyer is paying for this listing right now. Until that is done, you can only change the location.";
  if (status === "rejected") return `Rejected: ${rejectionReason} Saving sends the listing in for approval again.`;
  if (status === "approved") {
    return "A new price or location is live at once. Any other change needs a new approval, and buyers cannot see the listing until then.";
  }
  return "This listing is waiting for approval.";
}
