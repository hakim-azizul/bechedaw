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
| Assistant | Panel springs in and out from the right; messages slide up; three typing dots rise and brighten while waiting | Motion, with Radix `forceMount` |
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
