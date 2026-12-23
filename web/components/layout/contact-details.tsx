import { MailIcon, MapPinIcon } from "lucide-react";

// Placeholder details, because this is a demo project (Q-97).
export const CONTACT = { email: "support@bechedaw.com", location: "Dhaka, Bangladesh" };

export function ContactDetails() {
  return (
    <address className="space-y-2 text-sm text-muted-foreground not-italic">
      <a href={`mailto:${CONTACT.email}`} className="flex items-center gap-2 hover:text-primary">
        <MailIcon className="size-4" aria-hidden /> {CONTACT.email}
      </a>
      <p className="flex items-center gap-2">
        <MapPinIcon className="size-4" aria-hidden /> {CONTACT.location}
      </p>
    </address>
  );
}
