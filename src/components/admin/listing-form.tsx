"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import type { ListingStatus, Product, Specification } from "@/lib/data";
import { CATEGORIES, formatGHS } from "@/lib/site";
import { Icon } from "@/components/icons";
import { ProductArt } from "@/components/product-art";
import { StatusBadge } from "@/components/status-badge";

const fieldClass =
  "mt-1.5 w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-ink";

const statuses: ListingStatus[] = [
  "AVAILABLE_TO_ORDER",
  "IN_TRANSIT",
  "PAST_ORDER_SOLD",
];

export function ListingForm() {
  const [tab, setTab] = useState<"camera" | "import">("camera");
  const [saved, setSaved] = useState(false);
  const [photoName, setPhotoName] = useState("");
  const [specs, setSpecs] = useState<Specification[]>([
    { label: "Colour", value: "" },
  ]);
  const [form, setForm] = useState({
    title: "",
    description: "",
    category: CATEGORIES[0] as string,
    status: "AVAILABLE_TO_ORDER" as ListingStatus,
    itemPrice: "",
    shipping: "",
    delivery: "",
    weight: "",
    internalNotes: "",
    publish: true,
  });

  function update<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm({ ...form, [key]: value });
    setSaved(false);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaved(true);
  }

  const preview: Product = {
    slug: "preview",
    title: form.title || "Your item title",
    description: form.description || "Item description will appear here.",
    category: form.category,
    status: form.status,
    art: 5,
    itemPrice: Number(form.itemPrice) || 0,
    shippingAndMargin: Number(form.shipping) || 0,
    localDelivery: Number(form.delivery) || 0,
    specifications: specs.filter((spec) => spec.label && spec.value),
    source: tab === "camera" ? "MANUAL_CAMERA" : "HYBRID_1688",
    location: "Accra, Ghana",
    deliveredOn: "Ready to order",
    isPublished: form.publish,
    images: [],
  };

  return (
    <form onSubmit={handleSubmit} className="grid gap-6 xl:grid-cols-[1fr_360px]">
      <div className="space-y-5">
        <div className="rounded-2xl border border-line bg-white p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-sm font-bold">1. Item media</h2>
              <p className="mt-1 text-xs text-muted">
                Snap a photo on your phone or import photos from a 1688 link.
              </p>
            </div>
            <div className="flex rounded-xl bg-canvas p-1 text-xs font-bold">
              <button
                type="button"
                onClick={() => setTab("camera")}
                className={`rounded-lg px-3 py-2 ${tab === "camera" ? "bg-white shadow-sm" : "text-muted"}`}
              >
                Camera upload
              </button>
              <button
                type="button"
                onClick={() => setTab("import")}
                className={`rounded-lg px-3 py-2 ${tab === "import" ? "bg-white shadow-sm" : "text-muted"}`}
              >
                1688 import
              </button>
            </div>
          </div>

          {tab === "camera" ? (
            <label className="mt-4 flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-line bg-canvas px-4 py-8 text-center">
              <span className="grid size-11 place-items-center rounded-xl bg-brand/25">
                <Icon name="camera" className="size-5" />
              </span>
              <span className="text-sm font-bold">
                {photoName || "Take or choose a photo"}
              </span>
              <span className="text-xs text-muted">
                JPG or PNG. Camera capture works on mobile.
              </span>
              <input
                type="file"
                accept="image/*"
                capture="environment"
                className="hidden"
                onChange={(event) => setPhotoName(event.target.files?.[0]?.name ?? "")}
              />
            </label>
          ) : (
            <div className="mt-4 flex flex-col gap-3 rounded-2xl border border-line bg-canvas p-4 sm:flex-row sm:items-center">
              <input
                type="url"
                placeholder="https://detail.1688.com/offer/..."
                className="h-10 flex-1 rounded-xl border border-line bg-white px-3 text-sm outline-none"
              />
              <Link
                href="/admin/import"
                className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-ink px-4 text-xs font-bold text-white"
              >
                <Icon name="sparkle" className="size-4" />
                Open draft panel
              </Link>
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-line bg-white p-5">
          <h2 className="text-sm font-bold">2. Item details</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className="text-xs font-bold sm:col-span-2">
              Title
              <input
                required
                value={form.title}
                onChange={(event) => update("title", event.target.value)}
                placeholder="e.g. Wireless Bluetooth Speaker"
                className={fieldClass}
              />
            </label>
            <label className="text-xs font-bold sm:col-span-2">
              English description
              <textarea
                required
                rows={4}
                value={form.description}
                onChange={(event) => update("description", event.target.value)}
                placeholder="Describe the item, condition and what is included..."
                className={fieldClass}
              />
            </label>
            <label className="text-xs font-bold">
              Category
              <select
                value={form.category}
                onChange={(event) => update("category", event.target.value)}
                className={fieldClass}
              >
                {CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-xs font-bold">
              Storefront status
              <select
                value={form.status}
                onChange={(event) =>
                  update("status", event.target.value as ListingStatus)
                }
                className={fieldClass}
              >
                {statuses.map((status) => (
                  <option key={status} value={status}>
                    {status.replaceAll("_", " ").toLowerCase()}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="mt-5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold">Specifications</p>
              <button
                type="button"
                onClick={() =>
                  setSpecs([...specs, { label: "", value: "" }])
                }
                className="inline-flex items-center gap-1 text-xs font-bold text-muted hover:text-ink"
              >
                <Icon name="plus" className="size-3.5" />
                Add spec
              </button>
            </div>
            <div className="mt-3 space-y-2">
              {specs.map((spec, index) => (
                <div key={index} className="flex gap-2">
                  <input
                    value={spec.label}
                    onChange={(event) => {
                      const next = [...specs];
                      next[index] = { ...spec, label: event.target.value };
                      setSpecs(next);
                    }}
                    placeholder="Label"
                    className={fieldClass}
                  />
                  <input
                    value={spec.value}
                    onChange={(event) => {
                      const next = [...specs];
                      next[index] = { ...spec, value: event.target.value };
                      setSpecs(next);
                    }}
                    placeholder="Value"
                    className={fieldClass}
                  />
                  <button
                    type="button"
                    onClick={() => setSpecs(specs.filter((_, i) => i !== index))}
                    aria-label="Remove specification"
                    className="mt-1.5 grid size-10 shrink-0 place-items-center rounded-xl border border-line text-muted hover:text-red-600"
                  >
                    <Icon name="trash" className="size-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-line bg-white p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold">3. Pricing in GHS</h2>
            <span className="rounded-lg bg-brand/25 px-2 py-1 text-[10px] font-bold">
              Staff entered
            </span>
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className="text-xs font-bold">
              Item price (GHS)
              <input
                required
                type="number"
                min="0"
                step="0.01"
                value={form.itemPrice}
                onChange={(event) => update("itemPrice", event.target.value)}
                placeholder="0.00"
                className={fieldClass}
              />
            </label>
            <label className="text-xs font-bold">
              Shipping + service margin (GHS)
              <input
                required
                type="number"
                min="0"
                step="0.01"
                value={form.shipping}
                onChange={(event) => update("shipping", event.target.value)}
                placeholder="0.00"
                className={fieldClass}
              />
            </label>
            <label className="text-xs font-bold">
              Local delivery fee (GHS)
              <input
                type="number"
                min="0"
                step="0.01"
                value={form.delivery}
                onChange={(event) => update("delivery", event.target.value)}
                placeholder="0.00"
                className={fieldClass}
              />
            </label>
            <label className="text-xs font-bold">
              Estimated weight (kg, internal)
              <input
                type="number"
                min="0"
                step="0.01"
                value={form.weight}
                onChange={(event) => update("weight", event.target.value)}
                placeholder="0.00"
                className={fieldClass}
              />
            </label>
            <label className="text-xs font-bold sm:col-span-2">
              Internal notes
              <textarea
                rows={2}
                value={form.internalNotes}
                onChange={(event) => update("internalNotes", event.target.value)}
                placeholder="Supplier, packaging or delivery notes for staff only"
                className={fieldClass}
              />
            </label>
          </div>
        </div>

        <div className="flex flex-col gap-3 rounded-2xl border border-line bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
          <label className="flex items-center gap-3 text-sm font-bold">
            <input
              type="checkbox"
              checked={form.publish}
              onChange={(event) => update("publish", event.target.checked)}
              className="size-4 accent-[#ffd400]"
            />
            Publish to storefront immediately
          </label>
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand px-6 py-3 text-sm font-bold hover:bg-brand-dark"
          >
            <Icon name="check" className="size-4" />
            Save listing
          </button>
        </div>

        {saved ? (
          <p className="flex items-center gap-2 rounded-xl bg-emerald-50 p-4 text-sm font-semibold text-emerald-800">
            <Icon name="check" className="size-4" />
            Listing saved. This demo keeps changes in local state until Supabase is connected.
          </p>
        ) : null}
      </div>

      <aside className="space-y-4">
        <div className="rounded-2xl border border-line bg-white p-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold">Live preview</h2>
            <Icon name="eye" className="size-4 text-muted" />
          </div>
          <div className="mt-4 overflow-hidden rounded-2xl border border-line">
            <div className="aspect-square bg-canvas">
              <ProductArt art={5} className="size-full" />
            </div>
            <div className="p-4">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[10px] font-bold uppercase tracking-wide text-muted">
                  {preview.category}
                </p>
                <StatusBadge status={preview.status} />
              </div>
              <h3 className="mt-2 text-sm font-bold">{preview.title}</h3>
              <p className="mt-2 text-lg font-black">
                {formatGHS(
                  preview.itemPrice +
                    preview.shippingAndMargin +
                    preview.localDelivery,
                )}
              </p>
              <p className="mt-1 text-xs text-muted">
                Item {formatGHS(preview.itemPrice)} · Shipping {formatGHS(preview.shippingAndMargin)} · Delivery {formatGHS(preview.localDelivery)}
              </p>
            </div>
          </div>
        </div>
        <div className="rounded-2xl bg-ink p-5 text-white">
          <Icon name="shield" className="size-5 text-brand" />
          <p className="mt-3 text-sm font-bold">Staff-only fields</p>
          <p className="mt-1.5 text-xs leading-5 text-white/65">
            Weight and internal notes stay in the admin panel and never appear
            on the public storefront.
          </p>
        </div>
      </aside>
    </form>
  );
}
