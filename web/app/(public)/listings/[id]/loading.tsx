import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div className="page-container grid gap-10 pt-10 pb-14 lg:grid-cols-2 lg:gap-12 lg:pt-12 lg:pb-24">
      <Skeleton className="aspect-[4/3] rounded-xl" />
      <div className="space-y-4">
        <Skeleton className="h-5 w-1/3" />
        <Skeleton className="h-9 w-4/5" />
        <Skeleton className="h-8 w-1/3" />
        <Skeleton className="h-12" />
        <Skeleton className="h-24" />
      </div>
    </div>
  );
}
