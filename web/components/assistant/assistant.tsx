"use client";

import {
  ArrowLeftRightIcon,
  ArrowUpIcon,
  InfoIcon,
  RefreshCwIcon,
  RotateCcwIcon,
  SmartphoneIcon,
  StoreIcon,
  TagIcon,
  XIcon,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { Dialog } from "radix-ui";
import { type FormEvent, type ReactNode, useEffect, useRef, useState } from "react";
import { LogoMark } from "@/components/layout/logo";
import { ConditionBadge } from "@/components/listings/condition-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Sheet, SheetClose, SheetDescription, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useIsMobile } from "@/hooks/use-mobile";
import { accents } from "@/lib/accents";
import { ApiError, errorMessage, publicApi } from "@/lib/api";
import { formatPrice } from "@/lib/format";
import type { Listing } from "@/lib/listings";
import { cn } from "@/lib/utils";

type Suggestion = Pick<Listing, "title" | "price" | "condition" | "location"> & {
  listingId: string;
  image: string;
  isAlternative: boolean;
};
type Answer = { reply: string; listings: Suggestion[] };
// An answer is missing while the assistant is thinking, or when it failed.
type Turn = { question: string; answer?: Answer };

// Each starter has its own icon and accent color.
const STARTERS = [
  { text: "I need a used iPhone under 30,000 BDT in Dhaka", Icon: SmartphoneIcon, accent: accents.teal },
  { text: "Which condition is good for a phone?", Icon: TagIcon, accent: accents.mustard },
  { text: "How do refunds work?", Icon: RotateCcwIcon, accent: accents.coral },
  { text: "How can I sell on Bechedaw?", Icon: StoreIcon, accent: accents.plum },
];

const MAX_LENGTH = 500; // what the API accepts per message
const COUNTER_FROM = 400; // the character counter shows only near the limit

// The last 6 messages, so that the assistant understands a follow-up question. An answer also names the
// listings that were shown with it. The API accepts at most 500 characters per message.
function getHistory(turns: Turn[]) {
  return turns
    .flatMap(({ question, answer }) => {
      if (!answer) return [];
      const shown = answer.listings.map(({ title }) => title).join("; ");
      const text = answer.reply + (shown && `\nListings shown: ${shown}`);
      return [{ role: "user", text: question }, { role: "assistant", text: text.slice(0, MAX_LENGTH) }];
    })
    .slice(-6);
}

// As a ref: scrolls to an element when it appears, so it is never hidden below a long chat.
const showNow = (element: HTMLElement | null) => {
  element?.scrollIntoView({ block: "nearest" });
};

// Remember in the browser that the first-visit hint was shown once, and that the chat was opened once
// (until then the launcher has a small unread dot).
const HINT_KEY = "bechedaw-assistant-hint-seen";
const OPENED_KEY = "bechedaw-assistant-opened";

// Other parts of the site open the chat with a question, such as the quick-help links of the Contact page.
const OPEN_EVENT = "bechedaw:open-assistant";
export function openAssistant(question: string) {
  window.dispatchEvent(new CustomEvent(OPEN_EVENT, { detail: question }));
}

// Bechu's round avatar: the white logo mark in a terracotta circle.
function BechuAvatar({ className }: { className?: string }) {
  return (
    <span className={cn("flex size-8 shrink-0 items-center justify-center rounded-full bg-brand-accent-strong", className)}>
      <LogoMark isLight isSmall className="size-[62%]" />
    </span>
  );
}

// Floating button and chat panel of the Bechedaw Assistant, called Bechu (docs/product/ai-assistant.md).
// The chat stays while the visitor changes pages, and is gone after a reload.
export function Assistant({ isLoggedIn }: { isLoggedIn: boolean }) {
  const [isOpen, setIsOpen] = useState(false);
  const [turns, setTurns] = useState<Turn[]>([]);
  const [draft, setDraft] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const [showHint, setShowHint] = useState(false);
  const [hasUnread, setHasUnread] = useState(false);
  // Below 768 px the chat is a full-screen sheet that blocks the page. Above, a small panel that
  // leaves the page usable.
  const isMobile = useIsMobile();

  // The unread dot shows until the chat is first opened. On the first visit only, a hint appears after
  // 1.5 s and goes after 6 s or at the first click.
  useEffect(() => {
    const timers: ReturnType<typeof setTimeout>[] = [];
    const hide = () => {
      timers.forEach(clearTimeout);
      setShowHint(false);
    };
    if (!localStorage.getItem(OPENED_KEY)) timers.push(setTimeout(() => setHasUnread(true)));
    if (!localStorage.getItem(HINT_KEY)) {
      timers.push(
        setTimeout(() => {
          localStorage.setItem(HINT_KEY, "1");
          setShowHint(true);
        }, 1500),
        setTimeout(hide, 7500),
      );
      document.addEventListener("pointerdown", hide);
    }
    return () => {
      timers.forEach(clearTimeout);
      document.removeEventListener("pointerdown", hide);
    };
  }, []);

  function changeOpen(open: boolean) {
    setIsOpen(open);
    if (open) {
      localStorage.setItem(OPENED_KEY, "1");
      setHasUnread(false);
    }
  }

  // No dependency list, so the listener always sees the latest chat.
  useEffect(() => {
    function open(event: Event) {
      changeOpen(true);
      if (!isLoading) ask((event as CustomEvent<string>).detail);
    }
    window.addEventListener(OPEN_EVENT, open);
    return () => window.removeEventListener(OPEN_EVENT, open);
  });

  // `earlier` are the turns before this question. A retry asks the last question again.
  async function ask(question: string, earlier = turns) {
    setTurns([...earlier, { question }]);
    setError(null);
    setIsLoading(true);
    try {
      const body = { message: question, history: getHistory(earlier) };
      const answer = await publicApi<Answer>("/ai/chat", isLoggedIn, "POST", body);
      setTurns([...earlier, { question, answer }]);
    } catch (err) {
      setError(err);
    } finally {
      setIsLoading(false);
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const question = draft.trim();
    if (!question || isLoading) return;
    setDraft("");
    ask(question);
  }

  return (
    <Sheet open={isOpen} onOpenChange={changeOpen} modal={isMobile}>
      <SheetTrigger asChild>
        {/* Green pill with Bechu's avatar; the label shows from 768 px and grows on hover or keyboard focus.
            It shines once after loading (globals.css). The name holds the visible label. */}
        <Button
          aria-label="Ask Bechu, Bechedaw Assistant"
          className="group fixed right-4 bottom-4 z-30 size-12 overflow-hidden rounded-full px-0 text-base shadow-lg hover:shadow-xl motion-safe:hover:-translate-y-0.5 md:w-auto md:gap-0 md:pr-5 md:pl-2"
        >
          <span className="relative">
            <BechuAvatar />
            {hasUnread && (
              <span aria-hidden className="absolute -top-0.5 -right-0.5 size-3 rounded-full border-2 border-primary bg-brand-accent" />
            )}
          </span>
          <span aria-hidden className="hidden pl-2 md:inline">
            Ask Bechu
          </span>
          <span
            aria-hidden
            className="hidden max-w-0 overflow-hidden whitespace-nowrap opacity-0 transition-[max-width,opacity] duration-300 ease-out group-hover:max-w-48 group-hover:opacity-100 group-focus-visible:max-w-48 group-focus-visible:opacity-100 motion-reduce:transition-none md:inline"
          >
            , our AI assistant
          </span>
          <span aria-hidden className="assistant-shine" />
        </Button>
      </SheetTrigger>
      <AnimatePresence>
        {showHint && !isOpen && (
          <motion.p
            role="status"
            className="fixed right-4 bottom-20 z-30 rounded-lg border bg-popover px-3 py-2 text-sm text-popover-foreground shadow-lg"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
          >
            Hi, I&apos;m Bechu! Need help finding something?
            <span aria-hidden className="absolute right-5 -bottom-1.5 size-3 rotate-45 border-r border-b bg-popover" />
          </motion.p>
        )}
      </AnimatePresence>
      {/* The panel springs in and out with Motion instead of the sheet's own CSS animation. forceMount
          keeps it in the page until Motion has finished moving it out. No overlay: on a phone the sheet
          covers the page, and on a computer the page stays usable, so a click on it does not close the chat. */}
      <AnimatePresence>
        {isOpen && (
          <Dialog.Portal forceMount>
            <Dialog.Content asChild forceMount onInteractOutside={(event) => event.preventDefault()}>
              <motion.div
                className="fixed inset-0 z-50 flex flex-col border-t-3 border-t-brand-accent bg-popover bg-clip-padding text-sm text-popover-foreground md:inset-auto md:right-4 md:bottom-20 md:h-140 md:max-h-[80vh] md:w-95 md:origin-bottom-right md:overflow-hidden md:rounded-[20px] md:border md:border-t-3 md:shadow-[0_1px_2px_rgb(31_42_36/0.06),0_8px_24px_rgb(31_42_36/0.10),0_24px_56px_rgb(31_42_36/0.12)]"
                initial={isMobile ? { x: "100%" } : { opacity: 0, y: 16, scale: 0.95 }}
                animate={isMobile ? { x: 0 } : { opacity: 1, y: 0, scale: 1 }}
                exit={isMobile ? { x: "100%" } : { opacity: 0, y: 16, scale: 0.95 }}
                transition={{ type: "spring", bounce: 0.15, visualDuration: 0.35 }}
              >
                <div className="flex items-center gap-3 border-b bg-secondary py-3 pr-12 pl-4">
                  <BechuAvatar className="size-10" />
                  <div className="min-w-0 flex-1">
                    <SheetTitle className="text-base font-semibold">Bechu</SheetTitle>
                    <SheetDescription className="flex flex-wrap items-center gap-x-2 text-xs">
                      Bechedaw Assistant
                      <span className="flex items-center gap-1 font-medium text-success">
                        <span aria-hidden className="size-2 rounded-full bg-success" />
                        Online
                      </span>
                    </SheetDescription>
                  </div>
                </div>

                <div role="log" aria-label="Chat" className="flex-1 space-y-4 overflow-y-auto p-4">
                  <BechuMessage>
                    Hi, I&apos;m Bechu! Tell me what you are looking for and your budget in BDT, and I&apos;ll show you real listings.
                  </BechuMessage>
                  {!turns.length && (
                    <div role="group" aria-label="Suggested questions" className="flex flex-wrap gap-2 pl-10">
                      {STARTERS.map(({ text, Icon, accent }) => (
                        <button
                          key={text}
                          type="button"
                          onClick={() => ask(text)}
                          className={cn(
                            "flex items-center gap-1.5 rounded-full px-3 py-1.5 text-left text-xs font-medium outline-none transition hover:shadow-sm focus-visible:ring-3 focus-visible:ring-ring/50 motion-safe:hover:-translate-y-0.5",
                            accent.tint,
                            accent.ink,
                          )}
                        >
                          <Icon aria-hidden className="size-3.5 shrink-0" />
                          {text}
                        </button>
                      ))}
                    </div>
                  )}
                  {turns.map((turn, index) => (
                    <ChatTurn key={index} turn={turn} />
                  ))}
                  {isLoading && <TypingIndicator />}
                  {error !== null && (
                    <div ref={showNow} role="alert" className="scroll-mb-4 space-y-3 rounded-xl border border-destructive/30 p-3">
                      <p>{errorMessage(error)}</p>
                      {!isLoggedIn && error instanceof ApiError && error.code === "ERR_RATE_LIMIT" && (
                        <p>
                          <SheetClose asChild>
                            <Link href="/login" className="font-medium text-primary underline underline-offset-4">
                              Log in
                            </Link>
                          </SheetClose>{" "}
                          to ask more questions.
                        </p>
                      )}
                      <Button variant="outline" onClick={() => ask(turns[turns.length - 1].question, turns.slice(0, -1))}>
                        <RefreshCwIcon aria-hidden />
                        Try again
                      </Button>
                    </div>
                  )}
                </div>

                <form onSubmit={submit} className="space-y-2 border-t p-3">
                  <div className="flex items-center gap-2 rounded-full border bg-card py-1 pr-1 pl-4 transition-shadow focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50">
                    <input
                      name="message"
                      value={draft}
                      onChange={(event) => setDraft(event.target.value)}
                      maxLength={MAX_LENGTH}
                      autoComplete="off"
                      placeholder="Try: sofa under BDT 20,000 in Dhaka"
                      aria-label="Your question"
                      aria-describedby={draft.length >= COUNTER_FROM ? "assistant-counter" : undefined}
                      className="h-9 min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground md:text-sm"
                    />
                    {draft.length >= COUNTER_FROM && (
                      <span id="assistant-counter" className="shrink-0 text-xs text-muted-foreground tabular-nums">
                        {draft.length}/{MAX_LENGTH}
                      </span>
                    )}
                    <Button
                      type="submit"
                      size="icon"
                      disabled={isLoading || !draft.trim()}
                      aria-label="Send"
                      className="size-9 shrink-0 rounded-full bg-brand-accent-strong text-white hover:bg-[color-mix(in_oklch,var(--brand-accent-strong),black_12%)]"
                    >
                      <ArrowUpIcon aria-hidden />
                    </Button>
                  </div>
                  <p className="flex items-start gap-1 px-2 text-[11px] leading-snug text-muted-foreground">
                    <InfoIcon aria-hidden className="mt-px size-3 shrink-0" />
                    AI answers can be wrong. Check the price and availability on the listing page.
                  </p>
                </form>
                {/* Last in the page order, so the focus starts in the chat; shown on the right of the header. */}
                <SheetClose asChild>
                  <Button variant="ghost" size="icon-sm" className="absolute top-[18px] right-3 hover:bg-background/70">
                    <XIcon />
                    <span className="sr-only">Close</span>
                  </Button>
                </SheetClose>
              </motion.div>
            </Dialog.Content>
          </Dialog.Portal>
        )}
      </AnimatePresence>
    </Sheet>
  );
}

// A new message slides up into the chat.
const slideIn = { initial: { opacity: 0, y: 8 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.25, ease: "easeOut" } } as const;

// One of Bechu's messages: the avatar on the left, the text in a light bubble.
function BechuMessage({ children }: { children: ReactNode }) {
  return (
    <div className="flex items-end gap-2">
      <BechuAvatar />
      <p className="w-fit max-w-[85%] rounded-2xl rounded-bl-sm bg-muted px-3 py-2 wrap-anywhere whitespace-pre-line">
        <span className="sr-only">Bechu: </span>
        {children}
      </p>
    </div>
  );
}

function ChatTurn({ turn: { question, answer } }: { turn: Turn }) {
  const ref = useRef<HTMLDivElement>(null);

  // Puts the newest question at the top, so its answer is read from the start.
  // The braces matter: scrollIntoView returns a promise in new browsers, and React would take that
  // for a cleanup function.
  useEffect(() => {
    ref.current?.scrollIntoView();
  }, [answer]);

  return (
    <motion.div ref={ref} className="scroll-mt-4 space-y-4" {...slideIn}>
      <p className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-sm bg-primary px-3 py-2 wrap-anywhere text-primary-foreground">
        <span className="sr-only">You: </span>
        {question}
      </p>
      {answer && (
        <motion.div className="space-y-2" {...slideIn}>
          {/* Plain text on purpose: React escapes it, so HTML in a reply is never run. */}
          <BechuMessage>{answer.reply}</BechuMessage>
          {answer.listings.map((listing) => (
            <SuggestionLink key={listing.listingId} listing={listing} />
          ))}
        </motion.div>
      )}
    </motion.div>
  );
}

// A mini listing card under Bechu's answer, in line with the bubble.
function SuggestionLink({ listing }: { listing: Suggestion }) {
  return (
    <SheetClose asChild>
      {/* Without prefetch, because the API would count that as a view. */}
      <Link
        href={`/listings/${listing.listingId}`}
        prefetch={false}
        className="ml-10 flex gap-3 rounded-xl border bg-card p-2 outline-none transition hover:shadow-sm focus-visible:ring-3 focus-visible:ring-ring/50 motion-safe:hover:-translate-y-0.5"
      >
        <span className="relative size-16 shrink-0 overflow-hidden rounded-lg bg-secondary">
          <Image src={listing.image} alt="" fill sizes="64px" className="object-cover" />
        </span>
        <span className="min-w-0 flex-1 space-y-1">
          {listing.isAlternative && (
            <Badge variant="warning">
              <ArrowLeftRightIcon aria-hidden />
              Alternative, not an exact match
            </Badge>
          )}
          <span className="line-clamp-2 block font-medium wrap-anywhere">{listing.title}</span>
          <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="font-semibold">{formatPrice(listing.price)}</span>
            <ConditionBadge condition={listing.condition} />
          </span>
          <span className="block truncate text-xs text-muted-foreground">{listing.location}</span>
        </span>
      </Link>
    </SheetClose>
  );
}

function TypingIndicator() {
  const [isSlow, setIsSlow] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsSlow(true), 8000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div ref={showNow} role="status" className="flex scroll-mb-4 items-end gap-2">
      <BechuAvatar />
      <div className="flex items-center gap-1 rounded-2xl rounded-bl-sm bg-muted px-3 py-3">
        {isSlow ? <span className="mr-1">Still thinking…</span> : <span className="sr-only">Bechu is typing</span>}
        {/* Three dots that rise and brighten one after another until the answer comes. With "reduce
            motion" switched on they only brighten. */}
        {[0, 0.15, 0.3].map((delay) => (
          <motion.span
            key={delay}
            className="size-2 rounded-full bg-muted-foreground"
            animate={{ y: [0, -3, 0], opacity: [0.4, 1, 0.4] }}
            transition={{ duration: 0.9, delay, repeat: Infinity, ease: "easeInOut" }}
            aria-hidden
          />
        ))}
      </div>
    </div>
  );
}
