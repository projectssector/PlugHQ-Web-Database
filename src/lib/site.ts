export const CONTACT = {
  snapchatHandle: "@plug_hq",
  snapchatUrl: "https://www.snapchat.com/add/plughq",
  whatsappNumber: "233000000000",
  phoneDisplay: "+233 00 000 0000",
  email: "hello@plughq.example",
  location: "Accra, Ghana",
};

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
  return `https://wa.me/${CONTACT.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

export function productMessage(title: string) {
  return `Hi Plug HQ, I'm interested in ${title}. Is it available?`;
}
