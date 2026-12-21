import { SearchIcon } from "lucide-react";
import type { Metadata } from "next";
import Form from "next/form";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { PageTitle } from "@/components/dashboard/page-title";
import { EmptyState } from "@/components/empty-state";
import { Pages, readPage } from "@/components/pages";
import { TextField } from "@/components/text-field";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { UserAvatar } from "@/components/user-avatar";
import { formatDate } from "@/lib/format";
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
  const params = await searchParams;
  const q = [params.q].flat()[0]?.trim();
  const page = readPage(params.page);

  return (
    <>
      <PageTitle title="Manage Users" text="Every buyer account. Sellers are in Manage Sellers." />
      {/* The key fills the form again when the URL changes, for example with the back button. */}
      <Form key={q} action={PATH} role="search" className="flex items-end gap-4 rounded-xl border bg-card p-4">
        <TextField name="q" label="Search" type="search" maxLength={100} placeholder="Name or email" defaultValue={q} />
        <Button type="submit">
          <SearchIcon />
          Search
        </Button>
      </Form>
      <Suspense key={`list ${q} ${page}`} fallback={<Skeleton className="h-96 rounded-xl" />}>
        <Users q={q} page={page} />
      </Suspense>
    </>
  );
}

async function Users({ q, page }: { q?: string; page: number }) {
  const { data, meta } = await apiGetPage<User>(filtersUrl("/users", { q, page: String(page) }));
  const pageUrl = (page: number) => filtersUrl(PATH, { q, page: String(page) });
  // For example after promoting the only user of the last page.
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
