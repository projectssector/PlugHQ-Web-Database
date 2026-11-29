import type { Metadata } from "next";
import { RequestsInbox } from "@/components/admin/requests-inbox";

export const metadata: Metadata = { title: "Requests | Plug HQ admin" };

export default function RequestsPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-dark">
          Customer pipeline
        </p>
        <h1 className="mt-2 text-2xl font-black tracking-tight sm:text-3xl">
          Sourcing requests
        </h1>
        <p className="mt-1 text-sm text-muted">
          Track each request from new to quoted, ordered and delivered.
        </p>
      </div>
      <RequestsInbox />
    </div>
  );
}
