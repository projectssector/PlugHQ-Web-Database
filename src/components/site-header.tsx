import Link from "next/link";
import { CONTACT } from "@/lib/site";
import { Icon } from "@/components/icons";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white/95 backdrop-blur">
      <div className="hidden border-b border-line bg-ink text-white md:block">
        <div className="container-page flex h-9 items-center justify-between text-xs">
          <p className="inline-flex items-center gap-2">
            <Icon name="globe" className="size-3.5 text-brand" />
            We source from China and deliver across Ghana.
          </p>
          <div className="flex items-center gap-5 text-white/80">
            <span>{CONTACT.location}</span>
            <span>{CONTACT.email}</span>
            <a href={CONTACT.snapchatUrl} target="_blank" rel="noreferrer" className="hover:text-brand">
              {CONTACT.snapchatHandle}
            </a>
          </div>
        </div>
      </div>

      <div className="container-page flex h-16 items-center gap-3 sm:h-18 sm:gap-6">
        <Link href="/" className="flex shrink-0 items-center gap-2" aria-label="Plug HQ home">
          <span className="grid size-9 place-items-center rounded-xl bg-brand text-base font-black text-ink sm:size-10">
            P
          </span>
          <span className="text-xl font-black tracking-tight sm:text-2xl">
            Plug<span className="text-brand-dark">HQ</span>
          </span>
        </Link>

        <form action="/" method="GET" className="hidden flex-1 md:block">
          <label className="flex h-11 items-center gap-3 rounded-xl border border-line bg-canvas px-4 focus-within:border-ink">
            <Icon name="search" className="size-4 text-muted" />
            <input
              type="search"
              name="q"
              placeholder="Search past orders or available items..."
              className="w-full bg-transparent text-sm outline-none placeholder:text-muted"
            />
            <button
              type="submit"
              className="rounded-lg bg-ink px-4 py-1.5 text-xs font-bold text-white"
            >
              Search
            </button>
          </label>
        </form>

        <nav className="ml-auto flex items-center gap-1 text-sm font-semibold sm:gap-3">
          <Link href="/#catalog" className="hidden rounded-lg px-3 py-2 hover:bg-canvas sm:block">
            Shop
          </Link>
          <Link href="/request" className="hidden rounded-lg px-3 py-2 hover:bg-canvas md:block">
            Request an item
          </Link>
          <Link
            href="/request"
            className="rounded-xl bg-brand px-4 py-2.5 text-xs font-bold sm:text-sm"
          >
            Can&apos;t find it? Ask us
          </Link>
          <Link
            href="/login"
            className="hidden rounded-lg border border-line px-3 py-2 text-xs hover:bg-canvas lg:block"
          >
            Staff login
          </Link>
        </nav>
      </div>
    </header>
  );
}
