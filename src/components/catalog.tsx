"use client";

import { useMemo, useState } from "react";
import type { ListingStatus, Product } from "@/lib/data";
import { CATEGORIES } from "@/lib/site";
import { Icon } from "@/components/icons";
import { ProductCard } from "@/components/product-card";

type StatusFilter = ListingStatus | "ALL";

const statusOptions: { value: StatusFilter; label: string }[] = [
  { value: "ALL", label: "All items" },
  { value: "PAST_ORDER_SOLD", label: "Previously sold" },
  { value: "IN_TRANSIT", label: "In transit" },
  { value: "AVAILABLE_TO_ORDER", label: "Available to order" },
];

export function Catalog({
  products,
  initialQuery = "",
  initialCategory = "",
}: {
  products: Product[];
  initialQuery?: string;
  initialCategory?: string;
}) {
  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState(initialCategory);
  const [status, setStatus] = useState<StatusFilter>("ALL");
  const [sort, setSort] = useState("recent");

  const visible = useMemo(() => {
    const text = query.trim().toLowerCase();
    const result = products.filter((product) => {
      const matchesText =
        !text ||
        product.title.toLowerCase().includes(text) ||
        product.description.toLowerCase().includes(text) ||
        product.category.toLowerCase().includes(text);
      const matchesCategory = !category || product.category === category;
      const matchesStatus = status === "ALL" || product.status === status;
      return matchesText && matchesCategory && matchesStatus;
    });

    if (sort === "low") {
      return [...result].sort(
        (a, b) =>
          a.itemPrice + a.shippingAndMargin - (b.itemPrice + b.shippingAndMargin),
      );
    }
    if (sort === "high") {
      return [...result].sort(
        (a, b) =>
          b.itemPrice + b.shippingAndMargin - (a.itemPrice + a.shippingAndMargin),
      );
    }
    return result;
  }, [products, query, category, status, sort]);

  return (
    <section id="catalog" className="scroll-mt-24 bg-canvas py-12 sm:py-16">
      <div className="container-page">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-dark">
              The showcase
            </p>
            <h2 className="mt-2 text-2xl font-black tracking-tight sm:text-3xl">
              Past orders &amp; items you can order
            </h2>
            <p className="mt-2 max-w-xl text-sm text-muted">
              Real products we have sourced from China, with the item cost and
              shipping shown separately so you know exactly what you pay for.
            </p>
          </div>
          <p className="text-sm font-semibold text-muted">
            {visible.length} {visible.length === 1 ? "item" : "items"}
          </p>
        </div>

        <div className="mt-7 flex flex-col gap-3 rounded-2xl border border-line bg-white p-3 sm:flex-row sm:items-center">
          <label className="flex h-11 flex-1 items-center gap-2 rounded-xl bg-canvas px-3">
            <Icon name="search" className="size-4 text-muted" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search items, categories or specs..."
              className="w-full bg-transparent text-sm outline-none placeholder:text-muted"
            />
          </label>
          <label className="flex h-11 items-center gap-2 rounded-xl border border-line px-3">
            <Icon name="filter" className="size-4 text-muted" />
            <select
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              className="bg-transparent pr-2 text-sm font-semibold outline-none"
              aria-label="Filter by category"
            >
              <option value="">All categories</option>
              {CATEGORIES.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>
          <label className="flex h-11 items-center gap-2 rounded-xl border border-line px-3">
            <select
              value={sort}
              onChange={(event) => setSort(event.target.value)}
              className="bg-transparent pr-2 text-sm font-semibold outline-none"
              aria-label="Sort items"
            >
              <option value="recent">Recently added</option>
              <option value="low">Lowest price</option>
              <option value="high">Highest price</option>
            </select>
          </label>
        </div>

        <div className="no-scrollbar mt-4 flex gap-2 overflow-x-auto pb-1">
          {statusOptions.map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => setStatus(option.value)}
              className={`shrink-0 rounded-full border px-4 py-2 text-xs font-bold transition ${
                status === option.value
                  ? "border-ink bg-ink text-white"
                  : "border-line bg-white text-muted hover:border-ink hover:text-ink"
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>

        {visible.length ? (
          <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
            {visible.map((product) => (
              <ProductCard key={product.slug} product={product} />
            ))}
          </div>
        ) : (
          <div className="mt-6 rounded-2xl border border-dashed border-line bg-white p-10 text-center">
            <p className="text-lg font-bold">No items match those filters</p>
            <p className="mt-2 text-sm text-muted">
              Send us what you want and we will source it from China for you.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
