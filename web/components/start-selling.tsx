import Link from "next/link";
import { Suspense } from "react";
import { Button } from "@/components/ui/button";
import { startSellingPath } from "@/lib/redirects";
import { getSession } from "@/lib/session";

// The first render links to /become-seller, which is right for guests and buyers. Once the visitor is
// known, sellers get their own page, and for admins the button disappears.
export function StartSelling() {
  return (
    <Suspense fallback={<StartSellingButton href="/become-seller" />}>
      <StartSellingForVisitor />
    </Suspense>
  );
}

async function StartSellingForVisitor() {
  const href = startSellingPath(await getSession().catch(() => null));
  return href && <StartSellingButton href={href} />;
}

function StartSellingButton({ href }: { href: string }) {
  return (
    <Button asChild size="lg" variant="accent">
      <Link href={href}>Start Selling</Link>
    </Button>
  );
}
