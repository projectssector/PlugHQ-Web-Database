import type { Metadata } from "next";
import Link from "next/link";
import { Icon, type IconName } from "@/components/icons";
import { RequestBadge } from "@/components/status-badge";
import { customerRequests, products } from "@/lib/data";

export const metadata: Metadata = { title: "Admin overview | Plug HQ" };

const stats: {
  label: string;
  value: string;
  note: string;
  icon: IconName;
}[] = [
  { label: "Published listings", value: "8", note: "2 in transit", icon: "tag" },
  { label: "Open requests", value: "3", note: "1 new today", icon: "inbox" },
  { label: "Items delivered", value: "200+", note: "All time", icon: "truck" },
  { label: "Team seats", value: "3 / 10", note: "Invite-only access", icon: "users" },
];

const actions: { href: string; label: string; text: string; icon: IconName }[] = [
  {
    href: "/admin/listings/new",
    label: "Add camera listing",
    text: "Snap a photo and enter pricing",
    icon: "camera",
  },
  {
    href: "/admin/import",
    label: "Import from 1688",
    text: "Fetch, translate and review a draft",
    icon: "sparkle",
  },
  {
    href: "/admin/requests",
    label: "Review requests",
    text: "Quote and update customer status",
    icon: "inbox",
  },
];

export default function AdminPage() {
  const recent = customerRequests.slice(0, 4);
  const inTransit = products.filter((item) => item.status === "IN_TRANSIT").length;
  const available = products.filter(
    (item) => item.status === "AVAILABLE_TO_ORDER",
  ).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-dark">
            Dashboard
          </p>
          <h1 className="mt-2 text-2xl font-black tracking-tight sm:text-3xl">
            Welcome back, Plug HQ
          </h1>
          <p className="mt-1 text-sm text-muted">
            Here is what is happening across your storefront and sourcing queue.
          </p>
        </div>
        <Link
          href="/admin/listings/new"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand px-5 py-3 text-sm font-bold"
        >
          <Icon name="plus" className="size-4" />
          Create listing
        </Link>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.label} className="rounded-2xl border border-line bg-white p-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-semibold text-muted">{stat.label}</p>
                <p className="mt-2 text-3xl font-black">{stat.value}</p>
                <p className="mt-1 text-xs text-muted">{stat.note}</p>
              </div>
              <span className="grid size-10 place-items-center rounded-xl bg-brand/25">
                <Icon name={stat.icon} className="size-5" />
              </span>
            </div>
          </div>
        ))}
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        {actions.map((action) => (
          <Link
            key={action.href}
            href={action.href}
            className="group rounded-2xl border border-line bg-white p-5 transition hover:border-ink hover:shadow-sm"
          >
            <div className="flex items-center justify-between">
              <span className="grid size-10 place-items-center rounded-xl bg-ink text-brand">
                <Icon name={action.icon} className="size-5" />
              </span>
              <Icon
                name="arrowRight"
                className="size-4 text-muted transition group-hover:translate-x-1"
              />
            </div>
            <p className="mt-4 text-sm font-bold">{action.label}</p>
            <p className="mt-1 text-xs text-muted">{action.text}</p>
          </Link>
        ))}
      </div>

      <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
        <div className="rounded-2xl border border-line bg-white">
          <div className="flex items-center justify-between border-b border-line p-5">
            <div>
              <h2 className="text-sm font-bold">Recent sourcing requests</h2>
              <p className="mt-1 text-xs text-muted">
                Newest customer inquiries from Snapchat and WhatsApp.
              </p>
            </div>
            <Link
              href="/admin/requests"
              className="inline-flex items-center gap-1 text-xs font-bold"
            >
              View all <Icon name="chevronRight" className="size-3.5" />
            </Link>
          </div>
          <div className="divide-y divide-line">
            {recent.map((request) => (
              <div
                key={request.id}
                className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold">
                    {request.itemDescription}
                  </p>
                  <p className="mt-1 text-xs text-muted">
                    {request.customerName} · {request.channel} · {request.createdAt}
                  </p>
                </div>
                <RequestBadge status={request.status} />
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-line bg-white p-5">
          <h2 className="text-sm font-bold">Storefront status</h2>
          <p className="mt-1 text-xs text-muted">Published listings by state</p>
          <div className="mt-5 space-y-4">
            <div>
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold">Previously sold</span>
                <span className="text-muted">3</span>
              </div>
              <div className="mt-2 h-2 rounded-full bg-canvas">
                <div className="h-2 w-[38%] rounded-full bg-slate-500" />
              </div>
            </div>
            <div>
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold">In transit</span>
                <span className="text-muted">{inTransit}</span>
              </div>
              <div className="mt-2 h-2 rounded-full bg-canvas">
                <div className="h-2 w-[25%] rounded-full bg-amber-500" />
              </div>
            </div>
            <div>
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold">Available to order</span>
                <span className="text-muted">{available}</span>
              </div>
              <div className="mt-2 h-2 rounded-full bg-canvas">
                <div className="h-2 w-[38%] rounded-full bg-emerald-500" />
              </div>
            </div>
          </div>
          <Link
            href="/admin/listings"
            className="mt-6 inline-flex items-center gap-1 text-xs font-bold"
          >
            Manage listings <Icon name="arrowRight" className="size-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
