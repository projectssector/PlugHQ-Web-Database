import type { ListingStatus, RequestStatus } from "@/lib/data";

const listingStyles: Record<ListingStatus, { label: string; className: string }> = {
  PAST_ORDER_SOLD: {
    label: "Previously sold",
    className: "bg-slate-100 text-slate-700",
  },
  IN_TRANSIT: {
    label: "In transit to Ghana",
    className: "bg-amber-100 text-amber-800",
  },
  AVAILABLE_TO_ORDER: {
    label: "Available to order",
    className: "bg-emerald-100 text-emerald-800",
  },
};

const requestStyles: Record<RequestStatus, { label: string; className: string }> = {
  NEW: { label: "New", className: "bg-blue-100 text-blue-800" },
  QUOTED: { label: "Quoted", className: "bg-violet-100 text-violet-800" },
  ORDERED: { label: "Ordered", className: "bg-amber-100 text-amber-800" },
  COMPLETED: { label: "Completed", className: "bg-emerald-100 text-emerald-800" },
  DECLINED: { label: "Declined", className: "bg-slate-100 text-slate-600" },
};

export function StatusBadge({ status }: { status: ListingStatus }) {
  const style = listingStyles[status];
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide ${style.className}`}
    >
      {style.label}
    </span>
  );
}

export function RequestBadge({ status }: { status: RequestStatus }) {
  const style = requestStyles[status];
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide ${style.className}`}
    >
      {style.label}
    </span>
  );
}
