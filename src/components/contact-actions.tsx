import Link from "next/link";
import { CONTACT, whatsappLink } from "@/lib/site";
import { Icon } from "@/components/icons";

export function ContactActions({
  message,
  compact = false,
}: {
  message: string;
  compact?: boolean;
}) {
  return (
    <div className={compact ? "flex flex-wrap gap-2" : "grid gap-2 sm:grid-cols-3"}>
      <a
        href={CONTACT.snapchatUrl}
        target="_blank"
        rel="noreferrer"
        className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-brand px-4 py-3 text-sm font-bold text-ink transition hover:bg-brand-dark"
      >
        <Icon name="snapchat" className="size-4" />
        {CONTACT.snapchatHandle}
      </a>
      <a
        href={whatsappLink(message)}
        target="_blank"
        rel="noreferrer"
        className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#25d366] px-4 py-3 text-sm font-bold text-white transition hover:bg-[#1eb857]"
      >
        <Icon name="whatsapp" className="size-4" />
        Chat on WhatsApp
      </a>
      <a
        href={`tel:${CONTACT.whatsappNumber}`}
        className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-line bg-white px-4 py-3 text-sm font-bold text-ink transition hover:bg-canvas"
      >
        <Icon name="phone" className="size-4" />
        Call Plug HQ
      </a>
      {!compact ? (
        <Link
          href="/request"
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-line bg-white px-4 py-3 text-sm font-bold text-muted transition hover:bg-canvas sm:col-span-3"
        >
          <Icon name="sparkle" className="size-4" />
          Or send a custom sourcing request
        </Link>
      ) : null}
    </div>
  );
}
