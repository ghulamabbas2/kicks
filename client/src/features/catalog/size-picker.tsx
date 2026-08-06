import type { ProductVariant } from '@kicks/shared';

import { cn } from '@/lib/utils';

type SizePickerProps = {
  variants: ProductVariant[];
  /** Currently selected US size, or null when nothing is picked yet. */
  selected: number | null;
  onSelect: (size: number) => void;
};

/** Trims a US size to its shortest label: 9 → "9", 9.5 → "9.5". */
function sizeLabel(size: number): string {
  return Number.isInteger(size) ? String(size) : size.toFixed(1);
}

export function SizePicker({ variants, selected, onSelect }: SizePickerProps): React.JSX.Element {
  return (
    <fieldset>
      <legend className="mb-3 font-mono text-[11px] tracking-widest text-concrete uppercase">
        Select size (US)
      </legend>
      <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="US size">
        {variants.map((variant) => {
          const soldOut = variant.stock <= 0;
          const isSelected = selected === variant.size;
          return (
            <button
              key={variant.size}
              type="button"
              role="radio"
              aria-checked={isSelected}
              disabled={soldOut}
              onClick={() => onSelect(variant.size)}
              aria-label={soldOut ? `Size ${sizeLabel(variant.size)}, sold out` : undefined}
              className={cn(
                'min-w-12 rounded-md border px-3 py-2 text-center font-mono text-sm outline-none transition-colors focus-visible:ring-[3px] focus-visible:ring-ring',
                soldOut && 'cursor-not-allowed border-border text-concrete/50 line-through',
                !soldOut && isSelected && 'border-ink bg-ink text-paper',
                !soldOut && !isSelected && 'border-ink/20 text-ink hover:border-ink',
              )}
            >
              {sizeLabel(variant.size)}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
