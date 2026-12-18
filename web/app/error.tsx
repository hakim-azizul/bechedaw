"use client";

import { TriangleAlertIcon } from "lucide-react";
import { useEffect } from "react";
import { MessagePage } from "@/components/layout/message-page";
import { Button } from "@/components/ui/button";

// Shown when a page fails unexpectedly, for example when the API cannot be reached.
export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => console.error(error), [error]);

  return (
    <MessagePage
      icon={<TriangleAlertIcon aria-hidden />}
      title="Something went wrong"
      text="We could not load this page. Please try again in a moment."
    >
      <Button variant="outline" onClick={retry}>
        Try again
      </Button>
    </MessagePage>
  );
}
