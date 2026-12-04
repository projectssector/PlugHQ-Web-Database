"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CONTACT, whatsappLink } from "@/lib/site";
import { Icon, type IconName } from "@/components/icons";

const items: { href: string; label: string; icon: IconName }[] = [
  { href: "/", label: "Home", icon: "dashboard" },
  { href: "/#catalog", label: "Browse", icon: "box" },
  { href: "/request", label: "Request", icon: "sparkle" },
];

export function MobileNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 backdrop-blur md:hidden">
      <div className="grid grid-cols-4">
        {items.map((item) => {
          const active =
            item.href === "/" ? pathname === "/" : pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center gap-1 py-2.5 text-[10px] font-bold ${
                active ? "text-ink" : "text-muted"
              }`}
            >
              <Icon name={item.icon} className="size-5" />
              {item.label}
            </Link>
          );
        })}
        <a
          href={whatsappLink("Hi Plug HQ, I need help finding an item.")}
          target="_blank"
          rel="noreferrer"
          aria-label={`Chat on WhatsApp: ${CONTACT.whatsappHandle}`}
          className="flex flex-col items-center gap-1 py-2.5 text-[10px] font-bold text-[#25d366]"
        >
          <Icon name="whatsapp" className="size-5" />
          Chat
        </a>
      </div>
    </nav>
  );
}
