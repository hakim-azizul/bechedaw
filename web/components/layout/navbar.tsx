import { SearchIcon } from "lucide-react";
import Form from "next/form";
import Link from "next/link";
import { Logo } from "@/components/layout/logo";
import { MobileMenu } from "@/components/layout/mobile-menu";
import { NavLinks } from "@/components/layout/nav-links";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function Navbar() {
  return (
    <header className="sticky top-0 z-40 border-b bg-card">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6">
        <Logo />
        <nav aria-label="Main" className="hidden gap-1 lg:flex">
          <NavLinks />
        </nav>
        <SearchForm className="ml-auto hidden w-full max-w-64 min-w-0 sm:block" />
        <div className="hidden gap-2 lg:flex">
          <AuthButtons />
        </div>
        <MobileMenu>
          <SearchForm className="sm:hidden" />
          <AuthButtons />
        </MobileMenu>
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

function AuthButtons() {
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
