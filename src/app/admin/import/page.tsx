import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getAdminUrl } from "@/lib/site";

export const metadata: Metadata = { title: "1688 importer | Plug HQ admin" };

export default function ImportPage() {
  const adminUrl = getAdminUrl();
  if (adminUrl) redirect(adminUrl);
  return null;
}
