import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getAdminUrl } from "@/lib/site";

export const metadata: Metadata = { title: "Add listing | Plug HQ admin" };

export default function NewListingPage() {
  const adminUrl = getAdminUrl();
  if (adminUrl) redirect(adminUrl);
  return null;
}
