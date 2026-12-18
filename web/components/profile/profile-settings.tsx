import { Suspense } from "react";
import { PageTitle } from "@/components/dashboard/page-title";
import { ProfileForm, type Profile } from "@/components/profile/profile-form";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { apiGet } from "@/lib/server-api";

// Content of the profile page in all three dashboards.
export function ProfileSettings() {
  return (
    <>
      <PageTitle title="Profile" text="View and update your details." />
      <Card className="w-full max-w-2xl">
        <CardContent>
          <Suspense fallback={<LoadingForm />}>
            <LoadedForm />
          </Suspense>
        </CardContent>
      </Card>
    </>
  );
}

async function LoadedForm() {
  return <ProfileForm profile={await apiGet<Profile>("/users/me")} />;
}

function LoadingForm() {
  return (
    <div className="space-y-6">
      <Skeleton className="size-14 rounded-full" />
      {Array.from({ length: 4 }, (_, index) => (
        <div key={index} className="space-y-3">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-10" />
        </div>
      ))}
    </div>
  );
}
