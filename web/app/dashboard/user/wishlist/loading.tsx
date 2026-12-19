import { Skeleton } from "@/components/ui/skeleton";

export default function WishlistLoading() {
  return (
    <div role="status" aria-label="Loading your wishlist" className="space-y-4">
      <Skeleton className="h-14 w-64" />
      {[1, 2, 3].map((row) => (
        <Skeleton key={row} className="h-28 rounded-xl" />
      ))}
    </div>
  );
}
