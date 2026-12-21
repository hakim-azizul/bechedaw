import type { Metadata } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import { Suspense } from "react";
import { Assistant } from "@/components/assistant/assistant";
import { Toaster } from "@/components/ui/sonner";
import { getSession } from "@/lib/session";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-jakarta" });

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
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${inter.variable} ${jakarta.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        {children}
        <Suspense>
          <SessionAssistant />
        </Suspense>
        <Toaster />
      </body>
    </html>
  );
}

// Another user gets a new chat, because of the key. If the API is down, the visitor counts as a guest.
async function SessionAssistant() {
  const session = await getSession().catch(() => null);
  return <Assistant key={session?.user.id} isLoggedIn={!!session} />;
}
