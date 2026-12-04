import { Suspense, type ReactNode } from "react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { MobileNav } from "@/components/mobile-nav";

export function StorefrontShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-white">
      <SiteHeader />
      <main className="flex-1 pb-16 md:pb-0">{children}</main>
      <SiteFooter />
      <Suspense
        fallback={
          <nav className="fixed inset-x-0 bottom-0 z-40 h-14 border-t border-line bg-white/95 backdrop-blur md:hidden" />
        }
      >
        <MobileNav />
      </Suspense>
    </div>
  );
}
