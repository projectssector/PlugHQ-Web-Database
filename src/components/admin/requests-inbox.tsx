"use client";

import { useMemo, useState } from "react";
import type { RequestStatus } from "@/lib/data";
import { customerRequests } from "@/lib/data";
import { formatGHS } from "@/lib/site";
import { Icon } from "@/components/icons";
import { RequestBadge } from "@/components/status-badge";

const filters: (RequestStatus | "ALL")[] = [
  "ALL",
  "NEW",
  "QUOTED",
  "ORDERED",
  "COMPLETED",
  "DECLINED",
];

export function RequestsInbox() {
  const [items, setItems] = useState(customerRequests);
  const [filter, setFilter] = useState<RequestStatus | "ALL">("ALL");
  const [selectedId, setSelectedId] = useState(customerRequests[0].id);
  const [quote, setQuote] = useState("");
  const [query, setQuery] = useState("");
  const [saved, setSaved] = useState(false);

  const visible = useMemo(
    () =>
      items.filter((item) => {
        const matchesFilter = filter === "ALL" || item.status === filter;
        const matchesQuery =
          !query ||
          item.itemDescription.toLowerCase().includes(query.toLowerCase()) ||
          item.customerName.toLowerCase().includes(query.toLowerCase());
        return matchesFilter && matchesQuery;
      }),
    [items, filter, query],
  );

  const selected = items.find((item) => item.id === selectedId) ?? visible[0];

  function changeStatus(id: string, status: RequestStatus) {
    setItems(items.map((item) => (item.id === id ? { ...item, status } : item)));
    setSaved(false);
  }

  function saveQuote() {
    if (!selected) return;
    setItems(
      items.map((item) =>
        item.id === selected.id
          ? {
              ...item,
              status: "QUOTED",
              quotedTotal: Number(quote) || item.quotedTotal,
            }
          : item,
      ),
    );
    setSaved(true);
  }

  return (
    <div className="grid gap-5 xl:grid-cols-[1fr_340px]">
      <div className="rounded-2xl border border-line bg-white">
        <div className="flex flex-col gap-3 border-b border-line p-4">
          <label className="flex h-10 items-center gap-2 rounded-xl border border-line px-3">
            <Icon name="search" className="size-4 text-muted" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search requests..."
              className="w-full bg-transparent text-sm outline-none placeholder:text-muted"
            />
          </label>
          <div className="no-scrollbar flex gap-2 overflow-x-auto">
            {filters.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setFilter(item)}
                className={`shrink-0 rounded-full border px-3 py-1.5 text-[11px] font-bold ${
                  filter === item
                    ? "border-ink bg-ink text-white"
                    : "border-line text-muted hover:border-ink"
                }`}
              >
                {item === "ALL" ? "All" : item.toLowerCase()}
              </button>
            ))}
          </div>
        </div>

        <div className="divide-y divide-line">
          {visible.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setSelectedId(item.id);
                setQuote(String(item.quotedTotal ?? ""));
                setSaved(false);
              }}
              className={`flex w-full flex-col gap-2 p-4 text-left transition sm:flex-row sm:items-center ${
                selected?.id === item.id ? "bg-canvas" : "hover:bg-canvas/60"
              }`}
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold text-muted">{item.id}</span>
                  <RequestBadge status={item.status} />
                </div>
                <p className="mt-1.5 truncate text-sm font-bold">
                  {item.itemDescription}
                </p>
                <p className="mt-1 text-xs text-muted">
                  {item.customerName} · {item.contact} · {item.deliveryLocation}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <div className="text-right text-xs text-muted">
                  <p>{item.createdAt}</p>
                  {item.quotedTotal ? (
                    <p className="font-bold text-ink">
                      {formatGHS(item.quotedTotal)}
                    </p>
                  ) : null}
                </div>
                <Icon name="chevronRight" className="size-4 text-muted" />
              </div>
            </button>
          ))}
          {!visible.length ? (
            <p className="p-8 text-center text-sm text-muted">
              No requests match this filter.
            </p>
          ) : null}
        </div>
      </div>

      <aside className="space-y-4">
        {selected ? (
          <div className="rounded-2xl border border-line bg-white p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm font-bold">{selected.id}</p>
              <RequestBadge status={selected.status} />
            </div>
            <h2 className="mt-4 text-lg font-black">{selected.customerName}</h2>
            <dl className="mt-4 space-y-3 text-sm">
              <div>
                <dt className="text-xs text-muted">Contact</dt>
                <dd className="font-semibold">
                  {selected.channel} · {selected.contact}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted">Requested item</dt>
                <dd className="font-semibold">{selected.itemDescription}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted">Delivery location</dt>
                <dd className="font-semibold">{selected.deliveryLocation}</dd>
              </div>
              {selected.referenceLink ? (
                <div>
                  <dt className="text-xs text-muted">Reference link</dt>
                  <dd className="break-all text-xs font-semibold">
                    {selected.referenceLink}
                  </dd>
                </div>
              ) : null}
            </dl>
            <label className="mt-5 block text-xs font-bold">
              Update status
              <select
                value={selected.status}
                onChange={(event) =>
                  changeStatus(selected.id, event.target.value as RequestStatus)
                }
                className="mt-1.5 w-full rounded-xl border border-line px-3 py-2.5 text-sm outline-none"
              >
                {(["NEW", "QUOTED", "ORDERED", "COMPLETED", "DECLINED"] as RequestStatus[]).map(
                  (status) => (
                    <option key={status} value={status}>
                      {status.toLowerCase()}
                    </option>
                  ),
                )}
              </select>
            </label>
            <label className="mt-3 block text-xs font-bold">
              Quoted total (GHS)
              <input
                type="number"
                min="0"
                value={quote}
                onChange={(event) => setQuote(event.target.value)}
                className="mt-1.5 w-full rounded-xl border border-line px-3 py-2.5 text-sm outline-none"
              />
            </label>
            <button
              type="button"
              onClick={saveQuote}
              className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand px-4 py-3 text-sm font-bold"
            >
              <Icon name="check" className="size-4" />
              Save quote
            </button>
            {saved ? (
              <p className="mt-3 rounded-xl bg-emerald-50 p-3 text-xs font-semibold text-emerald-800">
                Quote saved locally. Supabase sync comes with the database phase.
              </p>
            ) : null}
          </div>
        ) : null}
        <div className="rounded-2xl bg-ink p-5 text-white">
          <Icon name="clock" className="size-5 text-brand" />
          <p className="mt-3 text-sm font-bold">Response target</p>
          <p className="mt-1 text-xs leading-5 text-white/65">
            Reply to new sourcing requests within 24 hours with a clear
            item + shipping + delivery quote.
          </p>
        </div>
      </aside>
    </div>
  );
}
