// Add / edit form for a product. Captures the product fields (so the created item renders
// on the storefront), validates against the shared CreateProductSchema before submitting,
// and round-trips server field errors inline. Images upload to Cloudinary via the admin
// endpoint; the gallery holds many, and the first is the primary shown on the card.
import { useRef, useState } from 'react';
import { Loader2, Plus, Star, Trash2, Upload, X } from 'lucide-react';

import {
  CreateProductSchema,
  PRODUCT_CATEGORIES,
  type CreateProductInput,
  type ProductCategory,
  type PublicProduct,
} from '@kicks/shared';

import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { AuthField } from '@/features/auth/auth-field';
import { fieldErrorsFromZod, type FieldErrorMap } from '@/features/auth/form-errors';
import { ApiError } from '@/lib/api';
import { cn } from '@/lib/utils';

interface VariantDraft {
  size: string;
  stock: string;
}

interface ProductDraft {
  name: string;
  slug: string;
  description: string;
  price: string;
  images: string[];
  styleCode: string;
  colorway: string;
  colorwayDots: [string, string, string];
  category: ProductCategory | '';
  variants: VariantDraft[];
}

function draftFromProduct(product?: PublicProduct): ProductDraft {
  if (!product) {
    return {
      name: '',
      slug: '',
      description: '',
      price: '',
      images: [],
      styleCode: '',
      colorway: '',
      colorwayDots: ['#111114', '#8a867b', '#e6e2d6'],
      category: '',
      variants: [{ size: '', stock: '' }],
    };
  }
  const [d0 = '#111114', d1 = '#8a867b', d2 = '#e6e2d6'] = product.colorwayDots;
  return {
    name: product.name,
    slug: product.slug,
    description: product.description,
    price: String(product.price),
    images: product.images.length > 0 ? product.images : product.image ? [product.image] : [],
    styleCode: product.styleCode,
    colorway: product.colorway,
    colorwayDots: [d0, d1, d2],
    category: product.category,
    variants: product.variants.map((v) => ({ size: String(v.size), stock: String(v.stock) })),
  };
}

function toNumber(value: string): number {
  return value.trim() === '' ? Number.NaN : Number(value);
}

const MICRO_LABEL = 'font-mono text-[11px] tracking-widest text-concrete uppercase';

export function ProductForm({
  product,
  onSubmit,
  onUploadImage,
}: {
  product?: PublicProduct;
  onSubmit: (values: CreateProductInput) => Promise<void>;
  onUploadImage: (file: File) => Promise<string>;
}): React.JSX.Element {
  const [draft, setDraft] = useState<ProductDraft>(() => draftFromProduct(product));
  const [fieldErrors, setFieldErrors] = useState<FieldErrorMap>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  function set<K extends keyof ProductDraft>(key: K, value: ProductDraft[K]): void {
    setDraft((prev) => ({ ...prev, [key]: value }));
  }

  function setDot(index: number, value: string): void {
    setDraft((prev) => {
      const next = [...prev.colorwayDots] as [string, string, string];
      next[index] = value;
      return { ...prev, colorwayDots: next };
    });
  }

  function updateVariant(index: number, key: keyof VariantDraft, value: string): void {
    setDraft((prev) => ({
      ...prev,
      variants: prev.variants.map((v, i) => (i === index ? { ...v, [key]: value } : v)),
    }));
  }

  function addVariant(): void {
    setDraft((prev) => ({ ...prev, variants: [...prev.variants, { size: '', stock: '' }] }));
  }

  function removeVariant(index: number): void {
    setDraft((prev) => ({ ...prev, variants: prev.variants.filter((_, i) => i !== index) }));
  }

  async function handleFiles(event: React.ChangeEvent<HTMLInputElement>): Promise<void> {
    const files = event.target.files;
    if (!files || files.length === 0) return;
    setUploading(true);
    setFormError(null);
    try {
      const urls = await Promise.all(Array.from(files).map((file) => onUploadImage(file)));
      setDraft((prev) => ({ ...prev, images: [...prev.images, ...urls] }));
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next.images;
        return next;
      });
    } catch (error) {
      setFormError(error instanceof ApiError ? error.message : 'Image upload failed.');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  }

  function removeImage(index: number): void {
    setDraft((prev) => ({ ...prev, images: prev.images.filter((_, i) => i !== index) }));
  }

  function setPrimaryImage(index: number): void {
    setDraft((prev) => {
      const picked = prev.images[index];
      if (index === 0 || picked === undefined) return prev;
      const rest = prev.images.filter((_, i) => i !== index);
      return { ...prev, images: [picked, ...rest] };
    });
  }

  async function handleSubmit(event: React.FormEvent): Promise<void> {
    event.preventDefault();
    setFormError(null);

    const candidate = {
      name: draft.name,
      ...(draft.slug.trim() ? { slug: draft.slug.trim() } : {}),
      description: draft.description,
      price: toNumber(draft.price),
      image: draft.images[0],
      images: draft.images,
      styleCode: draft.styleCode,
      colorway: draft.colorway,
      colorwayDots: draft.colorwayDots,
      category: draft.category === '' ? undefined : draft.category,
      variants: draft.variants.map((v) => ({ size: toNumber(v.size), stock: toNumber(v.stock) })),
    };

    const parsed = CreateProductSchema.safeParse(candidate);
    if (!parsed.success) {
      setFieldErrors(fieldErrorsFromZod(parsed.error));
      return;
    }
    setFieldErrors({});
    setSubmitting(true);
    try {
      await onSubmit(parsed.data);
    } catch (error) {
      if (error instanceof ApiError) {
        if (error.fields) setFieldErrors(error.fields);
        setFormError(error.fields ? null : error.message);
      } else {
        setFormError('Something went wrong. Please try again.');
      }
      setSubmitting(false);
    }
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="grid gap-6">
      {formError ? (
        <p
          role="alert"
          className="border border-destructive/40 bg-destructive/5 px-3 py-2 font-mono text-xs text-destructive"
        >
          {formError}
        </p>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <AuthField
            id="name"
            label="Name"
            value={draft.name}
            onChange={(e) => set('name', e.target.value)}
            error={fieldErrors.name}
          />
        </div>
        <AuthField
          id="slug"
          label="Slug (optional)"
          placeholder="auto from name"
          value={draft.slug}
          onChange={(e) => set('slug', e.target.value)}
          error={fieldErrors.slug}
        />
        <AuthField
          id="price"
          label="Price (USD)"
          type="number"
          min={0}
          step="1"
          value={draft.price}
          onChange={(e) => set('price', e.target.value)}
          error={fieldErrors.price}
        />

        <div className="grid gap-1.5">
          <Label htmlFor="category" className={MICRO_LABEL}>
            Category
          </Label>
          <Select
            value={draft.category || undefined}
            onValueChange={(value) => set('category', value as ProductCategory)}
          >
            <SelectTrigger
              id="category"
              aria-invalid={fieldErrors.category ? true : undefined}
              className="h-11 rounded-none border-ink/20 bg-card"
            >
              <SelectValue placeholder="Choose a category" />
            </SelectTrigger>
            <SelectContent className="rounded-none">
              {PRODUCT_CATEGORIES.map((category) => (
                <SelectItem key={category} value={category} className="font-mono text-xs uppercase">
                  {category}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {fieldErrors.category ? (
            <p className="font-mono text-xs text-destructive">{fieldErrors.category}</p>
          ) : null}
        </div>

        <AuthField
          id="styleCode"
          label="Style code"
          placeholder="KX-142-GRY"
          value={draft.styleCode}
          onChange={(e) => set('styleCode', e.target.value)}
          error={fieldErrors.styleCode}
        />
        <AuthField
          id="colorway"
          label="Colorway"
          placeholder="Concrete / Bone"
          value={draft.colorway}
          onChange={(e) => set('colorway', e.target.value)}
          error={fieldErrors.colorway}
        />
      </div>

      <div className="grid gap-1.5">
        <Label htmlFor="description" className={MICRO_LABEL}>
          Description
        </Label>
        <Textarea
          id="description"
          rows={4}
          value={draft.description}
          onChange={(e) => set('description', e.target.value)}
          aria-invalid={fieldErrors.description ? true : undefined}
          className="rounded-none border-ink/20 bg-card focus-visible:border-orange focus-visible:ring-orange/30"
        />
        {fieldErrors.description ? (
          <p className="font-mono text-xs text-destructive">{fieldErrors.description}</p>
        ) : null}
      </div>

      {/* Colorway dots — exactly three, light → dark, shown on the storefront swatch. */}
      <fieldset className="grid gap-2">
        <legend className={MICRO_LABEL}>Colorway dots (3)</legend>
        <div className="flex gap-3">
          {draft.colorwayDots.map((dot, index) => (
            <div key={index} className="flex items-center gap-2">
              <input
                type="color"
                aria-label={`Colorway dot ${index + 1}`}
                value={dot}
                onChange={(e) => setDot(index, e.target.value)}
                className="size-10 cursor-pointer rounded-none border border-ink/20 bg-card p-0.5"
              />
              <span className="font-mono text-[11px] text-concrete uppercase">{dot}</span>
            </div>
          ))}
        </div>
        {fieldErrors.colorwayDots ? (
          <p className="font-mono text-xs text-destructive">{fieldErrors.colorwayDots}</p>
        ) : null}
      </fieldset>

      {/* Images — uploaded to Cloudinary. The first is the primary shown on the card;
          star another to promote it, or remove any. */}
      <fieldset className="grid gap-2">
        <legend className={MICRO_LABEL}>Images</legend>
        {draft.images.length > 0 ? (
          <ul className="flex flex-wrap gap-3">
            {draft.images.map((url, index) => (
              <li
                key={url}
                className="group relative size-20 overflow-hidden border border-ink/20 bg-secondary/40"
              >
                <img src={url} alt="" className="size-full object-cover" />
                {index === 0 ? (
                  <span className="absolute inset-x-0 bottom-0 bg-ink/80 py-0.5 text-center font-mono text-[9px] tracking-widest text-paper uppercase">
                    Primary
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => setPrimaryImage(index)}
                    aria-label={`Make image ${index + 1} the primary`}
                    className="absolute bottom-0 left-0 bg-ink/70 p-1 text-paper opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100 hover:bg-orange"
                  >
                    <Star className="size-3" aria-hidden="true" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => removeImage(index)}
                  aria-label={`Remove image ${index + 1}`}
                  className="absolute top-0 right-0 bg-ink/70 p-1 text-paper opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100 hover:bg-destructive"
                >
                  <X className="size-3" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="font-mono text-[11px] text-concrete uppercase">No images yet</p>
        )}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          onChange={handleFiles}
          className="hidden"
        />
        <div>
          <Button
            type="button"
            variant="outline"
            disabled={uploading}
            onClick={() => fileInputRef.current?.click()}
            className="rounded-none font-mono text-xs tracking-widest uppercase"
          >
            {uploading ? (
              <Loader2 className="animate-spin" aria-hidden="true" />
            ) : (
              <Upload aria-hidden="true" />
            )}
            {uploading ? 'Uploading…' : 'Upload images'}
          </Button>
        </div>
        {fieldErrors.images ? (
          <p className="font-mono text-xs text-destructive">{fieldErrors.images}</p>
        ) : null}
      </fieldset>

      {/* Size variants — each with its own non-negative stock. */}
      <fieldset className="grid gap-2">
        <div className="flex items-center justify-between">
          <legend className={MICRO_LABEL}>Sizes & stock</legend>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={addVariant}
            className="rounded-none font-mono text-[11px] tracking-widest text-orange uppercase hover:text-orange"
          >
            <Plus aria-hidden="true" /> Add size
          </Button>
        </div>
        <div className="grid gap-2">
          {draft.variants.map((variant, index) => (
            <div key={index} className="flex items-start gap-2">
              <AuthField
                id={`variants.${index}.size`}
                label={index === 0 ? 'US size' : ''}
                type="number"
                min={0}
                step="0.5"
                value={variant.size}
                onChange={(e) => updateVariant(index, 'size', e.target.value)}
                error={fieldErrors[`variants.${index}.size`]}
                className="w-full"
              />
              <AuthField
                id={`variants.${index}.stock`}
                label={index === 0 ? 'Stock' : ''}
                type="number"
                min={0}
                step="1"
                value={variant.stock}
                onChange={(e) => updateVariant(index, 'stock', e.target.value)}
                error={fieldErrors[`variants.${index}.stock`]}
                className="w-full"
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label={`Remove size ${index + 1}`}
                disabled={draft.variants.length === 1}
                onClick={() => removeVariant(index)}
                className={cn(
                  'rounded-none text-concrete hover:text-destructive',
                  index === 0 && 'mt-6',
                )}
              >
                <Trash2 aria-hidden="true" />
              </Button>
            </div>
          ))}
        </div>
        {fieldErrors.variants ? (
          <p className="font-mono text-xs text-destructive">{fieldErrors.variants}</p>
        ) : null}
      </fieldset>

      <Button
        type="submit"
        size="lg"
        disabled={submitting || uploading}
        className="h-11 rounded-none bg-ink font-mono text-sm tracking-widest text-paper uppercase hover:bg-orange"
      >
        {submitting ? 'Saving…' : product ? 'Save changes' : 'Create product'}
      </Button>
    </form>
  );
}
