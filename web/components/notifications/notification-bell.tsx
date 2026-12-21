"use client";

import { BellIcon, CheckCheckIcon, RefreshCwIcon } from "lucide-react";
import { useAnimate, useReducedMotion } from "motion/react";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import { api, backgroundApi, errorMessage } from "@/lib/api";
import { formatDateTime } from "@/lib/format";
import type { Notification } from "@/lib/notifications";
import type { OrderDetails } from "@/lib/orders";

const getUnread = () => backgroundApi<{ unread: number }>("/notifications/unread-count");

// Bell with the number of unread notifications, and a menu with the newest 20 (docs/product/notifications.md).
export function NotificationBell({ userId }: { userId: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const [unread, setUnread] = useState<number>(); // undefined until the first count arrives
  const [list, setList] = useState<Notification[] | "loading" | "error">("loading");
  const [badge, animate] = useAnimate<HTMLSpanElement>();
  const shouldReduceMotion = useReducedMotion();
  const previous = useRef(unread);

  // The badge bounces once when the count goes up, but not for the first count after a page load.
  useEffect(() => {
    if (previous.current !== undefined && unread !== undefined && unread > previous.current && !shouldReduceMotion) {
      animate(badge.current, { y: [0, -5, 0] }, { duration: 0.4, ease: "easeOut" });
    }
    previous.current = unread;
  }, [unread, animate, badge, shouldReduceMotion]);

  // Counts again on every page. When that fails, the old number stays.
  useEffect(() => {
    let isCurrent = true;
    getUnread()
      .then((data) => isCurrent && setUnread(data.unread))
      .catch(() => {});
    return () => {
      isCurrent = false;
    };
  }, [pathname]);

  async function load() {
    setList("loading");
    try {
      const [notifications, count] = await Promise.all([api<Notification[]>("/notifications?limit=20"), getUnread()]);
      setList(notifications);
      setUnread(count.unread);
    } catch {
      setList("error");
    }
  }

  // The menu closes, and loads the list again when it opens the next time.
  async function open(notification: Notification) {
    try {
      if (!notification.isRead) {
        await api(`/notifications/${notification._id}/read`, "POST");
        setUnread((count = 1) => Math.max(0, count - 1));
      }
      const path = await getPath(notification, userId);
      if (path) router.push(path);
    } catch (err) {
      toast.error(errorMessage(err));
    }
  }

  async function readAll() {
    try {
      await api("/notifications/read-all", "POST");
      setUnread(0);
      setList((old) => (Array.isArray(old) ? old.map((item) => ({ ...item, isRead: true })) : old));
      toast.success("All notifications marked as read.");
    } catch (err) {
      toast.error(errorMessage(err));
    }
  }

  return (
    <DropdownMenu onOpenChange={(isOpen) => isOpen && load()}>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="relative shrink-0"
          aria-label={unread ? `Notifications, ${unread} unread` : "Notifications"}
        >
          <BellIcon className="size-5" aria-hidden />
          {!!unread && (
            <Badge ref={badge} className="absolute top-0 right-0 h-4 min-w-4 px-1 text-[0.625rem]">
              {unread > 99 ? "99+" : unread}
            </Badge>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" collisionPadding={8} className="w-80 max-w-[calc(100vw-1rem)]">
        <DropdownMenuLabel className="text-sm text-foreground">Notifications</DropdownMenuLabel>
        {!!unread && (
          <DropdownMenuItem
            onSelect={(event) => {
              event.preventDefault(); // keeps the menu open
              readAll();
            }}
          >
            <CheckCheckIcon aria-hidden />
            Mark all as read
          </DropdownMenuItem>
        )}
        <DropdownMenuSeparator />
        {list === "loading" && (
          <div role="status" aria-label="Loading notifications" className="space-y-2 p-2">
            {[1, 2, 3].map((row) => (
              <Skeleton key={row} className="h-14" />
            ))}
          </div>
        )}
        {list === "error" && (
          <>
            <p role="alert" className="px-2 py-4 text-center text-sm text-muted-foreground">
              The notifications could not be loaded.
            </p>
            <DropdownMenuItem
              className="justify-center"
              onSelect={(event) => {
                event.preventDefault();
                load();
              }}
            >
              <RefreshCwIcon aria-hidden />
              Try again
            </DropdownMenuItem>
          </>
        )}
        {Array.isArray(list) && !list.length && (
          <p className="px-2 py-8 text-center text-sm text-muted-foreground">No notifications yet</p>
        )}
        {Array.isArray(list) &&
          list.map((notification) => (
            <DropdownMenuItem
              key={notification._id}
              className="items-start animate-in duration-300 fade-in"
              onSelect={() => open(notification)}
            >
              <span
                className={`mt-1.5 size-2 shrink-0 rounded-full ${notification.isRead ? "" : "bg-primary"}`}
                aria-hidden
              />
              <div className="min-w-0 space-y-0.5 wrap-anywhere">
                <p className={notification.isRead ? "" : "font-semibold"}>
                  {!notification.isRead && <span className="sr-only">Unread: </span>}
                  {notification.title}
                </p>
                <p className="text-muted-foreground">{notification.message}</p>
                <p className="text-xs text-muted-foreground">{formatDateTime(notification.createdAt)}</p>
              </div>
            </DropdownMenuItem>
          ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

// The page that a notification is about.
async function getPath({ type, relatedId }: Notification, userId: string) {
  if (!relatedId) return null;
  switch (type) {
    case "listing_approved":
    case "listing_rejected":
      return `/listings/${relatedId}`; // the seller also sees a rejected listing, with the reason
    case "application_approved":
    case "application_rejected":
      return "/dashboard/user/become-seller"; // sends sellers on to their own dashboard
    case "order_placed":
      return "/dashboard/seller/sales";
    case "payment_success":
      return `/dashboard/user/orders/${relatedId}`;
    case "order_status": {
      // Goes to the buyer or the seller, and an approved seller can be either of them.
      const { buyer } = await api<OrderDetails>(`/orders/${relatedId}`);
      return buyer._id === userId ? `/dashboard/user/orders/${relatedId}` : "/dashboard/seller/sales";
    }
  }
}
