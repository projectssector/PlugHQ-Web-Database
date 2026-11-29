import type { Product } from "@/lib/data";
import { formatGHS } from "@/lib/site";

export function PriceBreakdown({
  product,
  compact = false,
}: {
  product: Product;
  compact?: boolean;
}) {
  const total =
    product.itemPrice + product.shippingAndMargin + product.localDelivery;

  return (
    <div className={compact ? "space-y-1.5" : "space-y-3"}>
      <div className="flex items-center justify-between gap-4 text-sm">
        <span className="text-muted">Item price</span>
        <span className="font-semibold">{formatGHS(product.itemPrice)}</span>
      </div>
      <div className="flex items-center justify-between gap-4 text-sm">
        <span className="text-muted">China → Ghana shipping + service</span>
        <span className="font-semibold">
          {formatGHS(product.shippingAndMargin)}
        </span>
      </div>
      <div className="flex items-center justify-between gap-4 text-sm">
        <span className="text-muted">Local delivery</span>
        <span className="font-semibold">{formatGHS(product.localDelivery)}</span>
      </div>
      <div className="flex items-center justify-between gap-4 border-t border-dashed border-line pt-3">
        <span className="text-sm font-bold">Estimated total</span>
        <span className="text-xl font-black text-ink sm:text-2xl">
          {formatGHS(total)}
        </span>
      </div>
    </div>
  );
}
