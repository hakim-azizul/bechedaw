import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { PageTitle } from "@/components/dashboard/page-title";
import { EmptyState } from "@/components/empty-state";
import { ListToolbar } from "@/components/list-toolbar";
import { Pages } from "@/components/pages";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { UserAvatar } from "@/components/user-avatar";
import { formatDate } from "@/lib/format";
import { LIST_SORTS, readParams } from "@/lib/list";
import { filtersUrl } from "@/lib/listings";
import { apiGetPage } from "@/lib/server-api";
import { guardDashboard } from "@/lib/session";
import { UserActions } from "./user-actions";

export const metadata: Metadata = { title: "Manage Users" };

const PATH = "/dashboard/admin/users";

export type User = {
  _id: string;
  name: string;
  email: string;
  profileImage: string | null;
  phone: string | null;
  address: string | null;
  isBanned: boolean;
  banReason: string | null;
  createdAt: string;
};

export default async function ManageUsersPage({ searchParams }: PageProps<"/dashboard/admin/users">) {
  await guardDashboard(PATH);
  const filters = readParams(await searchParams, ["q", "sort", "page"]);

  return (
    <>
      <PageTitle title="Manage Users" text="Every buyer account. Sellers are in Manage Sellers." />
      <ListToolbar path={PATH} values={filters} search="Search name or email" sorts={LIST_SORTS.users} />
      <Suspense key={JSON.stringify(filters)} fallback={<Skeleton className="h-96 rounded-xl" />}>
        <Users filters={filters} />
      </Suspense>
    </>
  );
}

async function Users({ filters }: { filters: Record<string, string | undefined> }) {
  const { data, meta } = await apiGetPage<User>(filtersUrl("/users", filters));
  const pageUrl = (page: number) => filtersUrl(PATH, { ...filters, page: String(page) });
  // After an action the last page can be empty; then the new last page opens.
  if (!data.length && meta.total) redirect(pageUrl(meta.totalPages));

  if (!data.length) {
    return <EmptyState text="No users found" />;
  }

  return (
    <>
      <p className="text-sm text-muted-foreground">{meta.total === 1 ? "1 user" : `${meta.total} users`}</p>
      <Card className="py-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="pl-4">User</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="hidden lg:table-cell">Joined</TableHead>
              <TableHead className="w-0 pr-4">
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((user) => (
              <TableRow key={user._id}>
                <TableCell className="pl-4 whitespace-normal">
                  <div className="flex items-center gap-3">
                    <div className="hidden sm:block">
                      <UserAvatar user={user} />
                    </div>
                    <div className="min-w-0 wrap-anywhere">
                      <p className="font-medium">{user.name}</p>
                      <p className="text-sm text-muted-foreground">{user.email}</p>
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  {user.isBanned ? <Badge variant="destructive">Banned</Badge> : <Badge variant="success">Active</Badge>}
                </TableCell>
                <TableCell className="hidden lg:table-cell">{formatDate(user.createdAt)}</TableCell>
                <TableCell className="pr-4">
                  <UserActions user={user} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
      <Pages {...meta} url={pageUrl} />
    </>
  );
}
