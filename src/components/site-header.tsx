"use client";

import Link from "next/link";
import { useState } from "react";
import { CONTACT, getAdminUrl, SOCIAL_LINKS } from "@/lib/site";
import { Icon } from "@/components/icons";

export function SiteHeader() {
  const adminUrl = getAdminUrl();
  const [menuOpen, setMenuOpen] = useState(false);
  const [staffClicks, setStaffClicks] = useState(0);

  function handleStaffLogin() {
    const next = staffClicks + 1;
    if (next < 3) {
      setStaffClicks(next);
      return;
    }
    setStaffClicks(0);
    const password = window.prompt("Enter staff password");
    if (password === "importation2020") {
      window.location.href = adminUrl ?? "/login";
    } else if (password !== null) {
      window.alert("Incorrect password");
    }
  }

  return (
    <>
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
              {SOCIAL_LINKS.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`${link.label}: ${link.handle}`}
                  className="transition hover:text-brand"
                >
                  <Icon name={link.icon} className="size-4" />
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="container-page flex h-16 items-center gap-3 sm:h-18 sm:gap-6">
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label="Open menu"
            className="flex shrink-0 items-center gap-2"
          >
            <span className="grid size-9 place-items-center rounded-xl bg-brand text-base font-black text-ink sm:size-10">
              P
            </span>
            <span className="text-xl font-black tracking-tight sm:text-2xl">
              Plug<span className="text-brand-dark">HQ</span>
            </span>
          </button>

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
          </nav>
        </div>
      </header>

      {menuOpen ? (
        <div className="fixed inset-0 z-50">
          <button
            type="button"
            aria-label="Close menu"
            onClick={() => setMenuOpen(false)}
            className="absolute inset-0 bg-black/40"
          />
          <aside className="absolute left-0 top-0 flex h-full w-72 max-w-[85vw] flex-col border-r border-line bg-white p-5 shadow-xl">
            <div className="flex items-center justify-between">
              <span className="text-xl font-black tracking-tight">
                Plug<span className="text-brand-dark">HQ</span>
              </span>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                className="rounded-lg border border-line px-3 py-1.5 text-xs font-bold"
              >
                Close
              </button>
            </div>
            <nav className="mt-6 flex flex-col gap-2 text-sm font-semibold">
              <Link href="/" onClick={() => setMenuOpen(false)} className="rounded-lg px-3 py-2 hover:bg-canvas">
                Home
              </Link>
              <Link href="/#catalog" onClick={() => setMenuOpen(false)} className="rounded-lg px-3 py-2 hover:bg-canvas">
                Shop
              </Link>
              <Link href="/request" onClick={() => setMenuOpen(false)} className="rounded-lg px-3 py-2 hover:bg-canvas">
                Request an item
              </Link>
              <Link href="/importer" onClick={() => setMenuOpen(false)} className="rounded-lg px-3 py-2 hover:bg-canvas">
                1688 importer
              </Link>
            </nav>
            <div className="mt-auto border-t border-line pt-4">
              <button
                type="button"
                onClick={handleStaffLogin}
                className="w-full rounded-xl border border-line px-4 py-3 text-sm font-bold hover:bg-canvas"
              >
                Staff login
              </button>
            </div>
          </aside>
        </div>
      ) : null}
    </>
  );
}
