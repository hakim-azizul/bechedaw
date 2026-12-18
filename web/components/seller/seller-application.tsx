import Link from "next/link";
import { StatusBadge } from "@/components/listings/status-badge";
import { ApplicationForm } from "@/components/seller/application-form";
import { DocumentForm } from "@/components/seller/document-form";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { getMyApplication, type SellerApplication as Application } from "@/lib/seller-application";

// The application form or the status of the application. Buyers see it on "Become a Seller",
// pending and rejected sellers on their dashboard.
export async function SellerApplication() {
  const application = await getMyApplication();

  return (
    <Card className="w-full max-w-2xl">
      <CardContent className="space-y-6">
        {application && <Status application={application} />}
        {application?.status === "pending" ? (
          !application.nidOrDocument && <DocumentForm applicationId={application._id} />
        ) : (
          <ApplicationForm previous={application ?? undefined} />
        )}
        {application && (
          <Button asChild variant="link" className="px-0">
            <Link href="/dashboard/user">Go to my buyer dashboard</Link>
          </Button>
        )}
      </CardContent>
    </Card>
  );
}

function Status({ application }: { application: Application }) {
  const { status, businessName, nidOrDocument, rejectionReason } = application;

  return (
    <div className="space-y-2">
      <StatusBadge status={status} />
      <h2 className="text-xl wrap-anywhere">{businessName}</h2>
      {status === "pending" && (
        <p>
          {nidOrDocument
            ? "We have your document and are reviewing your application."
            : "We still need your identity document before we can approve you."}{" "}
          Until then you can use everything a buyer can.
        </p>
      )}
      {status === "rejected" && (
        <>
          <p className="text-destructive wrap-anywhere">Reason: {rejectionReason}</p>
          <p>You can apply again below. You can still use everything a buyer can.</p>
        </>
      )}
    </div>
  );
}
