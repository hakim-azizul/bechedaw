import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div className="mx-auto w-full max-w-5xl space-y-8 px-4 section-y sm:px-6 lg:px-8">
      <Skeleton className="h-9 w-40" />
      <div className="grid gap-8 lg:grid-cols-[1fr_22rem]">
        <Skeleton className="h-96 rounded-xl" />
        <Skeleton className="h-96 rounded-xl max-lg:order-first" />
      </div>
    </div>
  );
}
