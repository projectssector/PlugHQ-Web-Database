import type { Metadata } from "next";
import { ImporterPanel } from "@/components/admin/importer-panel";

export const metadata: Metadata = { title: "1688 importer | Plug HQ admin" };

export default function ImportPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-dark">
          Hybrid workflow
        </p>
        <h1 className="mt-2 text-2xl font-black tracking-tight sm:text-3xl">
          1688 link importer
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-muted">
          Send products from the Chrome extension, review/edit the draft, set GHS pricing, then publish. Local fallback stores drafts in <code>.data/</code> until Supabase is configured.
        </p>
      </div>
      <ImporterPanel />
    </div>
  );
}
