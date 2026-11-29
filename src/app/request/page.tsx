import type { Metadata } from "next";
import { Icon } from "@/components/icons";
import { RequestForm } from "@/components/request-form";
import { StorefrontShell } from "@/components/storefront-shell";

export const metadata: Metadata = {
  title: "Request an item | Plug HQ",
  description:
    "Ask Plug HQ to source any item from China and deliver it to you in Ghana.",
};

export default function RequestPage() {
  return (
    <StorefrontShell>
      <section className="border-b border-line bg-canvas">
        <div className="container-page py-10 sm:py-14">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-dark">
            Custom sourcing
          </p>
          <h1 className="mt-3 text-3xl font-black tracking-tight sm:text-5xl">
            Can&apos;t find it? Ask us.
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-muted sm:text-base">
            Paste a 1688 link, upload a photo or just tell us what you want. We
            will come back with an item price, shipping cost and delivery
            estimate in Ghana Cedis.
          </p>
        </div>
      </section>

      <section className="container-page grid gap-8 py-10 sm:py-14 lg:grid-cols-[1fr_320px]">
        <div className="rounded-2xl border border-line bg-white p-5 shadow-sm sm:p-8">
          <RequestForm />
        </div>
        <aside className="space-y-4">
          <div className="rounded-2xl border border-line bg-white p-5">
            <h2 className="text-sm font-bold">What happens next?</h2>
            <ol className="mt-4 space-y-4 text-sm text-muted">
              <li className="flex gap-3">
                <span className="grid size-7 shrink-0 place-items-center rounded-full bg-brand/25 text-xs font-black text-ink">
                  1
                </span>
                We review your item and confirm we can source it.
              </li>
              <li className="flex gap-3">
                <span className="grid size-7 shrink-0 place-items-center rounded-full bg-brand/25 text-xs font-black text-ink">
                  2
                </span>
                You receive a quote split into item, shipping and delivery.
              </li>
              <li className="flex gap-3">
                <span className="grid size-7 shrink-0 place-items-center rounded-full bg-brand/25 text-xs font-black text-ink">
                  3
                </span>
                After approval, we order, ship and deliver to your location.
              </li>
            </ol>
          </div>
          <div className="rounded-2xl bg-ink p-5 text-white">
            <Icon name="shield" className="size-6 text-brand" />
            <h2 className="mt-3 font-bold">No public pricing guesswork</h2>
            <p className="mt-2 text-sm leading-6 text-white/70">
              Shipping depends on weight, size and destination. Our team gives
              you the exact figure before you pay.
            </p>
          </div>
        </aside>
      </section>
    </StorefrontShell>
  );
}
