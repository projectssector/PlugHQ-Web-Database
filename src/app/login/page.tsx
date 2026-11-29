import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/icons";

export const metadata: Metadata = { title: "Staff login | Plug HQ" };

export default function LoginPage() {
  return (
    <main className="grid min-h-screen lg:grid-cols-2">
      <section className="hidden flex-col justify-between bg-ink p-12 text-white lg:flex">
        <Link href="/" className="flex items-center gap-2">
          <span className="grid size-10 place-items-center rounded-xl bg-brand text-lg font-black text-ink">
            P
          </span>
          <span className="text-2xl font-black">
            Plug<span className="text-brand">HQ</span>
          </span>
        </Link>
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand">
            Restricted access
          </p>
          <h1 className="mt-4 max-w-md text-4xl font-black leading-tight">
            The workspace behind every delivered order.
          </h1>
          <p className="mt-4 max-w-md text-sm leading-7 text-white/65">
            Publish listings, review 1688 drafts and manage customer sourcing
            requests from one mobile-friendly admin panel.
          </p>
          <div className="mt-8 flex gap-3 text-xs font-bold">
            <span className="rounded-lg bg-white/10 px-3 py-2">Max 10 staff</span>
            <span className="rounded-lg bg-white/10 px-3 py-2">No public signup</span>
          </div>
        </div>
        <p className="text-xs text-white/40">© 2026 Plug HQ</p>
      </section>

      <section className="flex items-center justify-center bg-canvas p-5 sm:p-10">
        <div className="w-full max-w-md">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-bold text-muted hover:text-ink"
          >
            <Icon name="arrowLeft" className="size-4" />
            Back to store
          </Link>
          <div className="mt-6 rounded-2xl border border-line bg-white p-6 shadow-sm sm:p-8">
            <span className="grid size-11 place-items-center rounded-xl bg-brand/25">
              <Icon name="shield" className="size-5" />
            </span>
            <h2 className="mt-5 text-2xl font-black">Staff sign in</h2>
            <p className="mt-2 text-sm text-muted">
              Test mode: admin access is open. No credentials required.
            </p>

            <Link
              href="/admin"
              className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-ink px-5 py-3 text-sm font-bold hover:bg-ink hover:text-white"
            >
              Enter admin panel
              <Icon name="arrowRight" className="size-4" />
            </Link>

            <div className="my-5 flex items-center gap-3 text-[10px] font-bold uppercase tracking-widest text-muted">
              <span className="h-px flex-1 bg-line" />
              Optional sign-in form
              <span className="h-px flex-1 bg-line" />
            </div>

            <form action="/admin" className="space-y-4">
              <label className="block text-xs font-bold">
                Email address
                <input
                  type="email"
                  name="email"
                  placeholder="you@plughq.example"
                  className="mt-1.5 w-full rounded-xl border border-line px-3.5 py-3 text-sm outline-none focus:border-ink"
                />
              </label>
              <label className="block text-xs font-bold">
                Password
                <input
                  type="password"
                  name="password"
                  placeholder="Enter your password"
                  className="mt-1.5 w-full rounded-xl border border-line px-3.5 py-3 text-sm outline-none focus:border-ink"
                />
              </label>
              <button
                type="submit"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand px-5 py-3 text-sm font-bold hover:bg-brand-dark"
              >
                Sign in
                <Icon name="arrowRight" className="size-4" />
              </button>
            </form>

            <p className="mt-5 rounded-xl bg-canvas p-3 text-xs leading-5 text-muted">
              Test mode: every admin page is open without a password. Supabase
              authentication and the 10-user cap will be connected before real
              customers use the site.
            </p>
          </div>
          <p className="mt-4 text-center text-xs text-muted">
            Need access? Contact the Plug HQ owner on Snapchat.
          </p>
        </div>
      </section>
    </main>
  );
}
