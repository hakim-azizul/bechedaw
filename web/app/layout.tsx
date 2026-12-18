import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Bechedaw.com - Buy and sell pre-owned goods",
    template: "%s | Bechedaw.com",
  },
  description:
    "A community marketplace for pre-owned goods with verified sellers, moderated listings and secure payments.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
