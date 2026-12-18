import { MailIcon, MapPinIcon } from "lucide-react";
import Link from "next/link";
import { Logo } from "@/components/layout/logo";
import { NewsletterForm } from "@/components/layout/newsletter-form";

const columns = [
  {
    title: "Quick links",
    links: [
      { href: "/", label: "Home" },
      { href: "/listings", label: "Browse Listings" },
      { href: "/categories", label: "Categories" },
      { href: "/become-seller", label: "Become a Seller" },
    ],
  },
  {
    title: "Company",
    links: [
      { href: "/about", label: "About Us" },
      { href: "/contact", label: "Contact" },
      { href: "/terms", label: "Terms" },
    ],
  },
];

// Lucide has no brand icons, so the logos are drawn here.
const socials = [
  {
    href: "https://x.com",
    label: "X",
    path: "M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z",
  },
  {
    href: "https://www.facebook.com",
    label: "Facebook",
    path: "M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z",
  },
];

export function Footer() {
  return (
    <footer className="border-t bg-card">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
        <div className="space-y-4">
          <Logo />
          <p className="text-sm text-muted-foreground">
            A community marketplace for pre-owned goods, with verified sellers and secure payments.
          </p>
          <ul className="flex gap-2">
            {socials.map(({ href, label, path }) => (
              <li key={label}>
                <a
                  href={href}
                  aria-label={label}
                  target="_blank"
                  rel="noreferrer"
                  className="flex size-10 items-center justify-center rounded-md border transition-colors hover:bg-muted"
                >
                  <svg viewBox="0 0 24 24" fill="currentColor" className="size-4" aria-hidden>
                    <path d={path} />
                  </svg>
                </a>
              </li>
            ))}
          </ul>
        </div>

        {columns.map(({ title, links }) => (
          <nav key={title} aria-label={title}>
            <h2 className="text-base">{title}</h2>
            <ul className="mt-2">
              {links.map(({ href, label }) => (
                <li key={href}>
                  <Link href={href} className="inline-block py-1.5 text-sm text-muted-foreground hover:text-primary">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}

        <div className="space-y-4">
          <div>
            <h2 className="text-base">Contact</h2>
            <address className="mt-3 space-y-2 text-sm text-muted-foreground not-italic">
              <a href="mailto:support@bechedaw.com" className="flex items-center gap-2 hover:text-primary">
                <MailIcon className="size-4" aria-hidden /> support@bechedaw.com
              </a>
              <p className="flex items-center gap-2">
                <MapPinIcon className="size-4" aria-hidden /> Dhaka, Bangladesh
              </p>
            </address>
          </div>
          <NewsletterForm />
        </div>
      </div>
      <p className="border-t px-4 py-4 text-center text-sm text-muted-foreground">
        &copy; {new Date().getFullYear()} Bechedaw.com. All rights reserved.
      </p>
    </footer>
  );
}
