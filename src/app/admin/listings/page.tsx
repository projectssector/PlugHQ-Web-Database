import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getAdminUrl } from "@/lib/site";

export const metadata: Metadata = { title: "Listings | Plug HQ admin" };

export default function ListingsPage() {
  const adminUrl = getAdminUrl();
  if (adminUrl) redirect(adminUrl);
  return null;
}
