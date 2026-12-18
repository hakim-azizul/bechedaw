"use client";

import { LayoutDashboardIcon, LogOutIcon, PackageIcon, SettingsIcon, TagIcon } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { errorMessage, logout } from "@/lib/api";
import type { Session } from "@/lib/session";

// Profile image with a menu whose links depend on the role (docs/product/sitemap-and-pages.md).
export function AccountMenu({ session }: { session: Session }) {
  const router = useRouter();
  const { user } = session;

  async function handleLogout() {
    try {
      await logout();
      toast.success("You are logged out.");
      router.push("/");
      router.refresh();
    } catch (err) {
      toast.error(errorMessage(err));
    }
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="shrink-0 rounded-full" aria-label="Account menu">
          <Avatar className="size-9">
            {/* Cloudinary sends a small square version instead of the full photo. */}
            <AvatarImage
              src={user.profileImage?.replace("/upload/", "/upload/c_fill,w_96,h_96,q_auto/")}
              alt=""
            />
            <AvatarFallback>{user.name.charAt(0).toUpperCase()}</AvatarFallback>
          </Avatar>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel>
          <p className="truncate text-sm text-foreground">{user.name}</p>
          <p className="truncate font-normal">{user.email}</p>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        {menuLinks(session).map(({ href, label, icon: Icon }) => (
          <DropdownMenuItem key={href} asChild>
            <Link href={href}>
              <Icon aria-hidden />
              {label}
            </Link>
          </DropdownMenuItem>
        ))}
        <DropdownMenuItem onSelect={handleLogout}>
          <LogOutIcon aria-hidden />
          Logout
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function menuLinks({ role, sellerStatus, isBanned }: Session) {
  if (isBanned) return [];

  const dashboard = { href: `/dashboard/${role}`, label: "Dashboard", icon: LayoutDashboardIcon };
  if (role === "admin") return [dashboard]; // an admin neither buys nor sells

  // A pending or rejected seller uses the buyer pages.
  const isSeller = role === "seller" && sellerStatus === "approved";
  const orders = isSeller ? "/dashboard/seller/purchases" : "/dashboard/user/orders";
  const profile = isSeller ? "/dashboard/seller/profile" : "/dashboard/user/profile";
  return [
    dashboard,
    ...(isSeller ? [{ href: "/dashboard/seller/listings", label: "My Listings", icon: TagIcon }] : []),
    { href: orders, label: "My Orders", icon: PackageIcon },
    { href: profile, label: "Profile Settings", icon: SettingsIcon },
  ];
}
