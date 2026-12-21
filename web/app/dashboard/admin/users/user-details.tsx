import Link from "next/link";
import { useEffect, useState } from "react";
import { OrderBadge } from "@/components/orders/order-badges";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { api, errorMessage } from "@/lib/api";
import { formatDate, formatPrice } from "@/lib/format";
import type { Order } from "@/lib/orders";
import type { User } from "./page";

// A drawer with the contact details of a user and the newest 50 orders that they placed (Q-78).
export function UserDetails({ user, onClose }: { user: User; onClose: () => void }) {
  const { _id, name, email, phone, address, banReason, createdAt } = user;
  const [orders, setOrders] = useState<Order[]>();
  const [error, setError] = useState("");

  // Only the orders are loaded here; the list already has the rest.
  useEffect(() => {
    api<{ orders: Order[] }>(`/users/${_id}`).then(
      (details) => setOrders(details.orders),
      (err) => setError(errorMessage(err)),
    );
  }, [_id]);

  return (
    <Sheet open onOpenChange={(open) => !open && onClose()}>
      <SheetContent className="overflow-y-auto">
        <SheetHeader className="pr-12 wrap-anywhere">
          <SheetTitle>{name}</SheetTitle>
          <SheetDescription>{email}</SheetDescription>
        </SheetHeader>
        <div className="space-y-6 px-4 pb-4 wrap-anywhere">
          <section className="space-y-1">
            <p>Phone: {phone ?? "not given"}</p>
            <p className="whitespace-pre-line">Address: {address ?? "not given"}</p>
            <p>Joined: {formatDate(createdAt)}</p>
            {banReason && <p className="text-destructive">Banned: {banReason}</p>}
          </section>
          <section className="space-y-3">
            <h3 className="font-semibold">Orders</h3>
            {error && <p role="alert" className="text-destructive">{error}</p>}
            {!orders && !error && <Skeleton className="h-40" />}
            {orders?.length === 0 && <p className="text-muted-foreground">No orders yet</p>}
            <ul className="divide-y">
              {orders?.map((order) => (
                <li key={order._id} className="space-y-1 py-3">
                  <Link href={`/dashboard/admin/orders?q=${order._id}`} className="font-medium hover:underline">
                    {order.snapshot.title}
                  </Link>
                  <div className="flex items-center justify-between gap-2">
                    {formatPrice(order.amount)}
                    <OrderBadge status={order.status} />
                  </div>
                </li>
              ))}
            </ul>
            {!!orders?.length && (
              <Button asChild variant="outline" className="w-full">
                <Link href={`/dashboard/admin/orders?buyerId=${_id}`}>Manage these orders</Link>
              </Button>
            )}
          </section>
        </div>
      </SheetContent>
    </Sheet>
  );
}
