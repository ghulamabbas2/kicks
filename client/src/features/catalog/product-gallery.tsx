import { useState } from 'react';

import { cn } from '@/lib/utils';

type ProductGalleryProps = {
  /** Gallery image URLs; the first is shown by default. */
  images: string[];
  /** Tailwind gradient classes shown behind an image while it loads. */
  swatch: string;
  /** Product name, for image alt text. */
  name: string;
  /** Style code, printed as a box-label overlay to match the catalog card. */
  styleCode: string;
};

export function ProductGallery({
  images,
  swatch,
  name,
  styleCode,
}: ProductGalleryProps): React.JSX.Element {
  const [active, setActive] = useState(0);
  const hero = images[active] ?? images[0];

  return (
    <div className="flex flex-col gap-3">
      <div className="relative overflow-hidden rounded-md border border-border bg-card">
        <span className="absolute top-3 left-3 z-10 rounded-sm bg-paper/85 px-1.5 py-0.5 font-mono text-[11px] tracking-wide text-ink backdrop-blur-sm">
          {styleCode}
        </span>
        <div className={cn('aspect-square w-full bg-gradient-to-br', swatch)}>
          {hero && (
            <img
              src={hero}
              alt={name}
              className="h-full w-full object-cover"
              // The hero is above the fold; load it eagerly.
              fetchPriority="high"
            />
          )}
        </div>
      </div>

      {images.length > 1 && (
        <ul className="flex flex-wrap gap-3" aria-label={`${name} images`}>
          {images.map((src, i) => {
            const selected = i === active;
            return (
              <li key={src}>
                <button
                  type="button"
                  onClick={() => setActive(i)}
                  aria-label={`View image ${i + 1}`}
                  aria-current={selected}
                  className={cn(
                    'size-16 overflow-hidden rounded-md border bg-gradient-to-br outline-none transition-colors focus-visible:ring-[3px] focus-visible:ring-ring sm:size-20',
                    swatch,
                    selected ? 'border-ink' : 'border-border hover:border-ink/40',
                  )}
                >
                  <img src={src} alt="" className="h-full w-full object-cover" loading="lazy" />
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
