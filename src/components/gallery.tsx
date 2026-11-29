"use client";

import { useState } from "react";
import type { ProductArtProps } from "@/components/gallery-types";
import { ProductArt } from "@/components/product-art";
import { Icon } from "@/components/icons";

export function Gallery({ art, title }: ProductArtProps) {
  const [active, setActive] = useState(0);
  const views = [
    "scale-100",
    "scale-125 -translate-x-4",
    "scale-125 translate-x-4 translate-y-2",
  ];

  return (
    <div>
      <div className="relative aspect-square overflow-hidden rounded-2xl border border-line bg-canvas">
        <div
          className={`size-full transition duration-300 ${views[active]}`}
          data-title={title}
        >
          <ProductArt art={art} className="size-full" />
        </div>
        <span className="absolute bottom-3 left-3 rounded-full bg-white/90 px-3 py-1 text-xs font-bold">
          {active + 1} / {views.length}
        </span>
      </div>
      <div className="mt-3 flex gap-2">
        {views.map((view, index) => (
          <button
            key={view}
            type="button"
            onClick={() => setActive(index)}
            aria-label={`View image ${index + 1}`}
            className={`size-16 overflow-hidden rounded-xl border-2 transition sm:size-20 ${
              active === index ? "border-ink" : "border-transparent opacity-70"
            }`}
          >
            <div className={`size-full ${view}`}>
              <ProductArt art={art} className="size-full" />
            </div>
          </button>
        ))}
      </div>
      <p className="mt-3 inline-flex items-center gap-2 text-xs text-muted">
        <Icon name="camera" className="size-4" />
        Photos from the original Plug HQ order
      </p>
    </div>
  );
}
