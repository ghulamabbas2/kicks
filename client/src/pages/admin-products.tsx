// Admin products view: the data table plus an add/edit dialog. Mutations run through
// useAdminProducts, then the list refreshes and a toast confirms the outcome. Access is
// already gated by <RequireAdmin> on the route; the server re-checks every write.
import { useState } from 'react';
import { Plus } from 'lucide-react';
import { toast } from 'sonner';

import type { CreateProductInput, PublicProduct } from '@kicks/shared';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { ProductForm } from '@/features/admin/product-form';
import { ProductTable } from '@/features/admin/product-table';
import { useAdminProducts } from '@/features/admin/use-admin-products';

export function AdminProductsPage(): React.JSX.Element {
  const {
    products,
    loading,
    error,
    refresh,
    createProduct,
    updateProduct,
    deleteProduct,
    uploadImage,
  } = useAdminProducts();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<PublicProduct | null>(null);

  function openCreate(): void {
    setEditing(null);
    setDialogOpen(true);
  }

  function openEdit(product: PublicProduct): void {
    setEditing(product);
    setDialogOpen(true);
  }

  async function handleSubmit(values: CreateProductInput): Promise<void> {
    if (editing) {
      await updateProduct(editing.id, values);
    } else {
      await createProduct(values);
    }
    await refresh();
    toast.success(editing ? 'Product updated' : 'Product created');
    setDialogOpen(false);
  }

  async function handleDelete(product: PublicProduct): Promise<void> {
    try {
      await deleteProduct(product.id);
      await refresh();
      toast.success('Product deleted');
    } catch {
      toast.error('Could not delete product');
    }
  }

  return (
    <section>
      <header className="mb-6 flex items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-ink">Products</h1>
          <p className="mt-1 font-mono text-[11px] tracking-widest text-concrete uppercase">
            {products.length} {products.length === 1 ? 'product' : 'products'}
          </p>
        </div>
        <Button
          type="button"
          onClick={openCreate}
          className="rounded-none bg-ink font-mono text-xs tracking-widest text-paper uppercase hover:bg-orange"
        >
          <Plus aria-hidden="true" /> Add product
        </Button>
      </header>

      {loading ? (
        <p className="py-20 text-center font-mono text-sm text-concrete">Loading products…</p>
      ) : error ? (
        <p
          role="alert"
          className="border border-destructive/40 bg-destructive/5 px-3 py-6 text-center font-mono text-xs text-destructive"
        >
          {error}
        </p>
      ) : products.length === 0 ? (
        <div className="flex flex-col items-center gap-4 border border-dashed border-border py-20 text-center">
          <h2 className="font-display text-2xl font-extrabold tracking-tight text-ink">
            No products yet
          </h2>
          <p className="max-w-sm text-sm text-concrete">
            Add your first product to start building the catalog.
          </p>
          <Button
            type="button"
            variant="outline"
            onClick={openCreate}
            className="rounded-none font-mono text-xs tracking-widest uppercase"
          >
            <Plus aria-hidden="true" /> Add product
          </Button>
        </div>
      ) : (
        <ProductTable products={products} onEdit={openEdit} onDelete={handleDelete} />
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto rounded-none sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle className="font-display text-2xl font-extrabold tracking-tight">
              {editing ? 'Edit product' : 'New product'}
            </DialogTitle>
            <DialogDescription className="font-mono text-[11px] tracking-widest text-concrete uppercase">
              {editing ? editing.name : 'Add an item to the catalog'}
            </DialogDescription>
          </DialogHeader>
          <ProductForm
            key={editing?.id ?? 'new'}
            product={editing ?? undefined}
            onSubmit={handleSubmit}
            onUploadImage={uploadImage}
          />
        </DialogContent>
      </Dialog>
    </section>
  );
}
