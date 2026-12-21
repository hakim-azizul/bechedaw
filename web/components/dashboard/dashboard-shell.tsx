"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { dashboardNav, isActive, type NavGroup } from "@/components/dashboard/dashboard-nav";
import { AccountMenu } from "@/components/layout/account-menu";
import { Logo } from "@/components/layout/logo";
import { NotificationBell } from "@/components/notifications/notification-bell";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";
import { UserAvatar } from "@/components/user-avatar";
import type { Session } from "@/lib/session";

const roleLabels = { admin: "Admin", seller: "Seller", user: "Buyer" };

// Sidebar, top bar and content area shared by the three dashboards. On phones the sidebar is a drawer.
export function DashboardShell({ session, children }: { session: Session; children: ReactNode }) {
  const pathname = usePathname();
  const groups = dashboardNav(session);
  const current = groups.flatMap(({ items }) => items).find((item) => isActive(item, pathname));

  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarHeader className="h-16 justify-center border-b px-4">
          <Logo />
        </SidebarHeader>
        <SidebarContent>
          <NavLinks groups={groups} pathname={pathname} />
        </SidebarContent>
        <SidebarFooter className="flex-row items-center gap-3 border-t p-4">
          <UserAvatar user={session.user} />
          <div className="min-w-0 text-sm">
            <p className="truncate font-medium">{session.user.name}</p>
            <p className="text-muted-foreground">{roleLabels[session.role]}</p>
          </div>
        </SidebarFooter>
      </Sidebar>
      <SidebarInset className="min-w-0">
        <header className="sticky top-0 z-10 flex h-16 items-center gap-2 border-b bg-card px-4">
          <SidebarTrigger className="size-10" />
          <p className="truncate text-sm font-medium">{current?.label ?? "Dashboard"}</p>
          <div className="ml-auto flex items-center gap-2">
            <NotificationBell userId={session.user.id} />
            <AccountMenu session={session} />
          </div>
        </header>
        {/* Each part of a page fades in when it arrives, also when it replaces a loading skeleton. */}
        <div className="flex flex-1 flex-col gap-6 p-4 pb-20 *:animate-in *:fade-in *:duration-300 sm:p-6 sm:pb-20">{children}</div>
      </SidebarInset>
    </SidebarProvider>
  );
}

function NavLinks({ groups, pathname }: { groups: NavGroup[]; pathname: string }) {
  const { setOpenMobile } = useSidebar();

  return groups.map(({ label, items }, index) => (
    <SidebarGroup key={index}>
      {label && <SidebarGroupLabel>{label}</SidebarGroupLabel>}
      <SidebarMenu>
        {items.map((item) => {
          const active = isActive(item, pathname);
          return (
            <SidebarMenuItem key={item.href}>
              <SidebarMenuButton asChild isActive={active} className="h-10">
                <Link
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  onClick={() => setOpenMobile(false)}
                >
                  <item.icon aria-hidden />
                  <span>{item.label}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          );
        })}
      </SidebarMenu>
    </SidebarGroup>
  ));
}
