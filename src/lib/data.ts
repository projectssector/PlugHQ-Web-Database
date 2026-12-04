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
  images: string[];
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

export interface CustomerRequestInput {
  customerName: string;
  channel: "SNAPCHAT" | "WHATSAPP" | "PHONE";
  contact: string;
  itemDescription: string;
  referenceLink?: string;
  deliveryLocation: string;
}

export const products: Product[] = [];
export const customerRequests: CustomerRequest[] = [];

type ProductRow = {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  category: string | null;
  status: ListingStatus;
  source: ImportSource;
  item_price_ghs: string | number | null;
  shipping_and_margin_ghs: string | number | null;
  local_delivery_ghs: string | number | null;
  specifications: unknown;
  art: number | string | null;
  location: string | null;
  delivered_on: string | null;
  is_published: boolean | null;
};

type ProductImageRow = {
  product_id: string;
  storage_path: string | null;
  public_url: string | null;
  source_url: string | null;
  sort_order: number | string | null;
  is_primary: boolean | null;
};

const supabaseUrl = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").replace(/\/+$/, "");
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";
const imageSelect = "product_id,storage_path,public_url,source_url,sort_order,is_primary";

function hasSupabaseConfig() {
  return Boolean(supabaseUrl && supabaseAnonKey);
}

function restHeaders() {
  return {
    apikey: supabaseAnonKey,
    Authorization: `Bearer ${supabaseAnonKey}`,
  };
}

async function supabaseSelect<T>(table: string, params: URLSearchParams): Promise<T[]> {
  if (!hasSupabaseConfig()) return [];

  const response = await fetch(`${supabaseUrl}/rest/v1/${table}?${params.toString()}`, {
    headers: restHeaders(),
    cache: "no-store",
  });
  if (!response.ok) return [];

  return (await response.json()) as T[];
}

function toText(value: unknown) {
  return typeof value === "string" || typeof value === "number" ? String(value) : "";
}

function toNumber(value: unknown) {
  const parsed = typeof value === "number" ? value : Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function toSpecifications(value: unknown): Specification[] {
  if (!Array.isArray(value)) return [];

  return value.flatMap((item) => {
    if (!item || typeof item !== "object") return [];
    const record = item as Record<string, unknown>;
    const label = toText(record.label);
    const specValue = toText(record.value);
    return label || specValue ? [{ label, value: specValue }] : [];
  });
}

export function publicImageUrl(row: ProductImageRow) {
  if (row.public_url) return row.public_url;
  if (row.storage_path && supabaseUrl) {
    return `${supabaseUrl}/storage/v1/object/public/product-images/${row.storage_path.replace(/^\/+/, "")}`;
  }
  return row.source_url ?? "";
}

export function displayImageUrl(url: string) {
  try {
    const parsed = new URL(url);
    if (parsed.protocol === "https:" && parsed.hostname.endsWith(".alicdn.com")) {
      return `/api/image-proxy?url=${encodeURIComponent(url)}`;
    }
  } catch {
    return url;
  }
  return url;
}

function toProduct(row: ProductRow, imageRows: ProductImageRow[]): Product {
  const images = [...imageRows]
    .sort(
      (a, b) =>
        Number(Boolean(b.is_primary)) - Number(Boolean(a.is_primary)) ||
        toNumber(a.sort_order) - toNumber(b.sort_order),
    )
    .map(publicImageUrl)
    .filter(Boolean)
    .map(displayImageUrl);

  return {
    slug: row.slug,
    title: row.title,
    description: row.description ?? "",
    category: row.category || "Accessories",
    status: row.status,
    art: toNumber(row.art) || 1,
    itemPrice: toNumber(row.item_price_ghs),
    shippingAndMargin: toNumber(row.shipping_and_margin_ghs),
    localDelivery: toNumber(row.local_delivery_ghs),
    specifications: toSpecifications(row.specifications),
    source: row.source,
    location: row.location || "Accra, Ghana",
    deliveredOn: row.delivered_on || "Ready to order",
    isPublished: Boolean(row.is_published),
    images,
  };
}

export async function getPublishedProducts(): Promise<Product[]> {
  const rows = await supabaseSelect<ProductRow>(
    "products",
    new URLSearchParams({
      select:
        "id,slug,title,description,category,status,source,item_price_ghs,shipping_and_margin_ghs,local_delivery_ghs,specifications,art,location,delivered_on,is_published",
      is_published: "eq.true",
      order: "created_at.desc",
    }),
  );
  if (!rows.length) return [];

  const imageRows = await supabaseSelect<ProductImageRow>(
    "product_images",
    new URLSearchParams({ select: imageSelect, order: "sort_order.asc" }),
  );
  const byProduct = new Map<string, ProductImageRow[]>();
  for (const image of imageRows) {
    const list = byProduct.get(image.product_id) ?? [];
    list.push(image);
    byProduct.set(image.product_id, list);
  }

  return rows.map((row) => toProduct(row, byProduct.get(row.id) ?? []));
}

export async function getPublishedProductBySlug(slug: string): Promise<Product | null> {
  const rows = await supabaseSelect<ProductRow>(
    "products",
    new URLSearchParams({
      select:
        "id,slug,title,description,category,status,source,item_price_ghs,shipping_and_margin_ghs,local_delivery_ghs,specifications,art,location,delivered_on,is_published",
      slug: `eq.${slug}`,
      is_published: "eq.true",
      limit: "1",
    }),
  );
  const row = rows[0];
  if (!row) return null;

  const imageRows = await supabaseSelect<ProductImageRow>(
    "product_images",
    new URLSearchParams({
      select: imageSelect,
      product_id: `eq.${row.id}`,
      order: "sort_order.asc",
    }),
  );

  return toProduct(row, imageRows);
}

export function relatedProducts(slug: string, products: Product[] = []) {
  const current = products.find((product) => product.slug === slug);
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

export async function createCustomerRequest(input: CustomerRequestInput) {
  if (!hasSupabaseConfig()) throw new Error("Supabase is not configured.");

  const requestCode = `REQ-${Date.now().toString(36).toUpperCase()}-${Math.random()
    .toString(36)
    .slice(2, 6)
    .toUpperCase()}`;

  const response = await fetch(`${supabaseUrl}/rest/v1/customer_requests`, {
    method: "POST",
    headers: {
      ...restHeaders(),
      "Content-Type": "application/json",
      Prefer: "return=minimal",
    },
    body: JSON.stringify({
      request_code: requestCode,
      customer_name: input.customerName,
      channel: input.channel,
      contact: input.contact,
      item_description: input.itemDescription,
      reference_link: input.referenceLink || null,
      delivery_location: input.deliveryLocation,
      status: "NEW",
    }),
    cache: "no-store",
  });

  if (!response.ok) {
    const detail = await response.text();
    throw new Error(detail || `Request failed (${response.status}).`);
  }
}
