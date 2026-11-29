"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { totalFor, type Product } from "@/lib/data";
import { formatGHS } from "@/lib/site";
import { Icon } from "@/components/icons";
import { ProductArt } from "@/components/product-art";
import { StatusBadge } from "@/components/status-badge";

export function AdminListingsTable({ products }: { products: Product[] }) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("ALL");

  const visible = useMemo(
    () =>
      products.filter((product) => {
        const matchesText = product.title
          .toLowerCase()
          .includes(query.trim().toLowerCase());
        const matchesStatus = status === "ALL" || product.status === status;
        return matchesText && matchesStatus;
      }),
    [products, query, status],
  );

  return (
    <div className="rounded-2xl border border-line bg-white">
      <div className="flex flex-col gap-3 border-b border-line p-4 sm:flex-row sm:items-center">
        <label className="flex h-10 flex-1 items-center gap-2 rounded-xl border border-line px-3">
          <Icon name="search" className="size-4 text-muted" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search listings..."
            className="w-full bg-transparent text-sm outline-none placeholder:text-muted"
          />
        </label>
        <label className="flex h-10 items-center gap-2 rounded-xl border border-line px-3">
          <select
            value={status}
            onChange={(event) => setStatus(event.target.value)}
            className="bg-transparent pr-3 text-xs font-bold outline-none"
            aria-label="Filter listings by status"
          >
            <option value="ALL">All statuses</option>
            <option value="PAST_ORDER_SOLD">Previously sold</option>
            <option value="IN_TRANSIT">In transit</option>
            <option value="AVAILABLE_TO_ORDER">Available to order</option>
          </select>
        </label>
        <Link
          href="/admin/listings/new"
          className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-ink px-4 text-xs font-bold text-white"
        >
          <Icon name="plus" className="size-4" />
          New listing
        </Link>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="bg-canvas text-[11px] uppercase tracking-wide text-muted">
            <tr>
              <th className="px-4 py-3 font-bold">Item</th>
              <th className="px-4 py-3 font-bold">Status</th>
              <th className="px-4 py-3 font-bold">Source</th>
              <th className="px-4 py-3 font-bold">Price breakdown</th>
              <th className="px-4 py-3 font-bold">Published</th>
              <th className="px-4 py-3 font-bold">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {visible.map((product) => (
              <tr key={product.slug} className="hover:bg-canvas/60">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="size-11 shrink-0 overflow-hidden rounded-lg border border-line">
                      <ProductArt art={product.art} className="size-full" />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate font-bold">{product.title}</p>
                      <p className="text-xs text-muted">{product.category}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <StatusBadge status={product.status} />
                </td>
                <td className="px-4 py-3 text-xs text-muted">
                  {product.source === "HYBRID_1688" ? "1688 import" : "Camera upload"}
                </td>
                <td className="px-4 py-3">
                  <p className="font-bold">{formatGHS(totalFor(product))}</p>
                  <p className="text-xs text-muted">
                    {formatGHS(product.itemPrice)} + {formatGHS(product.shippingAndMargin)} + {formatGHS(product.localDelivery)}
                  </p>
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${
                      product.isPublished
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {product.isPublished ? "Live" : "Draft"}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex gap-1">
                    <Link
                      href={`/item/${product.slug}`}
                      target="_blank"
                      className="rounded-lg border border-line p-2 text-muted hover:text-ink"
                      aria-label={`View ${product.title}`}
                    >
                      <Icon name="eye" className="size-4" />
                    </Link>
                    <Link
                      href="/admin/listings/new"
                      className="rounded-lg border border-line p-2 text-muted hover:text-ink"
                      aria-label={`Edit ${product.title}`}
                    >
                      <Icon name="edit" className="size-4" />
                    </Link>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="border-t border-line p-4 text-xs text-muted">
        Showing {visible.length} of {products.length} listings
      </div>
    </div>
  );
}
