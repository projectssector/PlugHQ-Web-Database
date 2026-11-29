"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Icon } from "@/components/icons";
import { formatGHS } from "@/lib/site";
import type { ImportJob, PublishDraftInput } from "@/lib/import/types";
import type { ListingStatus, Specification } from "@/lib/data";

const CATEGORIES = ["Phones & Tablets", "Fashion", "Electronics", "Home & Living", "Sneakers", "Accessories"];
const STATUSES: ListingStatus[] = ["AVAILABLE_TO_ORDER", "IN_TRANSIT", "PAST_ORDER_SOLD"];

function num(v: string) { const n = Number(v); return Number.isFinite(n) ? n : 0; }

export function ImporterPanel() {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [drafts, setDrafts] = useState<ImportJob[]>([]);
  const [selectedId, setSelectedId] = useState<string>("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [form, setForm] = useState({
    title: "", description: "", category: "Accessories", status: "AVAILABLE_TO_ORDER" as ListingStatus,
    item: "", shipping: "", delivery: "", weight: "", notes: "", location: "Accra, Ghana", deliveredOn: "Ready to order",
  });
  const [specs, setSpecs] = useState<Specification[]>([]);
  const [selectedImages, setSelectedImages] = useState<Record<string, boolean>>({});

  const selected = useMemo(() => drafts.find((d) => d.id === selectedId) ?? null, [drafts, selectedId]);
  const total = num(form.item) + num(form.shipping) + num(form.delivery);

  const hydrate = useCallback((job: ImportJob) => {
    setForm((f) => ({
      ...f,
      title: job.titleEn || job.titleOriginal || "",
      description: job.descriptionEn || job.descriptionOriginal || "",
    }));
    setSpecs(job.specsEn?.length ? job.specsEn : job.specsOriginal?.length ? job.specsOriginal : [{ label: "Condition", value: "" }]);
    const imgs: Record<string, boolean> = {};
    for (const img of job.images) imgs[img.id] = img.selected !== false;
    setSelectedImages(imgs);
  }, []);

  const load = useCallback(async (selectId?: string) => {
    const res = await fetch("/api/import/drafts", { cache: "no-store" });
    const data = await res.json();
    const next: ImportJob[] = data.drafts ?? [];
    setDrafts(next);
    const id = selectId || selectedId || next[0]?.id || "";
    setSelectedId(id);
    const job = next.find((d) => d.id === id);
    if (job) hydrate(job);
  }, [hydrate, selectedId]);

  useEffect(() => {
    const timer = window.setTimeout(() => { void load(); }, 0);
    return () => window.clearTimeout(timer);
  }, [load]);

  async function createDraft() {
    if (!url.trim()) return;
    setLoading(true); setError(""); setNotice("");
    try {
      const res = await fetch("/api/import/drafts", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sourceUrl: url.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to create draft");
      setNotice("Draft created. If you used the Chrome extension, click Refresh after sending.");
      setUrl("");
      await load(data.job.id);
    } catch (e) { setError(e instanceof Error ? e.message : "Failed"); }
    finally { setLoading(false); }
  }

  async function saveDraft() {
    if (!selected) return;
    setSaving(true); setError(""); setNotice("");
    try {
      const patch = {
        titleEn: form.title, descriptionEn: form.description, specsEn: specs,
        images: selected.images.map((img) => ({ ...img, selected: !!selectedImages[img.id] })),
      };
      const res = await fetch(`/api/import/drafts/${selected.id}`, {
        method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(patch),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Save failed");
      setNotice("Draft saved.");
      await load(selected.id);
    } catch (e) { setError(e instanceof Error ? e.message : "Save failed"); }
    finally { setSaving(false); }
  }

  async function publish() {
    if (!selected) return;
    setPublishing(true); setError(""); setNotice("");
    try {
      await saveDraft();
      const input: PublishDraftInput = {
        title: form.title, description: form.description, category: form.category, status: form.status,
        specifications: specs.filter((s) => s.label.trim() || s.value.trim()),
        itemPriceGhs: num(form.item), shippingAndMarginGhs: num(form.shipping), localDeliveryGhs: num(form.delivery),
        estimatedWeightKg: form.weight ? num(form.weight) : null, internalNotes: form.notes,
        location: form.location, deliveredOn: form.deliveredOn, isPublished: true,
        selectedImageIds: selected.images.filter((i) => selectedImages[i.id]).map((i) => i.id),
        source: "HYBRID_1688",
      };
      const res = await fetch(`/api/import/drafts/${selected.id}/publish`, {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(input),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Publish failed");
      setNotice(`Published. Product ID: ${data.productId}. ${data.job?.status === "PUBLISHED" ? "Draft marked published." : ""}`);
      await load(selected.id);
    } catch (e) { setError(e instanceof Error ? e.message : "Publish failed"); }
    finally { setPublishing(false); }
  }

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-line bg-white p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <label className="flex-1 text-xs font-bold">
            1688 URL / draft source
            <div className="mt-1.5 flex h-11 items-center gap-2 rounded-xl border border-line px-3">
              <Icon name="link" className="size-4 text-muted" />
              <input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://detail.1688.com/offer/1234567.html"
                className="w-full bg-transparent text-sm font-normal outline-none placeholder:text-muted" />
            </div>
          </label>
          <button type="button" onClick={createDraft} disabled={loading || !url.trim()}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-ink px-5 text-sm font-bold text-white disabled:opacity-50">
            <Icon name={loading ? "clock" : "plus"} className="size-4" />{loading ? "Creating..." : "Create draft"}
          </button>
          <button type="button" onClick={() => void load()} className="inline-flex h-11 items-center justify-center rounded-xl border border-line px-4 text-sm font-bold">Refresh</button>
        </div>
        <p className="mt-3 text-xs text-muted">
          Recommended flow: install <code>tools/1688-importer-extension</code>, open a logged-in 1688 offer page, click “Send to Plug HQ”, then Refresh here. Manual URL create makes a blank/review draft.
        </p>
        {error ? <p className="mt-3 rounded-xl bg-red-50 p-3 text-xs font-semibold text-red-700">{error}</p> : null}
        {notice ? <p className="mt-3 rounded-xl bg-emerald-50 p-3 text-xs font-semibold text-emerald-800">{notice}</p> : null}
      </div>

      <div className="grid gap-5 xl:grid-cols-[280px_1fr]">
        <div className="rounded-2xl border border-line bg-white p-4">
          <div className="flex items-center justify-between"><h2 className="text-sm font-bold">Drafts</h2><span className="text-xs text-muted">{drafts.length}</span></div>
          <div className="mt-3 space-y-2 max-h-[70vh] overflow-auto">
            {drafts.map((d) => (
              <button key={d.id} type="button" onClick={() => setSelectedId(d.id)}
                className={`w-full rounded-xl border p-3 text-left ${selectedId === d.id ? "border-ink bg-canvas" : "border-line"}`}>
                <p className="truncate text-xs font-bold">{d.titleEn || d.titleOriginal || "Untitled draft"}</p>
                <p className="mt-1 truncate text-[11px] text-muted">{d.sourceOfferId ? `Offer ${d.sourceOfferId}` : d.sourceUrl}</p>
                <p className="mt-1 text-[10px] font-bold uppercase tracking-wide text-muted">{d.status}</p>
              </button>
            ))}
            {!drafts.length ? <p className="text-xs text-muted">No drafts yet. Send one from the extension or create from URL.</p> : null}
          </div>
        </div>

        {selected ? (
          <div className="space-y-5">
            <div className="rounded-2xl border border-line bg-white p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm font-bold">Review draft</h2>
                <div className="flex gap-2 text-[11px] font-bold">
                  <span className="rounded-lg bg-canvas px-2 py-1">source: HYBRID_1688</span>
                  <span className="rounded-lg bg-canvas px-2 py-1">translation: {selected.translationStatus}</span>
                </div>
              </div>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <label className="text-xs font-bold sm:col-span-2">Title<input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="mt-1.5 w-full rounded-xl border border-line px-3 py-2.5 text-sm font-normal outline-none" /></label>
                <label className="text-xs font-bold sm:col-span-2">Description<textarea rows={4} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="mt-1.5 w-full rounded-xl border border-line px-3 py-2.5 text-sm font-normal outline-none" /></label>
                <label className="text-xs font-bold">Category<select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="mt-1.5 w-full rounded-xl border border-line px-3 py-2.5 text-sm font-normal">{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select></label>
                <label className="text-xs font-bold">Status<select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as ListingStatus })} className="mt-1.5 w-full rounded-xl border border-line px-3 py-2.5 text-sm font-normal">{STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}</select></label>
              </div>

              <div className="mt-5">
                <div className="flex items-center justify-between"><p className="text-xs font-bold">Specifications</p><button type="button" onClick={() => setSpecs([...specs, { label: "", value: "" }])} className="text-xs font-bold text-muted">+ Add</button></div>
                <div className="mt-2 space-y-2">
                  {specs.map((s, i) => (
                    <div key={i} className="grid grid-cols-[1fr_1fr_auto] gap-2">
                      <input value={s.label} onChange={(e) => { const n = [...specs]; n[i] = { ...s, label: e.target.value }; setSpecs(n); }} placeholder="Label" className="rounded-xl border border-line px-3 py-2 text-sm" />
                      <input value={s.value} onChange={(e) => { const n = [...specs]; n[i] = { ...s, value: e.target.value }; setSpecs(n); }} placeholder="Value" className="rounded-xl border border-line px-3 py-2 text-sm" />
                      <button type="button" onClick={() => setSpecs(specs.filter((_, idx) => idx !== i))} className="rounded-xl border border-line px-3 text-muted"><Icon name="trash" className="size-4" /></button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-5">
                <p className="text-xs font-bold">Images (source URLs; selected images publish)</p>
                <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {selected.images.map((img) => (
                    <label key={img.id} className={`rounded-xl border p-2 text-[11px] ${selectedImages[img.id] ? "border-ink bg-canvas" : "border-line opacity-70"}`}>
                      <input type="checkbox" checked={!!selectedImages[img.id]} onChange={(e) => setSelectedImages({ ...selectedImages, [img.id]: e.target.checked })} /> Keep
                      <div className="mt-2 truncate text-muted">{img.sourceUrl}</div>
                    </label>
                  ))}
                  {!selected.images.length ? <p className="text-xs text-muted">No images extracted. Add them manually in future image-upload pass.</p> : null}
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-line bg-white p-5">
              <h2 className="text-sm font-bold">Pricing / internal fields</h2>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <label className="text-xs font-bold">Item price (GHS)<input type="number" value={form.item} onChange={(e) => setForm({ ...form, item: e.target.value })} className="mt-1.5 w-full rounded-xl border border-line px-3 py-2.5 text-sm font-normal" /></label>
                <label className="text-xs font-bold">Shipping + margin (GHS)<input type="number" value={form.shipping} onChange={(e) => setForm({ ...form, shipping: e.target.value })} className="mt-1.5 w-full rounded-xl border border-line px-3 py-2.5 text-sm font-normal" /></label>
                <label className="text-xs font-bold">Local delivery (GHS)<input type="number" value={form.delivery} onChange={(e) => setForm({ ...form, delivery: e.target.value })} className="mt-1.5 w-full rounded-xl border border-line px-3 py-2.5 text-sm font-normal" /></label>
                <label className="text-xs font-bold">Estimated weight (kg)<input type="number" value={form.weight} onChange={(e) => setForm({ ...form, weight: e.target.value })} className="mt-1.5 w-full rounded-xl border border-line px-3 py-2.5 text-sm font-normal" /></label>
                <label className="text-xs font-bold">Location<input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} className="mt-1.5 w-full rounded-xl border border-line px-3 py-2.5 text-sm font-normal" /></label>
                <label className="text-xs font-bold">Delivered/ETA label<input value={form.deliveredOn} onChange={(e) => setForm({ ...form, deliveredOn: e.target.value })} className="mt-1.5 w-full rounded-xl border border-line px-3 py-2.5 text-sm font-normal" /></label>
                <label className="text-xs font-bold sm:col-span-2">Internal notes<textarea rows={3} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} className="mt-1.5 w-full rounded-xl border border-line px-3 py-2.5 text-sm font-normal" /></label>
              </div>
              <div className="mt-4 flex items-center justify-between rounded-xl bg-canvas p-4"><span className="text-xs font-bold">Storefront total</span><span className="text-lg font-black">{formatGHS(total)}</span></div>
              <div className="mt-4 flex flex-wrap gap-2">
                <button type="button" onClick={saveDraft} disabled={saving} className="rounded-xl border border-line px-4 py-3 text-sm font-bold disabled:opacity-50">{saving ? "Saving..." : "Save draft"}</button>
                <button type="button" onClick={publish} disabled={publishing} className="rounded-xl bg-brand px-4 py-3 text-sm font-bold disabled:opacity-50">{publishing ? "Publishing..." : "Publish to storefront"}</button>
              </div>
              <p className="mt-3 text-xs text-muted break-all">Source: {selected.sourceUrl}</p>
            </div>
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-line bg-white p-12 text-center text-sm text-muted">Select or create a draft.</div>
        )}
      </div>
    </div>
  );
}
