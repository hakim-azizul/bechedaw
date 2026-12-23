Purpose: Define motion and interaction patterns.

# Motion and interaction

## Motion
- Use Framer Motion/Motion sparingly: page section fade/slide-in (200-300ms), card hover lift (2-4px), dialog/toast transitions.
- No excessive parallax, no blocking animations.
- Respect `prefers-reduced-motion`: disable non-essential motion.
- Every animation takes 150-400 ms, runs once and changes only transform and opacity, so nothing around it moves. Only loaders repeat. The owner asked for the list below (Dec 22).

| Where | What | How |
|---|---|---|
| Home hero | Heading, text, buttons and link fade up one after another; the first carousel image settles from 105% to 100% | CSS (tw-animate-css), so it shows before JavaScript loads |
| Home hero carousel | Four category slides cross-fade (700 ms) every 5 s; paused while pointed at or focused, and stopped by its pause button until play is pressed (WCAG 2.2.2). Reduced motion: no autoplay (the button offers play), slides change without a fade (Q-117) | Swiper `EffectFade`, `Autoplay` |
| Page sections, listing and category cards | Fade and slide up once when scrolled into view; cards 50 ms apart, four at most | Motion `FadeIn`, `StaggerItem` |
| Cards on hover | Lift 4px with a soft shadow; the image zooms to 104% | CSS, only on devices that can hover |
| Buttons | Scale to 0.97 while pressed (not menu buttons, not the stretched "View Details" link of a listing card) | CSS in `button.tsx` |
| Wishlist heart | Pops to 130% once when saved | Motion |
| Notification badge | Bounces once when the unread count goes up, not on the first count after a page load | Motion `useAnimate` |
| Assistant | The "Ask Bechu" pill with Bechu's avatar (icon only below 768 px, named "Ask Bechu, Bechedaw Assistant") lifts 2px on hover and grows to "Ask Bechu, our AI assistant" on hover or keyboard focus; a light band sweeps across it once after loading, and a small dot shows until the chat is first opened (Q-126). On the first visit only, the hint "Hi, I'm Bechu! Need help finding something?" fades in above it and goes after 6 s or at the first click; nothing pulses. Starter chips lift on hover. Reduced motion: no sweep and no growing. From 768 px the chat is a 380 × 560 px panel (at most 80vh) that springs up from the pill, with no overlay, so the page stays usable; below, a full-screen sheet springs in from the right. Messages slide up; three typing dots rise and brighten while waiting | Motion, with Radix `forceMount`; the hint is remembered in `localStorage` |
| Login and register | On register, choosing Buy or Sell slides the form and the banner to swap sides in 400 ms while the banners cross-fade; the white pill of the toggle slides to the choice. Reduced motion: they switch at once (Q-123) | Motion `layout`, `layoutId`, `AnimatePresence`, with `useReducedMotion` |
| Toasts | Spring in from below a little past their place, fade out; the stack opens on hover, which stops the timer and its 3 px time-left bar. Reduced motion: no spring and no bar (Q-125) | Sonner, with CSS in `globals.css` |
| Contact form | After sending, the form turns into a thank-you: a check mark springs in and draws itself, and focus moves to the heading (Q-125) | Motion |
| Browse filter chips | Fade and scale in or out; the other chips slide into place | Motion `AnimatePresence`, `layout` |
| Dashboard | Stat numbers count up once; chart bars, lines and rings grow in once when seen | Motion `CountUp`, `Appear` |
| After a skeleton | The content fades in (dashboard pages, listing details, checkout, card grids, notifications) | CSS or Motion |

- Reduced motion: `MotionConfig reducedMotion="user"` in the root layout makes Motion skip movement and keep fades; CSS movement uses the `motion-safe:` variant; the count-up and the badge bounce check `useReducedMotion`.
- Helpers live in `web/components/motion.tsx`.

## Interaction patterns
- Primary CTA one per section.
- Destructive actions require AlertDialog confirmation (delete listing, cancel order, ban, remove listing, reject, refund action).
- Forms: inline validation on blur/submit; disable submit while pending; show success toast.
- Tables: row actions in dropdown/menu; bulk actions not required.
- Status changes reflected via refetch/revalidation after mutation.

## Related docs

- [design-tokens.md](design-tokens.md)
- [ux-states.md](ux-states.md)
- [components.md](components.md)
