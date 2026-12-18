import { CircleCheckIcon, CircleOffIcon, ShapesIcon } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import { Suspense } from "react";
import { PageTitle } from "@/components/dashboard/page-title";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { getCategories, type Category } from "@/lib/categories";
import { guardDashboard } from "@/lib/session";
import { AddCategory, CategoryActions } from "./category-actions";

export const metadata: Metadata = { title: "Manage Categories" };

export default async function ManageCategoriesPage() {
  await guardDashboard("/dashboard/admin/categories");

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <PageTitle title="Manage Categories" text="Only active categories are shown to visitors." />
        <AddCategory />
      </div>
      <Card className="py-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="pl-4">Category</TableHead>
              <TableHead className="hidden md:table-cell">Description</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="w-0 pr-4">
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <Suspense fallback={<LoadingRows />}>
              <CategoryRows />
            </Suspense>
          </TableBody>
        </Table>
      </Card>
    </>
  );
}

async function CategoryRows() {
  const categories = await getCategories({ activeOnly: false });
  if (!categories.length) {
    return (
      <TableRow>
        <TableCell colSpan={4} className="py-12 text-center text-muted-foreground">
          No records
        </TableCell>
      </TableRow>
    );
  }
  return categories.map((category) => <CategoryRow key={category._id} category={category} />);
}

function CategoryRow({ category }: { category: Category }) {
  return (
    <TableRow>
      <TableCell className="pl-4 whitespace-normal">
        <div className="flex items-center gap-3">
          <div className="relative hidden aspect-[4/3] w-16 shrink-0 items-center justify-center overflow-hidden rounded-md bg-secondary text-muted-foreground sm:flex">
            {category.image ? (
              <Image src={category.image} alt="" fill sizes="64px" className="object-cover" />
            ) : (
              <ShapesIcon className="size-5" aria-hidden />
            )}
          </div>
          <span className="font-medium wrap-anywhere">{category.name}</span>
        </div>
      </TableCell>
      <TableCell className="hidden whitespace-normal text-muted-foreground md:table-cell">
        <p className="line-clamp-2">{category.description}</p>
      </TableCell>
      <TableCell>
        {category.isActive ? (
          <Badge variant="success">
            <CircleCheckIcon aria-hidden />
            Active
          </Badge>
        ) : (
          <Badge variant="outline">
            <CircleOffIcon aria-hidden />
            Inactive
          </Badge>
        )}
      </TableCell>
      <TableCell className="pr-4">
        <CategoryActions category={category} />
      </TableCell>
    </TableRow>
  );
}

function LoadingRows() {
  return Array.from({ length: 6 }, (_, index) => (
    <TableRow key={index}>
      <TableCell colSpan={4} className="px-4">
        <Skeleton className="h-12" />
      </TableCell>
    </TableRow>
  ));
}
