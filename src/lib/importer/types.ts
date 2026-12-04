export type ImportStatus = "DRAFT" | "APPROVED" | "REJECTED";
export type Specification = { label: string; value: string };

export type Draft = {
  id: string;
  sourceUrl: string;
  offerId: string | null;
  status: ImportStatus;
  titleOriginal: string;
  titleEn: string;
  descriptionOriginal: string;
  descriptionEn: string;
  specsOriginal: Specification[];
  specsEn: Specification[];
  images: string[];
  selectedImages: Record<string, boolean>;
  priceCny: number | null;
  itemPriceGhs: number;
  shippingAndMarginGhs: number;
  localDeliveryGhs: number;
  internalNotes: string;
  createdAt: string;
  updatedAt: string;
};

export type IngestPayload = {
  sourceUrl: string;
  offerId?: string;
  titleOriginal?: string;
  title?: string;
  descriptionOriginal?: string;
  description?: string;
  specs?: Specification[] | string | Record<string, string>;
  images?: string[];
  priceCny?: number;
};
