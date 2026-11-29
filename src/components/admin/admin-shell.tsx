"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon, type IconName } from "@/components/icons";

const navigation: { href: string; label: string; icon: IconName }[] = [
  { href: "/admin", label: "Overview", icon: "dashboard" },
  { href: "/admin/listings", label: "Listings", icon: "tag" },
  { href: "/admin/listings/new", label: "Add listing", icon: "plus" },
  { href: "/admin/import", label: "1688 importer", icon: "sparkle" },
  { href: "/admin/requests", label: "Requests", icon: "inbox" },
];

export function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const current = navigation.find(
    (item) =>
      item.href === pathname ||
      (item.href !== "/admin" && pathname.startsWith(item.href)),
  );

  return (
    <div className="min-h-screen bg-canvas lg:flex">
      {open ? (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-40 bg-ink/50 lg:hidden"
        />
      ) : null}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-ink text-white transition-transform lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-white/10 px-5">
          <Link href="/admin" className="flex items-center gap-2" onClick={() => setOpen(false)}>
            <span className="grid size-9 place-items-center rounded-xl bg-brand text-base font-black text-ink">
              P
            </span>
            <span className="text-lg font-black">
              Plug<span className="text-brand">HQ</span>
              <span className="ml-2 rounded-md bg-white/10 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-white/70">
                Admin
              </span>
            </span>
          </Link>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close menu"
            className="text-white/70 lg:hidden"
          >
            <Icon name="close" className="size-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 p-4">
          <p className="px-3 py-2 text-[10px] font-bold uppercase tracking-[0.2em] text-white/40">
            Workspace
          </p>
          {navigation.map((item) => {
            const active =
              item.href === "/admin"
                ? pathname === "/admin"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
                  active
                    ? "bg-brand text-ink"
                    : "text-white/70 hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon name={item.icon} className="size-4.5" />
                {item.label}
                {item.label === "Requests" ? (
                  <span className="ml-auto rounded-full bg-white/15 px-2 py-0.5 text-[10px] text-white/80">
                    3
                  </span>
                ) : null}
              </Link>
            );
          })}
          <p className="px-3 pb-2 pt-6 text-[10px] font-bold uppercase tracking-[0.2em] text-white/40">
            Access
          </p>
          <div className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-white/45">
            <Icon name="users" className="size-4.5" />
            Team seats
            <span className="ml-auto text-xs">3 / 10</span>
          </div>
        </nav>

        <div className="border-t border-white/10 p-4">
          <Link
            href="/"
            className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-white/70 hover:bg-white/10 hover:text-white"
          >
            <Icon name="external" className="size-4.5" />
            View storefront
          </Link>
          <div className="mt-3 flex items-center gap-3 rounded-xl bg-white/5 p-3">
            <span className="grid size-9 place-items-center rounded-full bg-brand text-xs font-black text-ink">
              PK
            </span>
            <div className="min-w-0">
              <p className="truncate text-xs font-bold">Plug HQ Owner</p>
              <p className="text-[10px] text-white/50">owner@plughq.example</p>
            </div>
          </div>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-line bg-white px-4 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label="Open menu"
            className="rounded-lg border border-line p-2 lg:hidden"
          >
            <Icon name="menu" className="size-5" />
          </button>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted">
              Plug HQ admin
            </p>
            <p className="text-sm font-bold">{current?.label ?? "Overview"}</p>
          </div>
          <div className="ml-auto flex items-center gap-2 sm:gap-3">
            <label className="hidden h-10 items-center gap-2 rounded-xl border border-line bg-canvas px-3 sm:flex">
              <Icon name="search" className="size-4 text-muted" />
              <input
                type="search"
                placeholder="Search admin..."
                className="w-40 bg-transparent text-xs outline-none placeholder:text-muted"
              />
            </label>
            <span className="rounded-xl border border-line px-3 py-2 text-[10px] font-bold uppercase tracking-wide text-muted">
              Owner
            </span>
            <span className="grid size-9 place-items-center rounded-full bg-brand text-xs font-black lg:hidden">
              PK
            </span>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
