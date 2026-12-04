import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getAdminUrl } from "@/lib/site";

export const metadata: Metadata = { title: "Requests | Plug HQ admin" };

export default function RequestsPage() {
  const adminUrl = getAdminUrl();
  if (adminUrl) redirect(adminUrl);
  return null;
}
