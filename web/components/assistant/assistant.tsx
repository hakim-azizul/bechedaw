"use client";

import { ArrowLeftRightIcon, BotIcon, RefreshCwIcon, SendIcon } from "lucide-react";
import Link from "next/link";
import { type FormEvent, useEffect, useRef, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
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

// Floating button and chat panel of the Bechedaw Assistant (docs/product/ai-assistant.md).
// The chat stays while the visitor changes pages, and is gone after a reload.
export function Assistant({ isLoggedIn }: { isLoggedIn: boolean }) {
  const [turns, setTurns] = useState<Turn[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<unknown>(null);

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
    <Sheet>
      <SheetTrigger asChild>
        <Button size="icon-lg" className="fixed right-4 bottom-4 z-30 rounded-full shadow-lg" aria-label="Open Bechedaw Assistant">
          <BotIcon className="size-6" aria-hidden />
        </Button>
      </SheetTrigger>
      <SheetContent className="gap-0 data-[side=right]:w-full data-[side=right]:sm:max-w-md">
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
      </SheetContent>
    </Sheet>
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
    <div ref={ref} className="scroll-mt-4 space-y-4">
      <p className="ml-auto w-fit max-w-[85%] rounded-lg bg-primary px-3 py-2 wrap-anywhere text-primary-foreground">
        <span className="sr-only">You: </span>
        {question}
      </p>
      {answer && (
        <div className="space-y-2">
          {/* Plain text on purpose: React escapes it, so HTML in a reply is never run. */}
          <p className="w-fit max-w-[85%] rounded-lg bg-muted px-3 py-2 wrap-anywhere whitespace-pre-line">
            <span className="sr-only">Assistant: </span>
            {answer.reply}
          </p>
          {answer.listings.map((listing) => (
            <SuggestionLink key={listing.listingId} listing={listing} />
          ))}
        </div>
      )}
    </div>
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
      {[0, 150, 300].map((delay) => (
        <span
          key={delay}
          className="size-2 animate-bounce rounded-full bg-muted-foreground"
          style={{ animationDelay: `${delay}ms` }}
          aria-hidden
        />
      ))}
    </div>
  );
}
