import type { Metadata } from "next";
import { ListingForm } from "@/components/admin/listing-form";

export const metadata: Metadata = { title: "Add listing | Plug HQ admin" };

export default function NewListingPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-dark">
          New listing
        </p>
        <h1 className="mt-2 text-2xl font-black tracking-tight sm:text-3xl">
          Add an item to the showcase
        </h1>
        <p className="mt-1 text-sm text-muted">
          Use a phone camera photo or start from a 1688 draft, then enter pricing
          yourself before publishing.
        </p>
      </div>
      <ListingForm />
    </div>
  );
}
