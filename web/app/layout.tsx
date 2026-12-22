import type { Metadata } from "next";
import { Fraunces, Inter, Outfit } from "next/font/google";
import { Suspense } from "react";
import { Assistant } from "@/components/assistant/assistant";
import { MotionProvider } from "@/components/motion";
import { Toaster } from "@/components/ui/sonner";
import { getSession } from "@/lib/session";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
// The extra axes let globals.css turn off the soft and "wonky" shapes and follow the optical size.
const fraunces = Fraunces({ subsets: ["latin"], variable: "--font-fraunces", axes: ["opsz", "SOFT", "WONK"] });
// A bold geometric sans for the "bechedaw" wordmark only.
const outfit = Outfit({ subsets: ["latin"], weight: "700", variable: "--font-outfit" });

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
      className={`${inter.variable} ${fraunces.variable} ${outfit.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <MotionProvider>
          {children}
          <Suspense>
            <SessionAssistant />
          </Suspense>
        </MotionProvider>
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
