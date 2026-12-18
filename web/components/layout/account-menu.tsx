"use client";

import { LayoutDashboardIcon, LogOutIcon, PackageIcon, SettingsIcon, TagIcon } from "lucide-react";
import Link from "next/link";
import { useLogout } from "@/components/layout/use-logout";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { UserAvatar } from "@/components/user-avatar";
import type { Session } from "@/lib/session";

// Profile image with a menu whose links depend on the role (docs/product/sitemap-and-pages.md).
export function AccountMenu({ session }: { session: Session }) {
  const { user } = session;
  const handleLogout = useLogout();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="shrink-0 rounded-full" aria-label="Account menu">
          <UserAvatar user={user} />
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

  // A pending or rejected seller uses the buyer pages.
  const isSeller = role === "seller" && sellerStatus === "approved";
  const area = role === "admin" || isSeller ? role : "user";
  const orders = isSeller ? "/dashboard/seller/purchases" : `/dashboard/${area}/orders`;
  return [
    { href: `/dashboard/${role}`, label: "Dashboard", icon: LayoutDashboardIcon },
    ...(isSeller ? [{ href: "/dashboard/seller/listings", label: "My Listings", icon: TagIcon }] : []),
    { href: orders, label: "My Orders", icon: PackageIcon },
    { href: `/dashboard/${area}/profile`, label: "Profile Settings", icon: SettingsIcon },
  ];
}
