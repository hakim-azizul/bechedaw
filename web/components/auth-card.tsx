import type { ReactNode } from "react";
import { Logo } from "@/components/layout/logo";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";

// Centered card shared by the login and register pages.
export function AuthCard({
  title,
  text,
  footer,
  children,
}: {
  title: string;
  text: string;
  footer: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="m-auto w-full max-w-md px-4 py-12">
      <Card>
        <CardHeader className="justify-items-center text-center">
          <Logo />
          <CardTitle>
            <h1 className="mt-4 text-2xl">{title}</h1>
          </CardTitle>
          <CardDescription>{text}</CardDescription>
        </CardHeader>
        <CardContent>{children}</CardContent>
        <CardFooter className="justify-center gap-1 text-sm [&_a]:font-medium [&_a]:text-primary [&_a]:hover:underline">
          {footer}
        </CardFooter>
      </Card>
    </div>
  );
}
