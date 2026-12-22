// The four accent colors of Q-122 as Tailwind classes, plus the brand sage. `tint` is a background, `ink`
// the text and icon color on it (at least 5.5:1), `base` a solid shape such as a stripe.
export const accents = {
  teal: { tint: "bg-teal-tint", ink: "text-teal-ink", base: "border-teal" },
  mustard: { tint: "bg-mustard-tint", ink: "text-mustard-ink", base: "border-mustard" },
  sage: { tint: "bg-secondary", ink: "text-primary", base: "border-sage" },
  coral: { tint: "bg-coral-tint", ink: "text-coral-ink", base: "border-coral" },
  plum: { tint: "bg-plum-tint", ink: "text-plum-ink", base: "border-plum" },
};

// Categories take the colors in turn, by their place in the list.
export const categoryAccents = [accents.teal, accents.mustard, accents.coral, accents.plum, accents.sage];
