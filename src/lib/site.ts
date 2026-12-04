export const CONTACT = {
  snapchatHandle: "phqofficial26",
  whatsappHandle: "@plughq.gh",
  facebookUrl: "https://www.facebook.com/share/1FtjQnJ11A/?mibextid=wwXIfr",
  instagramHandle: "plughq.gh",
  email: "hello@plughq.example",
  location: "Accra, Ghana",
};

export type SocialLink = {
  icon: "snapchat" | "whatsapp" | "facebook" | "instagram";
  label: string;
  handle: string;
  href: string;
  className: string;
};

export const SOCIAL_LINKS: SocialLink[] = [
  {
    icon: "snapchat",
    label: "Snapchat",
    handle: "phqofficial26",
    href: "https://www.snapchat.com/add/phqofficial26",
    className: "bg-[#fffc00] text-ink hover:bg-[#f2ef00]",
  },
  {
    icon: "whatsapp",
    label: "WhatsApp",
    handle: "@plughq.gh",
    href: whatsappLink("Hi Plug HQ, I need help finding an item."),
    className: "bg-[#25d366] text-white hover:bg-[#1eb857]",
  },
  {
    icon: "facebook",
    label: "Facebook",
    handle: "Plug HQ",
    href: CONTACT.facebookUrl,
    className: "bg-[#1877f2] text-white hover:bg-[#166fe5]",
  },
  {
    icon: "instagram",
    label: "Instagram",
    handle: "plughq.gh",
    href: "https://www.instagram.com/plughq.gh/",
    className: "bg-[#e1306c] text-white hover:bg-[#c72a60]",
  },
];

export const CATEGORIES = [
  "Phones & Tablets",
  "Fashion",
  "Electronics",
  "Home & Living",
  "Sneakers",
  "Accessories",
] as const;

export function formatGHS(value: number) {
  return `GH₵ ${value.toLocaleString("en-GH", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function whatsappLink(message: string) {
  return `https://wa.me/?text=${encodeURIComponent(message)}`;
}

export function productMessage(title: string) {
  return `Hi Plug HQ, I'm interested in ${title}. Is it available?`;
}

export function getAdminUrl() {
  const value = process.env.NEXT_PUBLIC_ADMIN_URL?.trim();
  if (!value || !/^https?:\/\//i.test(value)) return null;
  return value.replace(/\/+$/, "");
}
