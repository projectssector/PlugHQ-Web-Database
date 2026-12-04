import Image from "next/image";
import Link from "next/link";
import { totalFor, type Product } from "@/lib/data";
import { formatGHS } from "@/lib/site";
import { Icon } from "@/components/icons";
import { ProductArt } from "@/components/product-art";
import { StatusBadge } from "@/components/status-badge";

export function ProductCard({ product }: { product: Product }) {
  return (
    <Link
      href={`/item/${product.slug}`}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-white transition hover:-translate-y-0.5 hover:shadow-lg"
    >
      <div className="relative aspect-square overflow-hidden bg-canvas">
        {product.images[0] ? (
          <Image
            src={product.images[0]}
            alt={product.title}
            fill
            unoptimized
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover transition duration-300 group-hover:scale-105"
          />
        ) : (
          <ProductArt
            art={product.art}
            className="size-full transition duration-300 group-hover:scale-105"
          />
        )}
        <div className="absolute left-3 top-3">
          <StatusBadge status={product.status} />
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <p className="text-[11px] font-bold uppercase tracking-wide text-muted">
          {product.category}
        </p>
        <h3 className="line-clamp-2 text-sm font-bold leading-snug sm:text-base">
          {product.title}
        </h3>
        <p className="mt-auto text-lg font-black text-ink sm:text-xl">
          {formatGHS(totalFor(product))}
        </p>
        <div className="flex items-center justify-between text-xs text-muted">
          <span className="inline-flex items-center gap-1">
            <Icon name="location" className="size-3.5" />
            <span className="max-w-32 truncate">{product.location}</span>
          </span>
          <span className="font-bold text-ink group-hover:underline">
            View item
          </span>
        </div>
      </div>
    </Link>
  );
}
