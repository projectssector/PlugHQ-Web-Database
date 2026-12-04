"use client";

import { useState } from "react";
import Image from "next/image";
import type { ProductArtProps } from "@/components/gallery-types";
import { ProductArt } from "@/components/product-art";
import { Icon } from "@/components/icons";

const fallbackViews = [
  "scale-100",
  "scale-125 -translate-x-4",
  "scale-125 translate-x-4 translate-y-2",
];

export function Gallery({ art, title, images = [] }: ProductArtProps) {
  const [active, setActive] = useState(0);
  const useImages = images.length > 0;
  const views = useImages ? images : fallbackViews;

  return (
    <div>
      <div className="relative aspect-square overflow-hidden rounded-2xl border border-line bg-canvas">
        {useImages ? (
          <Image
            src={images[active]}
            alt={title}
            fill
            unoptimized
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover"
          />
        ) : (
          <div
            className={`size-full transition duration-300 ${fallbackViews[active]}`}
            data-title={title}
          >
            <ProductArt art={art} className="size-full" />
          </div>
        )}
        <span className="absolute bottom-3 left-3 rounded-full bg-white/90 px-3 py-1 text-xs font-bold">
          {active + 1} / {views.length}
        </span>
      </div>
      <div className="mt-3 flex gap-2">
        {views.map((view, index) => (
          <button
            key={useImages ? view : index}
            type="button"
            onClick={() => setActive(index)}
            aria-label={`View image ${index + 1}`}
            className={`relative size-16 shrink-0 overflow-hidden rounded-xl border-2 transition sm:size-20 ${
              active === index ? "border-ink" : "border-transparent opacity-70"
            }`}
          >
            {useImages ? (
              <Image
                src={view}
                alt=""
                fill
                unoptimized
                sizes="80px"
                className="object-cover"
              />
            ) : (
              <div className={`size-full ${view}`}>
                <ProductArt art={art} className="size-full" />
              </div>
            )}
          </button>
        ))}
      </div>
      <p className="mt-3 inline-flex items-center gap-2 text-xs text-muted">
        <Icon name="camera" className="size-4" />
        {useImages
          ? "Photos from the original Plug HQ order"
          : "Illustration from the Plug HQ order archive"}
      </p>
    </div>
  );
}
