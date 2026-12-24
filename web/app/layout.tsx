import type { Metadata } from "next";
import { Fraunces, Inter, Outfit } from "next/font/google";
import { Suspense } from "react";
import { Assistant } from "@/components/assistant/assistant";
import { MotionProvider } from "@/components/motion";
import { Toaster } from "@/components/ui/sonner";
import { SITE_NAME, SITE_URL } from "@/lib/seo";
import { getSession } from "@/lib/session";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
// The extra axes let globals.css turn off the soft and "wonky" shapes and follow the optical size.
const fraunces = Fraunces({ subsets: ["latin"], variable: "--font-fraunces", axes: ["opsz", "SOFT", "WONK"] });
// A bold geometric sans for the "bechedaw" wordmark only.
const outfit = Outfit({ subsets: ["latin"], weight: "700", variable: "--font-outfit" });

const title = "Bechedaw.com - Buy and sell pre-owned goods";
const description =
  "Buy and sell pre-owned goods across Bangladesh. Checked sellers, moderated listings and safe card payment.";

// The defaults of every page. metadataBase turns paths such as "/about" into full URLs in the tags.
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: title, template: `%s | ${SITE_NAME}` },
  description,
  openGraph: { type: "website", siteName: SITE_NAME, locale: "en_BD", title, description },
  twitter: { card: "summary_large_image", title, description },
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
