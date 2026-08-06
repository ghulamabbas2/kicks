import {
  PRODUCT_CATEGORIES,
  PRODUCT_SORTS,
  type ProductCategory,
  type ProductSort,
} from '@kicks/shared';

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

const ALL = 'all';

const CATEGORY_LABELS: Record<ProductCategory, string> = {
  running: 'Running',
  lifestyle: 'Lifestyle',
  basketball: 'Basketball',
  trail: 'Trail',
};

const SORT_LABELS: Record<ProductSort, string> = {
  newest: 'Newest',
  price_asc: 'Price: Low → High',
  price_desc: 'Price: High → Low',
};

type CatalogToolbarProps = {
  category: ProductCategory | undefined;
  sort: ProductSort;
  onCategoryChange: (category: ProductCategory | undefined) => void;
  onSortChange: (sort: ProductSort) => void;
};

/** A field label + control pair, laid out like a spec-sheet row. */
function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}): React.JSX.Element {
  return (
    <label className="flex items-center gap-2">
      <span className="font-mono text-[11px] tracking-widest text-concrete uppercase">{label}</span>
      {children}
    </label>
  );
}

export function CatalogToolbar({
  category,
  sort,
  onCategoryChange,
  onSortChange,
}: CatalogToolbarProps): React.JSX.Element {
  return (
    <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
      <Field label="Filter">
        <Select
          value={category ?? ALL}
          onValueChange={(value) =>
            onCategoryChange(value === ALL ? undefined : (value as ProductCategory))
          }
        >
          <SelectTrigger className="w-[160px] font-mono text-xs" aria-label="Filter by category">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>All categories</SelectItem>
            {PRODUCT_CATEGORIES.map((value) => (
              <SelectItem key={value} value={value}>
                {CATEGORY_LABELS[value]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Field>

      <Field label="Sort">
        <Select value={sort} onValueChange={(value) => onSortChange(value as ProductSort)}>
          <SelectTrigger className="w-[180px] font-mono text-xs" aria-label="Sort products">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {PRODUCT_SORTS.map((value) => (
              <SelectItem key={value} value={value}>
                {SORT_LABELS[value]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Field>
    </div>
  );
}
