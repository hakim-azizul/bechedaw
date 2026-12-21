import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { PageTitle } from "@/components/dashboard/page-title";
import { LinkTabs } from "@/components/link-tabs";
import { StatusBadge } from "@/components/listings/status-badge";
import { Pages, readPage } from "@/components/pages";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { UserAvatar } from "@/components/user-avatar";
import { formatDate, formatPrice } from "@/lib/format";
import type { SellerApplication } from "@/lib/seller-application";
import { apiGetPage } from "@/lib/server-api";
import { guardDashboard } from "@/lib/session";
import { ApplicationActions } from "./application-actions";
import { SellerActions } from "./seller-actions";

export const metadata: Metadata = { title: "Manage Sellers" };

const PATH = "/dashboard/admin/sellers";
const STATUSES = { pending: "Pending", approved: "Approved", rejected: "Rejected" };

type Status = keyof typeof STATUSES;
type View = { tab: "accounts" | "applications"; status?: Status; page?: number };

export type Seller = {
  _id: string;
  name: string;
  email: string;
  profileImage: string | null;
  businessName: string | null;
  sellerStatus: Status;
  isBanned: boolean;
  createdAt: string;
  listingCount: number;
  salesCount: number;
  salesTotal: number;
  application?: { status: Status; nidOrDocument: string | null };
};

export type Application = SellerApplication & {
  user: { name: string; email: string; isBanned: boolean };
};

function viewUrl({ tab, status, page }: View) {
  return `${PATH}?tab=${tab}${status ? `&status=${status}` : ""}${page ? `&page=${page}` : ""}`;
}

export default async function ManageSellersPage({ searchParams }: PageProps<"/dashboard/admin/sellers">) {
  await guardDashboard(PATH);
  const params = await searchParams;
  const tab = params.tab === "applications" ? "applications" : "accounts";
  const status = Object.keys(STATUSES).find((value) => value === params.status) as Status | undefined;
  const view = { tab, status, page: readPage(params.page) } as const;

  return (
    <>
      <PageTitle title="Manage Sellers" text="Review applications, and see, ban and unban seller accounts." />
      <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-3">
        <LinkTabs
          label="View"
          tabs={[
            { href: viewUrl({ tab: "accounts" }), label: "Accounts", active: tab === "accounts" },
            { href: viewUrl({ tab: "applications" }), label: "Applications", active: tab === "applications" },
          ]}
        />
        <LinkTabs
          label="Status"
          tabs={[
            { href: viewUrl({ tab }), label: "All", active: !status },
            ...Object.entries(STATUSES).map(([value, label]) => ({
              href: viewUrl({ tab, status: value as Status }),
              label,
              active: status === value,
            })),
          ]}
        />
      </div>
      <Suspense key={viewUrl(view)} fallback={<Skeleton className="h-96 rounded-xl" />}>
        {tab === "accounts" ? <Accounts {...view} /> : <Applications {...view} />}
      </Suspense>
    </>
  );
}

// One page of a list. After a decision the last page can be gone; then the new last page opens.
async function loadPage<T>(path: string, view: View) {
  const query = `?page=${view.page}${view.status ? `&status=${view.status}` : ""}`;
  const result = await apiGetPage<T>(path + query);
  if (!result.data.length && result.meta.total) redirect(viewUrl({ ...view, page: result.meta.totalPages }));
  return result;
}

async function Accounts(view: View) {
  const { data, meta } = await loadPage<Seller>("/admin/sellers", view);
  if (!data.length) return <Empty text="No sellers found" />;

  return (
    <>
      <Card className="py-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="pl-4">Seller</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="hidden lg:table-cell">Listings</TableHead>
              <TableHead className="hidden lg:table-cell">Sales</TableHead>
              <TableHead className="hidden lg:table-cell">Joined</TableHead>
              <TableHead className="w-0 pr-4">
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((seller) => (
              <SellerRow key={seller._id} seller={seller} />
            ))}
          </TableBody>
        </Table>
      </Card>
      <Pages {...meta} url={(page) => viewUrl({ ...view, page })} />
    </>
  );
}

function SellerRow({ seller }: { seller: Seller }) {
  const { name, email, businessName, sellerStatus, isBanned, createdAt, application } = seller;
  const isIncomplete = application?.status === "pending" && !application.nidOrDocument;

  return (
    <TableRow>
      <TableCell className="pl-4 whitespace-normal">
        <div className="flex items-center gap-3">
          <div className="hidden sm:block">
            <UserAvatar user={seller} />
          </div>
          <div className="min-w-0 wrap-anywhere">
            <p className="font-medium">{businessName ?? name}</p>
            <p className="text-sm text-muted-foreground">
              {name} · {email}
            </p>
          </div>
        </div>
      </TableCell>
      <TableCell>
        <div className="flex flex-col items-start gap-1">
          <StatusBadge status={sellerStatus} />
          {isIncomplete && <Badge variant="outline">Incomplete</Badge>}
          {isBanned && <Badge variant="destructive">Banned</Badge>}
        </div>
      </TableCell>
      <TableCell className="hidden lg:table-cell">{seller.listingCount}</TableCell>
      <TableCell className="hidden lg:table-cell">
        {seller.salesCount} · {formatPrice(seller.salesTotal)}
      </TableCell>
      <TableCell className="hidden lg:table-cell">{formatDate(createdAt)}</TableCell>
      <TableCell className="pr-4">
        <SellerActions seller={seller} />
      </TableCell>
    </TableRow>
  );
}

async function Applications(view: View) {
  const { data, meta } = await loadPage<Application>("/seller-applications", view);
  if (!data.length) return <Empty text="No applications found" />;

  return (
    <>
      <Card className="py-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="pl-4">Applicant</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="hidden lg:table-cell">Applied</TableHead>
              <TableHead className="w-0 pr-4">
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((application) => (
              <ApplicationRow key={application._id} application={application} />
            ))}
          </TableBody>
        </Table>
      </Card>
      <Pages {...meta} url={(page) => viewUrl({ ...view, page })} />
    </>
  );
}

function ApplicationRow({ application }: { application: Application }) {
  const { user, businessName, businessDescription, status, nidOrDocument, rejectionReason, createdAt } = application;

  return (
    <TableRow>
      <TableCell className="space-y-0.5 pl-4 whitespace-normal wrap-anywhere">
        <p className="font-medium">{businessName}</p>
        <p className="text-sm text-muted-foreground">
          {user.name} · {user.email}
        </p>
        {businessDescription && <p className="text-sm">{businessDescription}</p>}
        {status === "rejected" && <p className="text-sm text-destructive">Reason: {rejectionReason}</p>}
      </TableCell>
      <TableCell>
        <div className="flex flex-col items-start gap-1">
          <StatusBadge status={status} />
          {status === "pending" && !nidOrDocument && <Badge variant="outline">Incomplete</Badge>}
          {user.isBanned && <Badge variant="destructive">Banned</Badge>}
        </div>
      </TableCell>
      <TableCell className="hidden lg:table-cell">{formatDate(createdAt)}</TableCell>
      <TableCell className="pr-4">
        <ApplicationActions application={application} />
      </TableCell>
    </TableRow>
  );
}

function Empty({ text }: { text: string }) {
  return <Card className="items-center py-16 text-muted-foreground">{text}</Card>;
}
