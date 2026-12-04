import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ContactActions } from "@/components/contact-actions";
import { Gallery } from "@/components/gallery";
import { Icon } from "@/components/icons";
import { PriceBreakdown } from "@/components/price-breakdown";
import { ProductCard } from "@/components/product-card";
import { StatusBadge } from "@/components/status-badge";
import { StorefrontShell } from "@/components/storefront-shell";
import {
  loadPublishedProductBySlug,
  loadPublishedProducts,
} from "@/lib/catalog-server";
import { relatedProducts } from "@/lib/data";
import { productMessage } from "@/lib/site";

export const metadata: Metadata = {
  title: "Item details | Plug HQ",
  description: "A real Plug HQ sourced item with a transparent GHS price breakdown.",
};

async function ProductDetails({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [product, allProducts] = await Promise.all([
    loadPublishedProductBySlug(slug),
    loadPublishedProducts(),
  ]);
  if (!product) notFound();

  const related = relatedProducts(slug, allProducts);

  return (
    <>
      <nav className="flex items-center gap-1 text-xs text-muted">
        <Link href="/" className="hover:text-ink">Home</Link>
        <Icon name="chevronRight" className="size-3" />
        <Link href="/#catalog" className="hover:text-ink">Showcase</Link>
        <Icon name="chevronRight" className="size-3" />
        <span className="truncate font-semibold text-ink">{product.title}</span>
      </nav>

      <div className="mt-5 grid gap-8 lg:grid-cols-2 lg:gap-12">
        <Gallery art={product.art} title={product.title} images={product.images} />

        <div>
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={product.status} />
            <span className="rounded-full bg-canvas px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-muted">
              {product.category}
            </span>
          </div>
          <h1 className="mt-3 text-2xl font-black leading-tight tracking-tight sm:text-4xl">
            {product.title}
          </h1>
          <p className="mt-3 text-sm leading-7 text-muted">{product.description}</p>

          <div className="mt-5 rounded-2xl border border-line bg-white p-5 shadow-sm">
            <div className="mb-4 flex items-center justify-between">
              <p className="text-sm font-bold">Transparent price breakdown</p>
              <span className="rounded-lg bg-brand/25 px-2 py-1 text-[11px] font-bold">
                GHS
              </span>
            </div>
            <PriceBreakdown product={product} />
            <p className="mt-4 flex items-start gap-2 rounded-xl bg-canvas p-3 text-xs leading-5 text-muted">
              <Icon name="shield" className="mt-0.5 size-4 shrink-0" />
              Local delivery can change with your location. Confirm the final
              amount with our team before payment.
            </p>
          </div>

          <div className="mt-6">
            <p className="text-sm font-bold">Contact Plug HQ about this item</p>
            <div className="mt-3">
              <ContactActions compact message={productMessage(product.title)} />
            </div>
          </div>

          <div className="mt-7 grid gap-5 border-t border-line pt-6 sm:grid-cols-2">
            <div>
              <h2 className="text-sm font-bold">Specifications</h2>
              <dl className="mt-3 divide-y divide-line">
                {product.specifications.map((spec) => (
                  <div
                    key={spec.label}
                    className="flex justify-between gap-3 py-2 text-sm"
                  >
                    <dt className="text-muted">{spec.label}</dt>
                    <dd className="text-right font-semibold">{spec.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <div className="space-y-3 text-sm">
              <div className="flex items-center gap-2">
                <Icon name="location" className="size-4 text-muted" />
                <span>{product.location}</span>
              </div>
              <div className="flex items-center gap-2">
                <Icon name="truck" className="size-4 text-muted" />
                <span>{product.deliveredOn}</span>
              </div>
              <div className="flex items-center gap-2">
                <Icon name="camera" className="size-4 text-muted" />
                <span>
                  {product.source === "HYBRID_1688"
                    ? "Sourced via 1688 link import"
                    : "Photo taken by Plug HQ staff"}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <section className="mt-16">
        <div className="flex items-end justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-dark">
              More from the showcase
            </p>
            <h2 className="mt-2 text-2xl font-black sm:text-3xl">
              You might also like
            </h2>
          </div>
          <Link
            href="/#catalog"
            className="hidden items-center gap-1 text-sm font-bold sm:inline-flex"
          >
            View all <Icon name="arrowRight" className="size-4" />
          </Link>
        </div>
        <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
          {related.map((item) => (
            <ProductCard key={item.slug} product={item} />
          ))}
        </div>
      </section>
    </>
  );
}

function DetailsFallback() {
  return (
    <div className="mt-6 grid gap-8 lg:grid-cols-2">
      <div className="aspect-square rounded-2xl bg-line/60" />
      <div className="space-y-4">
        <div className="h-6 w-40 rounded-lg bg-line/60" />
        <div className="h-10 w-full rounded-lg bg-line/60" />
        <div className="h-24 w-full rounded-2xl bg-line/60" />
        <div className="h-12 w-full rounded-xl bg-line/60" />
      </div>
    </div>
  );
}

export default function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <StorefrontShell>
      <div className="container-page py-6 sm:py-10">
        <Suspense fallback={<DetailsFallback />}>
          <ProductDetails params={params} />
        </Suspense>
      </div>
    </StorefrontShell>
  );
}
