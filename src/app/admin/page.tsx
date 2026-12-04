import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getAdminUrl } from "@/lib/site";

export const metadata: Metadata = { title: "Admin overview | Plug HQ" };

export default function AdminPage() {
  const adminUrl = getAdminUrl();
  if (adminUrl) redirect(adminUrl);
  return null;
}
