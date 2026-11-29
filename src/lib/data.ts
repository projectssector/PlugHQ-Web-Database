export type ListingStatus =
  | "PAST_ORDER_SOLD"
  | "IN_TRANSIT"
  | "AVAILABLE_TO_ORDER";

export type ImportSource = "MANUAL_CAMERA" | "HYBRID_1688";

export type RequestStatus =
  | "NEW"
  | "QUOTED"
  | "ORDERED"
  | "COMPLETED"
  | "DECLINED";

export interface Specification {
  label: string;
  value: string;
}

export interface Product {
  slug: string;
  title: string;
  description: string;
  category: string;
  status: ListingStatus;
  art: number;
  itemPrice: number;
  shippingAndMargin: number;
  localDelivery: number;
  specifications: Specification[];
  source: ImportSource;
  location: string;
  deliveredOn: string;
  isPublished: boolean;
}

export interface CustomerRequest {
  id: string;
  customerName: string;
  channel: "SNAPCHAT" | "WHATSAPP" | "PHONE";
  contact: string;
  itemDescription: string;
  referenceLink?: string;
  deliveryLocation: string;
  status: RequestStatus;
  createdAt: string;
  quotedTotal?: number;
}

export const products: Product[] = [
  {
    slug: "iphone-15-pro-max-256gb",
    title: "Apple iPhone 15 Pro Max 256GB",
    description:
      "A past order sourced from 1688 and delivered in Accra. Factory unlocked, clean condition and ready for daily use.",
    category: "Phones & Tablets",
    status: "PAST_ORDER_SOLD",
    art: 1,
    itemPrice: 3500,
    shippingAndMargin: 420,
    localDelivery: 30,
    specifications: [
      { label: "Storage", value: "256GB" },
      { label: "Colour", value: "Natural Titanium" },
      { label: "Condition", value: "Like new" },
      { label: "Network", value: "Unlocked" },
    ],
    source: "HYBRID_1688",
    location: "East Legon, Accra",
    deliveredOn: "12 Sep 2026",
    isPublished: true,
  },
  {
    slug: "air-jordan-1-high-og",
    title: "Air Jordan 1 High OG Sneakers",
    description:
      "Classic high-top sneakers ordered for a customer in Kumasi. Verified pair with original box and spare laces.",
    category: "Sneakers",
    status: "PAST_ORDER_SOLD",
    art: 2,
    itemPrice: 1200,
    shippingAndMargin: 180,
    localDelivery: 20,
    specifications: [
      { label: "Sizes", value: "40 – 45" },
      { label: "Colour", value: "Black / White" },
      { label: "Material", value: "Leather" },
      { label: "Packaging", value: "Original box" },
    ],
    source: "HYBRID_1688",
    location: "Kumasi, Ashanti",
    deliveredOn: "28 Aug 2026",
    isPublished: true,
  },
  {
    slug: "sony-wh-1000xm5-headphones",
    title: "Sony WH-1000XM5 Wireless Headphones",
    description:
      "Noise-cancelling over-ear headphones currently on the way from China. Expected to land in Ghana this month.",
    category: "Electronics",
    status: "IN_TRANSIT",
    art: 3,
    itemPrice: 980,
    shippingAndMargin: 150,
    localDelivery: 20,
    specifications: [
      { label: "Type", value: "Over-ear" },
      { label: "Battery", value: "Up to 30 hours" },
      { label: "Connectivity", value: "Bluetooth 5.2" },
      { label: "Colour", value: "Black" },
    ],
    source: "HYBRID_1688",
    location: "Tema, Greater Accra",
    deliveredOn: "ETA 06 Dec 2026",
    isPublished: true,
  },
  {
    slug: "kids-school-backpack-set",
    title: "Kids School Backpack & Lunch Bag Set",
    description:
      "Lightweight three-piece school set with padded straps. Popular with parents ordering for the new term.",
    category: "Accessories",
    status: "AVAILABLE_TO_ORDER",
    art: 4,
    itemPrice: 180,
    shippingAndMargin: 90,
    localDelivery: 15,
    specifications: [
      { label: "Pieces", value: "Backpack + lunch bag + pencil case" },
      { label: "Material", value: "Water-resistant polyester" },
      { label: "Colours", value: "Navy, Pink, Green" },
      { label: "Age", value: "6 – 12 years" },
    ],
    source: "MANUAL_CAMERA",
    location: "Dansoman, Accra",
    deliveredOn: "Ready to order",
    isPublished: true,
  },
  {
    slug: "samsung-galaxy-s24-ultra",
    title: "Samsung Galaxy S24 Ultra 512GB",
    description:
      "Flagship handset delivered to a customer in Tema. Full kit with charger, cable and protective case.",
    category: "Phones & Tablets",
    status: "PAST_ORDER_SOLD",
    art: 5,
    itemPrice: 4200,
    shippingAndMargin: 500,
    localDelivery: 30,
    specifications: [
      { label: "Storage", value: "512GB" },
      { label: "Colour", value: "Titanium Grey" },
      { label: "Camera", value: "200MP" },
      { label: "Condition", value: "Brand new" },
    ],
    source: "HYBRID_1688",
    location: "Tema, Greater Accra",
    deliveredOn: "04 Sep 2026",
    isPublished: true,
  },
  {
    slug: "stainless-steel-blender",
    title: "Stainless Steel Countertop Blender",
    description:
      "Powerful kitchen blender with multiple speed settings. A recent addition to our home & living showcase.",
    category: "Home & Living",
    status: "AVAILABLE_TO_ORDER",
    art: 6,
    itemPrice: 320,
    shippingAndMargin: 120,
    localDelivery: 20,
    specifications: [
      { label: "Capacity", value: "1.8 litres" },
      { label: "Power", value: "1200W" },
      { label: "Blades", value: "6 stainless steel" },
      { label: "Colours", value: "Silver / Black" },
    ],
    source: "MANUAL_CAMERA",
    location: "Achimota, Accra",
    deliveredOn: "Ready to order",
    isPublished: true,
  },
  {
    slug: "leather-biker-jacket",
    title: "Men's Leather Biker Jacket",
    description:
      "Slim-fit faux leather jacket photographed on arrival. Sizes can be sourced again on request.",
    category: "Fashion",
    status: "IN_TRANSIT",
    art: 7,
    itemPrice: 650,
    shippingAndMargin: 160,
    localDelivery: 20,
    specifications: [
      { label: "Sizes", value: "M – XXL" },
      { label: "Material", value: "Faux leather" },
      { label: "Lining", value: "Polyester" },
      { label: "Colour", value: "Black" },
    ],
    source: "MANUAL_CAMERA",
    location: "Spintex, Accra",
    deliveredOn: "ETA 18 Dec 2026",
    isPublished: true,
  },
  {
    slug: "smart-watch-series-9",
    title: "Smart Watch Series 9 with Strap",
    description:
      "Fitness tracker with heart-rate monitor and interchangeable straps. Verified and packaged before shipping.",
    category: "Accessories",
    status: "AVAILABLE_TO_ORDER",
    art: 8,
    itemPrice: 540,
    shippingAndMargin: 110,
    localDelivery: 15,
    specifications: [
      { label: "Display", value: "1.9 inch AMOLED" },
      { label: "Battery", value: "Up to 7 days" },
      { label: "Water rating", value: "IP68" },
      { label: "Straps", value: "3 included" },
    ],
    source: "HYBRID_1688",
    location: "East Legon, Accra",
    deliveredOn: "Ready to order",
    isPublished: true,
  },
];

export const customerRequests: CustomerRequest[] = [
  {
    id: "REQ-2048",
    customerName: "Ama Serwaa",
    channel: "SNAPCHAT",
    contact: "@ama.serwaa",
    itemDescription: "Kids rain boots, size 32, any bright colour",
    deliveryLocation: "East Legon, Accra",
    status: "NEW",
    createdAt: "Today, 09:14",
  },
  {
    id: "REQ-2047",
    customerName: "Kwame Mensah",
    channel: "WHATSAPP",
    contact: "+233 24 *** 1188",
    itemDescription: "Bluetooth speaker with solar charging",
    referenceLink: "detail.1688.com/offer/1234567.html",
    deliveryLocation: "Tema, Greater Accra",
    status: "QUOTED",
    createdAt: "Today, 08:02",
    quotedTotal: 460,
  },
  {
    id: "REQ-2046",
    customerName: "Efua Boateng",
    channel: "SNAPCHAT",
    contact: "@efua.boateng",
    itemDescription: "Wireless keyboard and mouse combo",
    deliveryLocation: "Kumasi, Ashanti",
    status: "ORDERED",
    createdAt: "Yesterday, 17:45",
    quotedTotal: 380,
  },
  {
    id: "REQ-2045",
    customerName: "Yaw Oppong",
    channel: "PHONE",
    contact: "+233 20 *** 4401",
    itemDescription: "Car seat covers, leather look, Toyota Corolla",
    deliveryLocation: "Achimota, Accra",
    status: "COMPLETED",
    createdAt: "Yesterday, 11:20",
    quotedTotal: 720,
  },
  {
    id: "REQ-2044",
    customerName: "Zoe Adams",
    channel: "WHATSAPP",
    contact: "+233 55 *** 0092",
    itemDescription: "Pet grooming gloves",
    deliveryLocation: "Cantonments, Accra",
    status: "DECLINED",
    createdAt: "22 Nov 2026",
  },
];

export function getProduct(slug: string) {
  return products.find((product) => product.slug === slug);
}

export function relatedProducts(slug: string) {
  const current = getProduct(slug);
  if (!current) return products.slice(0, 3);
  return products
    .filter(
      (product) =>
        product.slug !== slug && product.category === current.category,
    )
    .concat(products.filter((product) => product.slug !== slug))
    .slice(0, 3);
}

export function totalFor(product: Product) {
  return product.itemPrice + product.shippingAndMargin + product.localDelivery;
}
