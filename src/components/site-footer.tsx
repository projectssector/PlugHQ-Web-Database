import Link from "next/link";
import { CONTACT, SOCIAL_LINKS } from "@/lib/site";
import { Icon } from "@/components/icons";

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-line bg-ink text-white">
      <div className="container-page grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="grid size-9 place-items-center rounded-xl bg-brand text-base font-black text-ink">
              P
            </span>
            <span className="text-xl font-black">
              Plug<span className="text-brand">HQ</span>
            </span>
          </div>
          <p className="mt-4 max-w-xs text-sm leading-6 text-white/65">
            Your China-to-Ghana sourcing partner. Find it on 1688, we handle the
            supplier, shipping and final delivery.
          </p>
        </div>
        <div>
          <h3 className="text-sm font-bold">Explore</h3>
          <ul className="mt-4 space-y-2 text-sm text-white/65">
            <li><Link href="/#catalog" className="hover:text-brand">Past orders</Link></li>
            <li><Link href="/#catalog" className="hover:text-brand">Available items</Link></li>
            <li><Link href="/request" className="hover:text-brand">Request an item</Link></li>
            <li><Link href="/login" className="hover:text-brand">Staff portal</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="text-sm font-bold">Contact</h3>
          <ul className="mt-4 space-y-2 text-sm text-white/65">
            {SOCIAL_LINKS.map((link) => (
              <li key={link.label}>
                <a href={link.href} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 hover:text-brand">
                  <Icon name={link.icon} className="size-4" />
                  {link.handle} on {link.label}
                </a>
              </li>
            ))}
            <li>{CONTACT.email}</li>
            <li>{CONTACT.location}</li>
          </ul>
        </div>
        <div>
          <h3 className="text-sm font-bold">How it works</h3>
          <ol className="mt-4 space-y-2 text-sm text-white/65">
            <li>1. Send us a link or photo</li>
            <li>2. We source and consolidate</li>
            <li>3. We ship to Ghana</li>
            <li>4. We deliver to your door</li>
          </ol>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-page flex flex-col gap-2 py-5 text-xs text-white/50 sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 Plug HQ. All rights reserved.</p>
          <p>Prices shown in Ghana Cedis (GHS).</p>
        </div>
      </div>
    </footer>
  );
}
