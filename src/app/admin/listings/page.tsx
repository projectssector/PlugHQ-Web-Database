import type { Metadata } from "next";
import { AdminListingsTable } from "@/components/admin/admin-listings-table";
import { products } from "@/lib/data";

export const metadata: Metadata = { title: "Listings | Plug HQ admin" };

export default function ListingsPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-dark">
          Catalog
        </p>
        <h1 className="mt-2 text-2xl font-black tracking-tight sm:text-3xl">
          Product listings
        </h1>
        <p className="mt-1 text-sm text-muted">
          Manage published items, drafts and delivery status from one place.
        </p>
      </div>
      <AdminListingsTable products={products} />
    </div>
  );
}
