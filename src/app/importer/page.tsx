"use client";

import { useEffect, useMemo, useState, type CSSProperties } from "react";
import type { Draft } from "@/lib/importer/types";

function proxiedImage(url: string) {
  return `/api/image-proxy?url=${encodeURIComponent(url)}`;
}

function formatGhs(value: number) {
  return new Intl.NumberFormat("en-GH", {
    style: "currency",
    currency: "GHS",
    maximumFractionDigits: 2,
  }).format(Number.isFinite(value) ? value : 0);
}

function DraftImage({ src, alt, style }: { src: string; alt: string; style?: CSSProperties }) {
  return (
    <img
      src={proxiedImage(src)}
      alt={alt}
      loading="lazy"
      style={style}
      onError={(event) => {
        const image = event.currentTarget;
        if (image.dataset.fallback === "1") return;
        image.dataset.fallback = "1";
        image.src = src;
      }}
    />
  );
}

export default function Home() {
  const [url, setUrl] = useState("");
  const [drafts, setDrafts] = useState<Draft[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [translating, setTranslating] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [itemPrice, setItemPrice] = useState("0");
  const [shipping, setShipping] = useState("0");
  const [delivery, setDelivery] = useState("0");
  const [notes, setNotes] = useState("");
  const [selectedImages, setSelectedImages] = useState<Record<string, boolean>>({});
  const [accessToken, setAccessToken] = useState("");
  const [embed, setEmbed] = useState(false);
  const [fxRate, setFxRate] = useState<{ rate: number; asOf: string } | null>(null);

  const selected = useMemo(() => drafts.find((draft) => draft.id === selectedId) ?? null, [drafts, selectedId]);
  const total = Number(itemPrice || 0) + Number(shipping || 0) + Number(delivery || 0);
  const convertedPrice = selected?.priceCny && fxRate ? selected.priceCny * fxRate.rate : null;
  const connecting = embed && !accessToken;

  function authHeaders(headers?: HeadersInit, tokenOverride?: string) {
    const next = new Headers(headers);
    const token = tokenOverride ?? accessToken;
    if (token) next.set("Authorization", `Bearer ${token}`);
    return next;
  }

  async function readJson<T>(response: Response): Promise<T> {
    const text = await response.text();
    if (!text) return {} as T;
    try {
      return JSON.parse(text) as T;
    } catch {
      return {} as T;
    }
  }

  function requestAuthRefresh() {
    if (embed) window.parent.postMessage({ type: "plughq-importer-needs-auth" }, "*");
  }

  async function readResult<T>(response: Response, fallback: string): Promise<T & { error?: string }> {
    if (response.status === 401) {
      requestAuthRefresh();
      throw new Error(embed ? "Admin session expired. Reconnecting..." : "Authentication required.");
    }
    const data = await readJson<T & { error?: string }>(response);
    if (!response.ok) throw new Error(data.error || fallback);
    return data;
  }

  async function load(selectId?: string, tokenOverride?: string) {
    const response = await fetch("/api/import", { cache: "no-store", headers: authHeaders(undefined, tokenOverride) });
    if (response.status === 401) {
      if (embed) setAccessToken("");
      requestAuthRefresh();
      setError(embed ? "Admin session expired. Reconnecting..." : "Authentication required.");
      return;
    }
    if (!response.ok) {
      setError("Unable to load drafts.");
      return;
    }
    setError("");
    const data = await readJson<{ drafts?: Draft[] }>(response);
    const next = data.drafts ?? [];
    setDrafts(next);
    const id = selectId || selectedId || next[0]?.id || "";
    setSelectedId(id);
    const draft = next.find((item) => item.id === id);
    if (draft) hydrate(draft);
    else setSelectedId("");
  }

  function hydrate(draft: Draft) {
    setTitle(draft.titleEn || draft.titleOriginal);
    setDescription(draft.descriptionEn || draft.descriptionOriginal);
    setItemPrice(String(draft.itemPriceGhs || 0));
    setShipping(String(draft.shippingAndMarginGhs || 0));
    setDelivery(String(draft.localDeliveryGhs || 0));
    setNotes(draft.internalNotes || "");
    setSelectedImages(draft.selectedImages || Object.fromEntries(draft.images.map((_, index) => [String(index), true])));
  }

  useEffect(() => {
    const isEmbed = new URLSearchParams(window.location.search).get("embed") === "1";
    const timer = window.setTimeout(() => {
      setEmbed(isEmbed);
      if (!isEmbed) void load();
    }, 0);

    if (!isEmbed) return () => window.clearTimeout(timer);

    const allowedOrigins = ["https://plughq-tracker.vercel.app", window.location.origin];
    function onMessage(event: MessageEvent) {
      const localOrigin = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(event.origin);
      if (!allowedOrigins.includes(event.origin) && !localOrigin) return;
      const data = event.data as { type?: string; accessToken?: string };
      if (data?.type === "plughq-importer-auth" && data.accessToken) {
        setAccessToken(data.accessToken);
        void load(undefined, data.accessToken);
      }
    }
    window.addEventListener("message", onMessage);
    window.parent.postMessage({ type: "plughq-importer-ready" }, "*");
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("message", onMessage);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (selected) hydrate(selected);
  }, [selected]);

  useEffect(() => {
    if (!selected?.priceCny || fxRate) return;
    let active = true;
    fetch("/api/fx", { cache: "no-store" })
      .then((response) => (response.ok ? readJson<{ rate?: number; asOf?: string }>(response) : null))
      .then((data: { rate?: number; asOf?: string } | null) => {
        if (!active || !data || typeof data.rate !== "number" || !(data.rate > 0)) return;
        setFxRate({ rate: data.rate, asOf: data.asOf ?? "" });
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [selected?.priceCny, fxRate]);

  async function createDraft() {
    if (!url.trim()) return;
    setLoading(true);
    setError("");
    setNotice("");
    try {
      const response = await fetch("/api/import", {
        method: "POST",
        headers: authHeaders({ "Content-Type": "application/json" }),
        body: JSON.stringify({ sourceUrl: url.trim() }),
      });
      const data = await readResult<{ job?: Draft }>(response, "Failed to create draft");
      setNotice("Draft created from 1688.");
      setUrl("");
      await load(data.job?.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed");
    } finally {
      setLoading(false);
    }
  }

  async function removeDraft(draft: Draft) {
    const label = draft.titleEn || draft.titleOriginal || "this draft";
    if (!window.confirm(`Delete "${label}"? This cannot be undone.`)) return;
    setError("");
    setNotice("");
    try {
      const response = await fetch(`/api/import/${draft.id}`, {
        method: "DELETE",
        headers: authHeaders(),
      });
      await readResult<{ error?: string }>(response, "Delete failed");
      const remaining = drafts.filter((item) => item.id !== draft.id);
      setDrafts(remaining);
      setNotice("Draft deleted.");
      const nextId = selectedId === draft.id ? remaining[0]?.id ?? "" : selectedId;
      setSelectedId(nextId);
      const next = remaining.find((item) => item.id === nextId);
      if (next) {
        hydrate(next);
      } else {
        setTitle("");
        setDescription("");
        setItemPrice("0");
        setShipping("0");
        setDelivery("0");
        setNotes("");
        setSelectedImages({});
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Delete failed");
    }
  }

  async function saveDraft() {
    if (!selected) return;
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const response = await fetch(`/api/import/${selected.id}`, {
        method: "PATCH",
        headers: authHeaders({ "Content-Type": "application/json" }),
        body: JSON.stringify({
          titleEn: title,
          descriptionEn: description,
          itemPriceGhs: Number(itemPrice || 0),
          shippingAndMarginGhs: Number(shipping || 0),
          localDeliveryGhs: Number(delivery || 0),
          internalNotes: notes,
          selectedImages,
        }),
      });
      await readResult<{ error?: string }>(response, "Save failed");
      setNotice("Draft saved.");
      await load(selected.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  }

  async function translateSelected() {
    if (!selected) return;
    setTranslating(true);
    setError("");
    setNotice("");
    try {
      const response = await fetch(`/api/import/${selected.id}/translate`, {
        method: "POST",
        headers: authHeaders(),
      });
      await readResult<{ error?: string }>(response, "Translation failed");
      setNotice("Draft translated to English.");
      await load(selected.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Translation failed");
    } finally {
      setTranslating(false);
    }
  }

  async function decide(action: "approve" | "reject") {
    if (!selected) return;
    setSaving(true);
    setError("");
    setNotice("");
    try {
      await saveDraft();
      const response = await fetch(`/api/import/${selected.id}/approve`, {
        method: "POST",
        headers: authHeaders({ "Content-Type": "application/json" }),
        body: JSON.stringify({ action }),
      });
      await readResult<{ error?: string }>(response, "Decision failed");
      setNotice(action === "approve" ? "Draft approved and listed." : "Draft rejected.");
      await load(selected.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Decision failed");
    } finally {
      setSaving(false);
    }
  }

  return (
    <main style={{ maxWidth: 1180, margin: "0 auto", padding: 24 }}>
      {!embed ? (
        <>
          <h1 style={{ fontSize: 28, marginBottom: 8 }}>Plug HQ 1688 Importer</h1>
          <p style={{ color: "#555", marginBottom: 20 }}>Paste a 1688 offer URL. The app collects title, description, specs, images, and price, translates Chinese text, and stores a draft for admin approval.</p>
        </>
      ) : null}
      {connecting ? <p style={{ color: "#555", marginBottom: 20 }}>Connecting to the admin session...</p> : null}

      <section style={{ background: "#fff", border: "1px solid #ddd", borderRadius: 12, padding: 16, marginBottom: 20 }}>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <input value={url} onChange={(event) => setUrl(event.target.value)} placeholder="https://detail.1688.com/offer/123456789.html" style={{ flex: 1, minWidth: 260, padding: 10, border: "1px solid #ccc", borderRadius: 8 }} />
          <button onClick={() => void createDraft()} disabled={loading || !url.trim()} style={{ padding: "10px 16px", borderRadius: 8, border: 0, background: "#111", color: "#fff", cursor: "pointer" }}>{loading ? "Collecting..." : "Collect draft"}</button>
          <button onClick={() => void load()} style={{ padding: "10px 16px", borderRadius: 8, border: "1px solid #ccc", background: "#fff", cursor: "pointer" }}>Refresh</button>
        </div>
        {error ? <p style={{ color: "#b00020", marginTop: 12 }}>{error}</p> : null}
        {notice ? <p style={{ color: "#0a7a3d", marginTop: 12 }}>{notice}</p> : null}
      </section>

      <div style={{ display: "grid", gridTemplateColumns: "280px 1fr", gap: 16 }}>
        <section style={{ background: "#fff", border: "1px solid #ddd", borderRadius: 12, padding: 12, maxHeight: "78vh", overflow: "auto" }}>
          <h2 style={{ fontSize: 16, marginBottom: 8 }}>Drafts ({drafts.length})</h2>
          {drafts.map((draft) => (
            <div key={draft.id} style={{ display: "flex", gap: 6, alignItems: "center", marginBottom: 8, padding: 6, border: "1px solid #ddd", borderRadius: 8, background: selectedId === draft.id ? "#f0f0f0" : "#fff" }}>
              <button onClick={() => setSelectedId(draft.id)} style={{ flex: 1, minWidth: 0, textAlign: "left", padding: 4, border: 0, background: "transparent", cursor: "pointer", display: "flex", gap: 8, alignItems: "center" }}>
                {draft.images[0] ? <DraftImage src={draft.images[0]} alt="" style={{ width: 36, height: 36, objectFit: "cover", borderRadius: 6, flexShrink: 0 }} /> : null}
                <span style={{ minWidth: 0 }}>
                  <div style={{ fontWeight: 700, fontSize: 13, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{draft.titleEn || draft.titleOriginal || "Untitled draft"}</div>
                  <div style={{ fontSize: 11, color: "#666", marginTop: 3, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{draft.offerId ? `Offer ${draft.offerId}` : draft.sourceUrl}</div>
                  <div style={{ fontSize: 10, color: "#666", marginTop: 3 }}>{draft.status}</div>
                </span>
              </button>
              <button
                type="button"
                title="Delete draft"
                aria-label={`Delete ${draft.titleEn || draft.titleOriginal || "draft"}`}
                onClick={() => void removeDraft(draft)}
                style={{ border: "1px solid #e0b4b4", background: "#fff5f5", color: "#b00020", borderRadius: 8, width: 30, height: 30, cursor: "pointer", flexShrink: 0, fontSize: 16, lineHeight: 1 }}
              >
                ×
              </button>
            </div>
          ))}
          {!drafts.length ? <p style={{ color: "#666", fontSize: 12 }}>No drafts yet. Paste a 1688 URL and collect one.</p> : null}
        </section>

        {selected ? (
          <section style={{ display: "grid", gap: 16 }}>
            <div style={{ background: "#fff", border: "1px solid #ddd", borderRadius: 12, padding: 16 }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, marginBottom: 12, flexWrap: "wrap" }}>
                <h2 style={{ fontSize: 18 }}>Review draft</h2>
                <button
                  type="button"
                  onClick={() => void translateSelected()}
                  disabled={translating || saving}
                  style={{ padding: "8px 14px", borderRadius: 8, border: "1px solid #9bb7d4", background: "#eef5fc", color: "#123a63", cursor: "pointer", fontSize: 13 }}
                >
                  {translating ? "Translating..." : "Translate to English"}
                </button>
              </div>
              <label style={{ display: "block", marginBottom: 10 }}>Title<input value={title} onChange={(event) => setTitle(event.target.value)} style={{ width: "100%", padding: 8, marginTop: 4, border: "1px solid #ccc", borderRadius: 8 }} /></label>
              <label style={{ display: "block", marginBottom: 10 }}>Description<textarea value={description} onChange={(event) => setDescription(event.target.value)} rows={5} style={{ width: "100%", padding: 8, marginTop: 4, border: "1px solid #ccc", borderRadius: 8 }} /></label>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 10, alignItems: "stretch", marginBottom: 10 }}>
                <label style={{ display: "flex", flexDirection: "column", justifyContent: "flex-end", gap: 4, fontSize: 13 }}>
                  <span>Item price (GHS)</span>
                  <input value={itemPrice} onChange={(event) => setItemPrice(event.target.value)} type="number" style={{ width: "100%", padding: 8, border: "1px solid #ccc", borderRadius: 8 }} />
                </label>
                <label style={{ display: "flex", flexDirection: "column", justifyContent: "flex-end", gap: 4, fontSize: 13 }}>
                  <span>Shipping + margin (GHS)</span>
                  <input value={shipping} onChange={(event) => setShipping(event.target.value)} type="number" style={{ width: "100%", padding: 8, border: "1px solid #ccc", borderRadius: 8 }} />
                </label>
                <label style={{ display: "flex", flexDirection: "column", justifyContent: "flex-end", gap: 4, fontSize: 13 }}>
                  <span>Local delivery (GHS)</span>
                  <input value={delivery} onChange={(event) => setDelivery(event.target.value)} type="number" style={{ width: "100%", padding: 8, border: "1px solid #ccc", borderRadius: 8 }} />
                </label>
              </div>
              {convertedPrice !== null ? (
                <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap", fontSize: 12, color: "#555", marginBottom: 10 }}>
                  <span>
                    1688 price: ¥{selected.priceCny?.toFixed(2)} CNY ≈ {formatGhs(convertedPrice)} (rate {fxRate?.rate.toFixed(3)})
                  </span>
                  <button type="button" onClick={() => setItemPrice(convertedPrice.toFixed(2))} style={{ padding: "4px 10px", borderRadius: 8, border: "1px solid #ccc", background: "#fff", cursor: "pointer", fontSize: 12 }}>
                    Use converted price
                  </button>
                </div>
              ) : selected.priceCny ? (
                <p style={{ fontSize: 12, color: "#666", marginBottom: 10 }}>Collected 1688 price: CNY {selected.priceCny}</p>
              ) : null}
              <label style={{ display: "block", marginBottom: 10 }}>Internal notes<textarea value={notes} onChange={(event) => setNotes(event.target.value)} rows={3} style={{ width: "100%", padding: 8, marginTop: 4, border: "1px solid #ccc", borderRadius: 8 }} /></label>
              <div style={{ fontWeight: 700, marginBottom: 10 }}>Storefront total: {formatGhs(total)}</div>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <button onClick={() => void saveDraft()} disabled={saving} style={{ padding: "10px 16px", borderRadius: 8, border: "1px solid #ccc", background: "#fff", cursor: "pointer" }}>{saving ? "Saving..." : "Save draft"}</button>
                <button onClick={() => void decide("approve")} disabled={saving} style={{ padding: "10px 16px", borderRadius: 8, border: 0, background: "#0a7a3d", color: "#fff", cursor: "pointer" }}>Approve and list</button>
                <button onClick={() => void decide("reject")} disabled={saving} style={{ padding: "10px 16px", borderRadius: 8, border: 0, background: "#b00020", color: "#fff", cursor: "pointer" }}>Reject</button>
              </div>
              <p style={{ fontSize: 12, color: "#666", marginTop: 10, wordBreak: "break-all" }}>Source: {selected.sourceUrl}</p>
            </div>

            <div style={{ background: "#fff", border: "1px solid #ddd", borderRadius: 12, padding: 16 }}>
              <h2 style={{ fontSize: 16, marginBottom: 8 }}>Specifications</h2>
              <ul style={{ margin: 0, paddingLeft: 18 }}>
                {(selected.specsEn.length ? selected.specsEn : selected.specsOriginal).map((spec, index) => (
                  <li key={index} style={{ marginBottom: 4 }}>{spec.label}: {spec.value}</li>
                ))}
              </ul>
              {!selected.specsOriginal.length ? <p style={{ color: "#666" }}>No specs collected.</p> : null}
            </div>

            <div style={{ background: "#fff", border: "1px solid #ddd", borderRadius: 12, padding: 16 }}>
              <h2 style={{ fontSize: 16, marginBottom: 8 }}>Images</h2>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))", gap: 8 }}>
                {selected.images.map((image, index) => (
                  <label key={index} style={{ border: "1px solid #ddd", borderRadius: 8, padding: 8, fontSize: 11, display: "grid", gap: 6 }}>
                    <DraftImage src={image} alt={`1688 image ${index + 1}`} style={{ width: "100%", aspectRatio: "1 / 1", objectFit: "cover", borderRadius: 6, background: "#f0f0f0" }} />
                    <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      <input type="checkbox" checked={selectedImages[String(index)] !== false} onChange={(event) => setSelectedImages({ ...selectedImages, [String(index)]: event.target.checked })} /> Keep
                    </span>
                    <span style={{ wordBreak: "break-all", color: "#666" }}>{image}</span>
                  </label>
                ))}
              </div>
              {!selected.images.length ? <p style={{ color: "#666" }}>No images collected.</p> : null}
            </div>
          </section>
        ) : (
          <section style={{ background: "#fff", border: "1px solid #ddd", borderRadius: 12, padding: 40, textAlign: "center", color: "#666" }}>Select or create a draft.</section>
        )}
      </div>
    </main>
  );
}
