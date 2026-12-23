"use client";

import { ArrowLeftRightIcon, RefreshCwIcon, SendIcon, SparklesIcon, XIcon } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { Dialog } from "radix-ui";
import { type FormEvent, useEffect, useRef, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetClose,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useIsMobile } from "@/hooks/use-mobile";
import { ApiError, errorMessage, publicApi } from "@/lib/api";
import { formatPrice } from "@/lib/format";
import { CONDITIONS, type Listing } from "@/lib/listings";

type Suggestion = Pick<Listing, "title" | "price" | "condition" | "location"> & {
  listingId: string;
  isAlternative: boolean;
};
type Answer = { reply: string; listings: Suggestion[] };
// An answer is missing while the assistant is thinking, or when it failed.
type Turn = { question: string; answer?: Answer };

const STARTERS = [
  "I need a used iPhone under 30,000 BDT in Dhaka",
  "Which condition is good for a phone?",
  "How do refunds work?",
  "How can I sell on Bechedaw?",
];

// The last 6 messages, so that the assistant understands a follow-up question. An answer also names the
// listings that were shown with it. The API accepts at most 500 characters per message.
function getHistory(turns: Turn[]) {
  return turns
    .flatMap(({ question, answer }) => {
      if (!answer) return [];
      const shown = answer.listings.map(({ title }) => title).join("; ");
      const text = answer.reply + (shown && `\nListings shown: ${shown}`);
      return [{ role: "user", text: question }, { role: "assistant", text: text.slice(0, 500) }];
    })
    .slice(-6);
}

// As a ref: scrolls to an element when it appears, so it is never hidden below a long chat.
const showNow = (element: HTMLElement | null) => {
  element?.scrollIntoView({ block: "nearest" });
};

// Remembers in the browser that the "Need help finding something?" hint was shown once.
const HINT_KEY = "bechedaw-assistant-hint-seen";

// Other parts of the site open the chat with a question, such as the quick-help links of the Contact page.
const OPEN_EVENT = "bechedaw:open-assistant";
export function openAssistant(question: string) {
  window.dispatchEvent(new CustomEvent(OPEN_EVENT, { detail: question }));
}

// Floating button and chat panel of the Bechedaw Assistant (docs/product/ai-assistant.md).
// The chat stays while the visitor changes pages, and is gone after a reload.
export function Assistant({ isLoggedIn }: { isLoggedIn: boolean }) {
  const [isOpen, setIsOpen] = useState(false);
  const [turns, setTurns] = useState<Turn[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const [showHint, setShowHint] = useState(false);
  // Below 768 px the chat is a full-screen sheet that blocks the page. Above, a small panel that
  // leaves the page usable.
  const isMobile = useIsMobile();

  // On the first visit only, a hint appears after 1.5 s and goes after 6 s or at the first click.
  useEffect(() => {
    if (localStorage.getItem(HINT_KEY)) return;
    const hide = () => {
      timers.forEach(clearTimeout);
      setShowHint(false);
    };
    const timers = [
      setTimeout(() => {
        localStorage.setItem(HINT_KEY, "1");
        setShowHint(true);
      }, 1500),
      setTimeout(hide, 7500),
    ];
    document.addEventListener("pointerdown", hide);
    return () => {
      timers.forEach(clearTimeout);
      document.removeEventListener("pointerdown", hide);
    };
  }, []);

  // No dependency list, so the listener always sees the latest chat.
  useEffect(() => {
    function open(event: Event) {
      setIsOpen(true);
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
    const form = event.currentTarget;
    const question = String(new FormData(form).get("message")).trim();
    if (!question || isLoading) return;
    form.reset();
    ask(question);
  }

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen} modal={isMobile}>
      <SheetTrigger asChild>
        {/* Green pill with a terracotta sparkle; the label shows from 768 px, screen readers always hear it. */}
        <Button className="fixed right-4 bottom-4 z-30 size-12 rounded-full px-0 text-base shadow-lg hover:shadow-xl motion-safe:hover:-translate-y-0.5 md:w-auto md:pr-5 md:pl-2">
          <span className="flex size-8 items-center justify-center rounded-full bg-brand-accent-strong text-white">
            <SparklesIcon aria-hidden />
          </span>
          <span className="sr-only md:not-sr-only">Ask AI</span>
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
            Need help finding something?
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
                className="fixed inset-0 z-50 flex flex-col bg-popover bg-clip-padding text-sm text-popover-foreground md:inset-auto md:right-4 md:bottom-20 md:h-140 md:max-h-[80vh] md:w-95 md:origin-bottom-right md:overflow-hidden md:rounded-2xl md:border md:shadow-2xl"
                initial={isMobile ? { x: "100%" } : { opacity: 0, y: 16, scale: 0.95 }}
                animate={isMobile ? { x: 0 } : { opacity: 1, y: 0, scale: 1 }}
                exit={isMobile ? { x: "100%" } : { opacity: 0, y: 16, scale: 0.95 }}
                transition={{ type: "spring", bounce: 0.15, visualDuration: 0.35 }}
              >
                <SheetHeader className="border-b pr-12">
                  <SheetTitle>Bechedaw Assistant</SheetTitle>
                  <SheetDescription>Finds listings and answers questions about Bechedaw.</SheetDescription>
                </SheetHeader>

                <div role="log" aria-label="Chat" className="flex-1 space-y-4 overflow-y-auto p-4">
                  {!turns.length && (
                    <div className="space-y-2">
                      <p className="text-muted-foreground">What are you looking for? You can start with one of these:</p>
                      {STARTERS.map((text) => (
                        <Button
                          key={text}
                          variant="outline"
                          className="h-auto min-h-10 w-full justify-start py-2 text-left whitespace-normal"
                          onClick={() => ask(text)}
                        >
                          {text}
                        </Button>
                      ))}
                    </div>
                  )}
                  {turns.map((turn, index) => (
                    <ChatTurn key={index} turn={turn} />
                  ))}
                  {isLoading && <TypingIndicator />}
                  {error !== null && (
                    <div ref={showNow} role="alert" className="scroll-mb-4 space-y-3 rounded-md border border-destructive/30 p-3">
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

                <form onSubmit={submit} className="space-y-2 border-t p-4">
                  <div className="flex gap-2">
                    <Input name="message" maxLength={500} autoComplete="off" placeholder="Ask a question..." aria-label="Your question" />
                    <Button type="submit" size="icon" disabled={isLoading} aria-label="Send">
                      <SendIcon aria-hidden />
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    AI answers can be wrong. Check the price and availability on the listing page.
                  </p>
                </form>
                <SheetClose asChild>
                  <Button variant="ghost" size="icon-sm" className="absolute top-3 right-3">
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
      <p className="ml-auto w-fit max-w-[85%] rounded-lg bg-primary px-3 py-2 wrap-anywhere text-primary-foreground">
        <span className="sr-only">You: </span>
        {question}
      </p>
      {answer && (
        <motion.div className="space-y-2" {...slideIn}>
          {/* Plain text on purpose: React escapes it, so HTML in a reply is never run. */}
          <p className="w-fit max-w-[85%] rounded-lg bg-muted px-3 py-2 wrap-anywhere whitespace-pre-line">
            <span className="sr-only">Assistant: </span>
            {answer.reply}
          </p>
          {answer.listings.map((listing) => (
            <SuggestionLink key={listing.listingId} listing={listing} />
          ))}
        </motion.div>
      )}
    </motion.div>
  );
}

function SuggestionLink({ listing }: { listing: Suggestion }) {
  return (
    <SheetClose asChild>
      {/* Without prefetch, because the API would count that as a view. */}
      <Link
        href={`/listings/${listing.listingId}`}
        prefetch={false}
        className="block space-y-1 rounded-md border p-3 outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        {listing.isAlternative && (
          <Badge variant="warning">
            <ArrowLeftRightIcon aria-hidden />
            Alternative, not an exact match
          </Badge>
        )}
        <p className="font-medium wrap-anywhere">{listing.title}</p>
        <p className="font-semibold">{formatPrice(listing.price)}</p>
        <p className="wrap-anywhere text-muted-foreground">
          {CONDITIONS[listing.condition]} · {listing.location}
        </p>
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
    <div ref={showNow} role="status" className="flex w-fit scroll-mb-4 items-center gap-1 rounded-lg bg-muted px-3 py-3">
      {isSlow ? <span className="mr-1">Still thinking…</span> : <span className="sr-only">The assistant is typing</span>}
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
  );
}
