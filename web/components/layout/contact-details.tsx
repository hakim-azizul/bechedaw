import { MailIcon, MapPinIcon } from "lucide-react";

// Placeholder details, because this is a demo project (Q-97).
export function ContactDetails() {
  return (
    <address className="space-y-2 text-sm text-muted-foreground not-italic">
      <a href="mailto:support@bechedaw.com" className="flex items-center gap-2 hover:text-primary">
        <MailIcon className="size-4" aria-hidden /> support@bechedaw.com
      </a>
      <p className="flex items-center gap-2">
        <MapPinIcon className="size-4" aria-hidden /> Dhaka, Bangladesh
      </p>
    </address>
  );
}
