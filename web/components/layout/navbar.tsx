import { SearchIcon } from "lucide-react";
import Form from "next/form";
import Link from "next/link";
import { Suspense } from "react";
import { AccountMenu } from "@/components/layout/account-menu";
import { Logo } from "@/components/layout/logo";
import { MobileMenu } from "@/components/layout/mobile-menu";
import { NavLinks } from "@/components/layout/nav-links";
import { NotificationBell } from "@/components/notifications/notification-bell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getSession } from "@/lib/session";

export function Navbar() {
  return (
    <header className="sticky top-0 z-40 border-b bg-card">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-2 px-4 sm:gap-4 sm:px-6">
        <Logo />
        <nav aria-label="Main" className="hidden gap-1 lg:flex">
          <NavLinks />
        </nav>
        <SearchForm className="ml-auto hidden w-full max-w-64 min-w-0 sm:block" />
        <div className="ml-auto flex items-center sm:ml-0 sm:gap-2">
          <Suspense fallback={<div className="size-10 shrink-0" />}>
            <Account />
          </Suspense>
          <MobileMenu>
            <SearchForm className="sm:hidden" />
            <Suspense>
              <GuestButtons />
            </Suspense>
          </MobileMenu>
        </div>
      </div>
    </header>
  );
}

// Opens /listings?q=...
function SearchForm({ className }: { className?: string }) {
  return (
    <Form action="/listings" role="search" className={className}>
      <div className="relative">
        <SearchIcon
          className="pointer-events-none absolute top-3 left-3 size-4 text-muted-foreground"
          aria-hidden
        />
        <Input name="q" type="search" placeholder="Search..." aria-label="Search products" className="pl-9" />
      </div>
    </Form>
  );
}

// If the API is down the site stays usable as a guest. getSession runs once per request.
const getNavbarSession = () => getSession().catch(() => null);

async function Account() {
  const session = await getNavbarSession();
  if (session) {
    return (
      <>
        {!session.isBanned && <NotificationBell userId={session.user.id} />}
        <AccountMenu session={session} />
      </>
    );
  }
  return (
    <div className="hidden gap-2 lg:flex">
      <GuestButtons />
    </div>
  );
}

async function GuestButtons() {
  if (await getNavbarSession()) return null;
  return (
    <>
      <Button asChild variant="outline">
        <Link href="/login">Login</Link>
      </Button>
      <Button asChild>
        <Link href="/register">Register</Link>
      </Button>
    </>
  );
}
