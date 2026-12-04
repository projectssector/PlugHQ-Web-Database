import { redirect } from "next/navigation";
import { getAdminUrl } from "@/lib/site";

export default function AdminLayout() {
  const adminUrl = getAdminUrl();
  if (adminUrl) redirect(adminUrl);

  return (
    <main className="grid min-h-screen place-items-center bg-canvas p-5">
      <div className="w-full max-w-md rounded-2xl border border-line bg-white p-6 text-center shadow-sm">
        <h1 className="text-xl font-black">Admin moved to the tracker</h1>
        <p className="mt-2 text-sm leading-6 text-muted">
          Set <code className="rounded bg-canvas px-1.5 py-0.5">NEXT_PUBLIC_ADMIN_URL</code>{" "}
          to the deployed tracker URL to send staff there automatically.
        </p>
      </div>
    </main>
  );
}
