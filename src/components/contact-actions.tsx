import Link from "next/link";
import { SOCIAL_LINKS, whatsappLink } from "@/lib/site";
import { Icon } from "@/components/icons";

export function ContactActions({
  message,
  compact = false,
}: {
  message: string;
  compact?: boolean;
}) {
  return (
    <div className={compact ? "flex flex-wrap gap-2" : "grid gap-2 sm:grid-cols-2 lg:grid-cols-4"}>
      {SOCIAL_LINKS.map((link) => (
        <a
          key={link.label}
          href={link.icon === "whatsapp" ? whatsappLink(message) : link.href}
          target="_blank"
          rel="noreferrer"
          aria-label={`${link.label}: ${link.handle}`}
          className={`inline-flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold transition ${link.className}`}
        >
          <Icon name={link.icon} className="size-4" />
          {link.handle}
        </a>
      ))}
      {!compact ? (
        <Link
          href="/request"
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-line bg-white px-4 py-3 text-sm font-bold text-muted transition hover:bg-canvas sm:col-span-2 lg:col-span-4"
        >
          <Icon name="sparkle" className="size-4" />
          Or send a custom sourcing request
        </Link>
      ) : null}
    </div>
  );
}
