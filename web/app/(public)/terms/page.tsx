import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Terms",
  description: "The rules for buying and selling on Bechedaw.com: accounts, listings, payment, refunds and reviews.",
  path: "/terms",
});

// Plain-language version of the rules in docs/domain/business-rules.md. Keep the two in step.
const sections = [
  {
    title: "Your account",
    rules: [
      "Give correct details and keep your password to yourself.",
      "One email address can have one account.",
      "We can ban an account that breaks these rules. Its listings are then hidden.",
    ],
  },
  {
    title: "Selling",
    rules: [
      "You need an approved seller account. We ask for an identity document, and only our team can see it.",
      "We review every new listing before it appears on the site. When you change its details, we review it again.",
      "Describe the product and its condition honestly, and sell only what you own.",
      "The price cannot change while a buyer is paying for the product or has bought it.",
    ],
  },
  {
    title: "Buying and payment",
    rules: [
      "Payments go through Stripe. We never see or store your card details.",
      "When you start to pay, the product is reserved for you for a short time. If you do not finish, others can buy it again.",
      "You cannot buy your own listing.",
    ],
  },
  {
    title: "Cancellations and refunds",
    rules: [
      "You can cancel an order as long as it is not paid.",
      "You can ask for a refund of a paid order until it is delivered, or within 3 days after the seller marks it as delivered.",
      "You can ask once per order. Our team decides, and the order is not shipped while a request is open.",
    ],
  },
  {
    title: "Reviews",
    rules: [
      "You can write one review for each order, after it is delivered.",
      "Keep it honest and polite. We can remove reviews that are not.",
    ],
  },
];

export default function TermsPage() {
  return (
    <div className="mx-auto w-full max-w-3xl space-y-8 px-4 section-y sm:px-6 lg:px-8">
      <div className="space-y-2">
        <h1 className="text-h1">Terms</h1>
        <p className="text-muted-foreground">
          The rules for using Bechedaw.com. This is a demo project: payments run in test mode and no
          real money is charged.
        </p>
      </div>
      {sections.map(({ title, rules }) => (
        <section key={title} id={title.toLowerCase().replaceAll(" ", "-")} className="scroll-mt-20 space-y-3">
          <h2 className="text-h3">{title}</h2>
          <ul className="list-disc space-y-2 pl-5">
            {rules.map((rule) => (
              <li key={rule}>{rule}</li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
