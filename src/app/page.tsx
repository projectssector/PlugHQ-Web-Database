import { Suspense } from "react";
import Link from "next/link";
import { Catalog } from "@/components/catalog";
import { ContactActions } from "@/components/contact-actions";
import { Icon, type IconName } from "@/components/icons";
import { ProductArt } from "@/components/product-art";
import { StorefrontShell } from "@/components/storefront-shell";
import { loadPublishedProducts } from "@/lib/catalog-server";
import { CATEGORIES, productMessage } from "@/lib/site";

const steps: { icon: IconName; title: string; text: string }[] = [
  {
    icon: "link",
    title: "Send a link or photo",
    text: "Share a 1688 link, a screenshot or just describe what you want.",
  },
  {
    icon: "box",
    title: "We source & verify",
    text: "Our team contacts the supplier, checks the item and confirms pricing.",
  },
  {
    icon: "truck",
    title: "We ship to Ghana",
    text: "Your order is consolidated, shipped and cleared for local delivery.",
  },
  {
    icon: "location",
    title: "Delivered to you",
    text: "We bring it to your door anywhere in Ghana and share tracking updates.",
  },
];

type HomeParams = {
  q?: string | string[];
  category?: string | string[];
};

function firstValue(value: string | string[] | undefined) {
  if (Array.isArray(value)) return value[0] ?? "";
  return value ?? "";
}

async function CatalogSection({ searchParams }: { searchParams: Promise<HomeParams> }) {
  const params = await searchParams;
  const products = await loadPublishedProducts();
  return (
    <Catalog
      products={products}
      initialQuery={firstValue(params.q)}
      initialCategory={firstValue(params.category)}
    />
  );
}

function CatalogFallback() {
  return (
    <section className="bg-canvas py-12 sm:py-16">
      <div className="container-page">
        <div className="h-8 w-72 rounded-lg bg-line/60" />
        <div className="mt-7 h-11 rounded-xl bg-line/60" />
        <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, index) => (
            <div
              key={index}
              className="aspect-[3/4] rounded-2xl border border-line bg-white"
            />
          ))}
        </div>
      </div>
    </section>
  );
}

export default function Home({ searchParams }: { searchParams: Promise<HomeParams> }) {
  return (
    <StorefrontShell>
      <section className="border-b border-line">
        <div className="container-page grid gap-10 py-10 sm:py-14 lg:grid-cols-2 lg:items-center lg:py-20">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-brand/25 px-3 py-1.5 text-xs font-bold text-ink">
              <Icon name="sparkle" className="size-3.5" />
              China sourcing, Ghana delivery
            </span>
            <h1 className="mt-5 text-4xl font-black leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
              Found it in China?
              <br />
              <span className="rounded-lg bg-brand px-2">We&apos;ll get it here.</span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-muted sm:text-lg">
              Plug HQ orders from 1688, ships to Ghana and delivers to your door.
              Browse real past orders with honest item and shipping costs, or ask
              us to find anything you need.
            </p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/request"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand px-6 py-3.5 text-sm font-bold transition hover:bg-brand-dark"
              >
                Request an item
                <Icon name="arrowRight" className="size-4" />
              </Link>
              <Link
                href="#catalog"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-line px-6 py-3.5 text-sm font-bold transition hover:bg-canvas"
              >
                Browse past orders
                <Icon name="chevronRight" className="size-4" />
              </Link>
            </div>
            <div className="mt-8 grid grid-cols-3 gap-3 border-t border-line pt-6 text-center sm:text-left">
              <div>
                <p className="text-xl font-black sm:text-2xl">200+</p>
                <p className="text-xs text-muted">items delivered</p>
              </div>
              <div>
                <p className="text-xl font-black sm:text-2xl">7–14 days</p>
                <p className="text-xs text-muted">ship to Ghana</p>
              </div>
              <div>
                <p className="text-xl font-black sm:text-2xl">GHS</p>
                <p className="text-xs text-muted">clear pricing</p>
              </div>
            </div>
          </div>

          <div className="relative mx-auto grid w-full max-w-lg grid-cols-2 gap-3 sm:gap-4">
            <div className="col-span-2 overflow-hidden rounded-3xl border border-line bg-canvas shadow-lg">
              <ProductArt art={5} className="aspect-[16/10] w-full object-cover" />
            </div>
            <div className="overflow-hidden rounded-2xl border border-line bg-canvas shadow-md">
              <ProductArt art={2} className="aspect-square w-full" />
            </div>
            <div className="overflow-hidden rounded-2xl border border-line bg-canvas shadow-md">
              <ProductArt art={6} className="aspect-square w-full" />
            </div>
            <div className="col-span-2 flex items-center justify-between gap-3 rounded-2xl bg-ink px-4 py-3 text-white sm:px-5">
              <div>
                <p className="text-xs text-white/60">Latest order showcase</p>
                <p className="text-sm font-bold">Real Plug HQ orders</p>
              </div>
              <Link
                href="/#catalog"
                className="inline-flex items-center gap-1 text-xs font-bold text-brand"
              >
                View <Icon name="arrowRight" className="size-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-line">
        <div className="container-page no-scrollbar flex gap-2 overflow-x-auto py-4 sm:gap-3 sm:py-5">
          {CATEGORIES.map((category, index) => (
            <Link
              key={category}
              href={`/?category=${encodeURIComponent(category)}#catalog`}
              className="flex shrink-0 items-center gap-2 rounded-xl border border-line bg-white px-4 py-2.5 text-xs font-bold transition hover:border-ink sm:text-sm"
            >
              <span className="grid size-7 place-items-center rounded-lg bg-canvas text-[11px] font-black text-muted">
                {String(index + 1).padStart(2, "0")}
              </span>
              {category}
            </Link>
          ))}
        </div>
      </section>

      <Suspense fallback={<CatalogFallback />}>
        <CatalogSection searchParams={searchParams} />
      </Suspense>

      <section className="container-page py-12 sm:py-16">
        <div className="flex flex-col gap-2">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-dark">
            How Plug HQ works
          </p>
          <h2 className="text-2xl font-black tracking-tight sm:text-3xl">
            From a link in China to your door in Ghana
          </h2>
        </div>
        <div className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, index) => (
            <div
              key={step.title}
              className="rounded-2xl border border-line bg-white p-5 transition hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <span className="grid size-10 place-items-center rounded-xl bg-brand/25">
                  <Icon name={step.icon} className="size-5" />
                </span>
                <span className="text-2xl font-black text-line">
                  0{index + 1}
                </span>
              </div>
              <h3 className="mt-4 font-bold">{step.title}</h3>
              <p className="mt-1.5 text-sm leading-6 text-muted">{step.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="container-page pb-16">
        <div className="grid gap-8 rounded-3xl bg-ink p-6 text-white sm:p-10 lg:grid-cols-2 lg:items-center">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand">
              Can&apos;t find it?
            </p>
            <h2 className="mt-3 text-3xl font-black leading-tight sm:text-4xl">
              Ask us to source it for you.
            </h2>
            <p className="mt-3 max-w-lg text-sm leading-6 text-white/70">
              Send a photo, a 1688 link or just a description. We&apos;ll reply with
              an item price, shipping cost and local delivery options.
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/request"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand px-6 py-3 text-sm font-bold text-ink"
              >
                Send a request
                <Icon name="arrowRight" className="size-4" />
              </Link>
              <ContactActions
                compact
                message={productMessage("a custom item I need sourced")}
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl bg-white/5 p-5">
              <p className="text-xs text-white/60">Item price</p>
              <p className="mt-2 text-2xl font-black text-brand">You see it</p>
              <p className="mt-1 text-xs text-white/60">No hidden markups.</p>
            </div>
            <div className="rounded-2xl bg-white/5 p-5">
              <p className="text-xs text-white/60">Shipping + service</p>
              <p className="mt-2 text-2xl font-black text-brand">You see it</p>
              <p className="mt-1 text-xs text-white/60">Based on weight and size.</p>
            </div>
            <div className="col-span-2 flex items-center gap-3 rounded-2xl border border-white/10 p-5">
              <Icon name="shield" className="size-6 text-brand" />
              <p className="text-sm text-white/75">
                Every showcase item is a real order handled by the Plug HQ team.
              </p>
            </div>
          </div>
        </div>
      </section>
    </StorefrontShell>
  );
}
