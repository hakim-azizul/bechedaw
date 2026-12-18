import type { Metadata } from "next";
import { PageTitle } from "@/components/dashboard/page-title";
import { ListingForm } from "@/components/listings/listing-form";
import { Card, CardContent } from "@/components/ui/card";
import { getCategories } from "@/lib/categories";
import { guardDashboard } from "@/lib/session";

export const metadata: Metadata = { title: "Create Listing" };

export default async function CreateListingPage() {
  await guardDashboard("/dashboard/seller/listings/create");

  return (
    <>
      <PageTitle title="Create Listing" text="Our team checks every listing before buyers can see it." />
      <Card>
        <CardContent>
          <ListingForm categories={await getCategories({ activeOnly: true })} />
        </CardContent>
      </Card>
    </>
  );
}
