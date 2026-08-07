// Admin product data table: one row per product with a thumbnail, category, price, and
// total stock across sizes, plus edit and delete actions. Delete is confirmed through an
// alert dialog so it can't fire by accident.
import { Pencil, Trash2 } from 'lucide-react';

import type { PublicProduct } from '@kicks/shared';

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { formatPrice } from '@/lib/format';

function totalStock(product: PublicProduct): number {
  return product.variants.reduce((sum, variant) => sum + variant.stock, 0);
}

export function ProductTable({
  products,
  onEdit,
  onDelete,
}: {
  products: PublicProduct[];
  onEdit: (product: PublicProduct) => void;
  onDelete: (product: PublicProduct) => void;
}): React.JSX.Element {
  return (
    <div className="overflow-x-auto border border-border">
      <Table>
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <TableHead className="font-mono text-[11px] tracking-widest text-concrete uppercase">
              Product
            </TableHead>
            <TableHead className="font-mono text-[11px] tracking-widest text-concrete uppercase">
              Category
            </TableHead>
            <TableHead className="text-right font-mono text-[11px] tracking-widest text-concrete uppercase">
              Price
            </TableHead>
            <TableHead className="text-right font-mono text-[11px] tracking-widest text-concrete uppercase">
              Stock
            </TableHead>
            <TableHead className="text-right font-mono text-[11px] tracking-widest text-concrete uppercase">
              Actions
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {products.map((product) => {
            const stock = totalStock(product);
            return (
              <TableRow key={product.id}>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <div className="grid size-11 shrink-0 place-items-center overflow-hidden border border-ink/15 bg-secondary/40">
                      <img src={product.image} alt="" className="size-full object-cover" />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-ink">{product.name}</p>
                      <p className="font-mono text-[11px] tracking-wide text-concrete uppercase">
                        {product.styleCode}
                      </p>
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <Badge
                    variant="outline"
                    className="rounded-none border-ink/20 font-mono text-[10px] tracking-widest uppercase"
                  >
                    {product.category}
                  </Badge>
                </TableCell>
                <TableCell className="text-right font-mono text-sm text-ink">
                  {formatPrice(product.price)}
                </TableCell>
                <TableCell className="text-right font-mono text-sm">
                  <span className={stock === 0 ? 'text-destructive' : 'text-ink'}>{stock}</span>
                </TableCell>
                <TableCell>
                  <div className="flex justify-end gap-1">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label={`Edit ${product.name}`}
                      onClick={() => onEdit(product)}
                      className="rounded-none text-concrete hover:text-ink"
                    >
                      <Pencil aria-hidden="true" />
                    </Button>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          aria-label={`Delete ${product.name}`}
                          className="rounded-none text-concrete hover:text-destructive"
                        >
                          <Trash2 aria-hidden="true" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent className="rounded-none">
                        <AlertDialogHeader>
                          <AlertDialogTitle className="font-display">
                            Delete {product.name}?
                          </AlertDialogTitle>
                          <AlertDialogDescription>
                            This removes the product from the catalog for good. This can’t be
                            undone.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel className="rounded-none font-mono text-xs tracking-widest uppercase">
                            Cancel
                          </AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() => onDelete(product)}
                            className="rounded-none bg-destructive font-mono text-xs tracking-widest uppercase hover:bg-destructive/90"
                          >
                            Delete
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
