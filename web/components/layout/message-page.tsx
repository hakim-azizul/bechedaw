import Link from "next/link";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";

// Full-page message with a way back home: 404, unauthorized, payment results and unexpected errors.
export function MessagePage({
  icon,
  title,
  text,
  children,
  homeVariant = "default",
}: {
  icon: ReactNode;
  title: string;
  text: ReactNode;
  children?: ReactNode;
  homeVariant?: "default" | "outline"; // outline when another button matters more
}) {
  return (
    <div className="m-auto flex max-w-md flex-col items-center gap-4 px-4 py-24 text-center">
      <div className="rounded-full bg-secondary p-4 text-primary [&_svg]:size-8">{icon}</div>
      <h1 className="text-3xl">{title}</h1>
      <p className="text-muted-foreground">{text}</p>
      <div className="flex flex-wrap justify-center gap-3">
        {children}
        <Button asChild variant={homeVariant}>
          <Link href="/">Back to homepage</Link>
        </Button>
      </div>
    </div>
  );
}
