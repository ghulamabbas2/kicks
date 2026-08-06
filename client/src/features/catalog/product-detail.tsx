import { useState } from 'react';
import { useNavigate } from 'react-router';
import { toast } from 'sonner';

import type { PublicProduct } from '@kicks/shared';

import { Button } from '@/components/ui/button';
import { useAuth } from '@/features/auth/use-auth';
import { useCart } from '@/features/cart/use-cart';
import { ApiError } from '@/lib/api';
import { formatPrice } from '@/lib/format';

import { ProductGallery } from './product-gallery';
import { SizePicker } from './size-picker';

type ProductDetailProps = {
  product: PublicProduct;
};

/** Trims a US size to its shortest label: 9 → "9", 9.5 → "9.5". */
function sizeLabel(size: number): string {
  return Number.isInteger(size) ? String(size) : size.toFixed(1);
}

export function ProductDetail({ product }: ProductDetailProps): React.JSX.Element {
  const { user } = useAuth();
  const { addItem } = useCart();
  const navigate = useNavigate();
  const [selectedSize, setSelectedSize] = useState<number | null>(null);
  const [adding, setAdding] = useState(false);

  const hasVariants = product.variants.length > 0;
  const allSoldOut = hasVariants && product.variants.every((v) => v.stock <= 0);
  const galleryImages = product.images.length > 0 ? product.images : [product.image];

  async function handleAddToCart(): Promise<void> {
    if (selectedSize === null) {
      return;
    }
    // Adding to cart is a customer action — send guests to log in first.
    if (!user) {
      navigate('/login');
      return;
    }
    setAdding(true);
    try {
      await addItem(product.id, selectedSize, 1);
      toast.success('Added to cart', {
        description: `${product.name} · US ${sizeLabel(selectedSize)}`,
      });
    } catch (error) {
      toast.error(
        error instanceof ApiError ? error.message : 'Could not add to cart. Please try again.',
      );
    } finally {
      setAdding(false);
    }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
      <ProductGallery
        images={galleryImages}
        swatch={product.swatch}
        name={product.name}
        styleCode={product.styleCode}
      />

      <div className="flex flex-col">
        <p className="font-mono text-xs tracking-widest text-concrete uppercase">
          {product.category} · {product.styleCode}
        </p>
        <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
          {product.name}
        </h1>

        <div className="mt-3 flex items-center gap-3">
          <span className="font-mono text-xl text-ink">{formatPrice(product.price)}</span>
          <span className="flex items-center gap-1.5 font-mono text-[11px] text-concrete">
            <span className="flex items-center gap-1" aria-hidden="true">
              {product.colorwayDots.map((dot, i) => (
                <span
                  key={i}
                  className="size-2.5 rounded-full ring-1 ring-black/10"
                  style={{ backgroundColor: dot }}
                />
              ))}
            </span>
            {product.colorway}
          </span>
        </div>

        <p className="mt-6 max-w-prose text-pretty text-sm leading-relaxed text-ink/80">
          {product.description}
        </p>

        <div className="mt-8">
          {hasVariants ? (
            <SizePicker
              variants={product.variants}
              selected={selectedSize}
              onSelect={setSelectedSize}
            />
          ) : (
            <p className="font-mono text-[11px] tracking-widest text-concrete uppercase">
              No sizes listed
            </p>
          )}
        </div>

        <div className="mt-8 border-t border-border pt-6">
          <Button
            size="lg"
            className="w-full font-mono text-xs tracking-widest uppercase sm:w-auto"
            disabled={!hasVariants || allSoldOut || selectedSize === null || adding}
            onClick={() => void handleAddToCart()}
          >
            {allSoldOut ? 'Sold out' : adding ? 'Adding…' : 'Add to cart'}
          </Button>
          {!allSoldOut && selectedSize === null && hasVariants && (
            <p className="mt-3 font-mono text-[11px] tracking-wide text-concrete">
              Select a size to continue.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
