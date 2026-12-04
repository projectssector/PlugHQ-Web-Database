import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Icon } from "@/components/icons";
import { getAdminUrl } from "@/lib/site";

export const metadata: Metadata = { title: "Staff login | Plug HQ" };

export default function LoginPage() {
  const adminUrl = getAdminUrl();
  if (adminUrl) redirect(adminUrl);

  return (
    <main className="grid min-h-screen place-items-center bg-canvas p-5">
      <div className="w-full max-w-md rounded-2xl border border-line bg-white p-6 text-center shadow-sm sm:p-8">
        <span className="mx-auto grid size-12 place-items-center rounded-xl bg-brand/25">
          <Icon name="shield" className="size-5" />
        </span>
        <h1 className="mt-5 text-2xl font-black">Staff sign in</h1>
        <p className="mt-2 text-sm leading-6 text-muted">
          Admin login has moved to the Plug HQ tracker. Ask the owner to set
          <code className="mx-1 rounded bg-canvas px-1.5 py-0.5">NEXT_PUBLIC_ADMIN_URL</code>
          for this storefront deployment.
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-ink px-5 py-3 text-sm font-bold hover:bg-ink hover:text-white"
        >
          Back to store
          <Icon name="arrowRight" className="size-4" />
        </Link>
      </div>
    </main>
  );
}
