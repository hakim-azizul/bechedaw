"use client";

import Image from "next/image";
import { useState } from "react";

export function ListingGallery({ images, title }: { images: string[]; title: string }) {
  const [current, setCurrent] = useState(0);

  return (
    <div className="space-y-3">
      <div className="relative aspect-[4/3] overflow-hidden rounded-xl border bg-secondary">
        <Image
          src={images[current]}
          alt={title}
          fill
          preload
          sizes="(min-width: 1280px) 620px, (min-width: 1024px) 50vw, 100vw"
          className="object-contain"
        />
      </div>
      {images.length > 1 && (
        <div className="grid grid-cols-5 gap-2">
          {images.map((image, index) => (
            <button
              key={image}
              type="button"
              aria-label={`Show photo ${index + 1}`}
              aria-pressed={index === current}
              onClick={() => setCurrent(index)}
              className="relative aspect-[4/3] overflow-hidden rounded-md border outline-none focus-visible:ring-3 focus-visible:ring-ring/50 aria-pressed:border-primary aria-pressed:ring-1 aria-pressed:ring-primary"
            >
              <Image src={image} alt="" fill sizes="120px" className="object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
