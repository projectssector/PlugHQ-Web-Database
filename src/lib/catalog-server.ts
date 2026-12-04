import {
  displayImageUrl,
  getPublishedProductBySlug,
  getPublishedProducts,
  type ImportSource,
  type ListingStatus,
  type Product,
  type Specification,
} from "./data";
import { localApprovedProducts } from "./importer/local-store";

const STATUSES: ListingStatus[] = [
  "PAST_ORDER_SOLD",
  "IN_TRANSIT",
  "AVAILABLE_TO_ORDER",
];

function asString(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function asNumber(value: unknown): number {
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
}

function asSpecifications(value: unknown): Specification[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((item) => {
    if (!item || typeof item !== "object") return [];
    const spec = item as Record<string, unknown>;
    const label = asString(spec.label);
    const specValue = asString(spec.value);
    return label || specValue ? [{ label, value: specValue }] : [];
  });
}

function localToProduct(row: Record<string, unknown>): Product | null {
  const slug = asString(row.slug);
  const title = asString(row.title);
  if (!slug || !title) return null;
  const status = STATUSES.includes(row.status as ListingStatus)
    ? (row.status as ListingStatus)
    : "AVAILABLE_TO_ORDER";
  const images = Array.isArray(row.images)
    ? row.images
        .filter((image): image is string => typeof image === "string" && Boolean(image))
        .map(displayImageUrl)
    : [];
  return {
    slug,
    title,
    description: asString(row.description),
    category: asString(row.category) || "Accessories",
    status,
    art: asNumber(row.art) || 1,
    itemPrice: asNumber(row.itemPriceGhs),
    shippingAndMargin: asNumber(row.shippingAndMarginGhs),
    localDelivery: asNumber(row.localDeliveryGhs),
    specifications: asSpecifications(row.specifications),
    source: (row.source === "MANUAL_CAMERA" ? "MANUAL_CAMERA" : "HYBRID_1688") as ImportSource,
    location: asString(row.location) || "Accra, Ghana",
    deliveredOn: asString(row.deliveredOn) || "Ready to order",
    isPublished: row.isPublished !== false,
    images,
  };
}

async function localProducts(): Promise<Product[]> {
  if (process.env.NODE_ENV === "production") return [];
  const rows = await localApprovedProducts();
  return rows
    .map(localToProduct)
    .filter((product): product is Product => product !== null && product.isPublished);
}

export async function loadPublishedProducts(): Promise<Product[]> {
  const [remote, local] = await Promise.all([getPublishedProducts(), localProducts()]);
  const seen = new Set(remote.map((product) => product.slug));
  return [...remote, ...local.filter((product) => !seen.has(product.slug))];
}

export async function loadPublishedProductBySlug(slug: string): Promise<Product | null> {
  const remote = await getPublishedProductBySlug(slug);
  if (remote) return remote;
  const local = await localProducts();
  return local.find((product) => product.slug === slug) ?? null;
}
