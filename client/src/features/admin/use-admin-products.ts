// Admin product data + mutations. Loads the catalog for the table and exposes create,
// update, delete, and image-upload calls against the admin product API. State is held
// locally (the app has no query cache); callers refresh the list after a mutation.
import { useCallback, useEffect, useState } from 'react';

import type {
  CreateProductInput,
  ProductListResult,
  PublicProduct,
  UpdateProductInput,
} from '@kicks/shared';

import { api } from '@/lib/api';

// The listing endpoint caps a page at 48; that comfortably covers the seeded catalog.
const ADMIN_LIST_LIMIT = 48;

interface UseAdminProducts {
  products: PublicProduct[];
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  createProduct: (input: CreateProductInput) => Promise<PublicProduct>;
  updateProduct: (id: string, input: UpdateProductInput) => Promise<PublicProduct>;
  deleteProduct: (id: string) => Promise<void>;
  uploadImage: (file: File) => Promise<string>;
}

export function useAdminProducts(): UseAdminProducts {
  const [products, setProducts] = useState<PublicProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async (): Promise<void> => {
    setLoading(true);
    setError(null);
    try {
      const result = await api.get<ProductListResult>(`/products?limit=${ADMIN_LIST_LIMIT}`);
      setProducts(result.products);
    } catch {
      setError('Could not load products. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const createProduct = useCallback(
    (input: CreateProductInput): Promise<PublicProduct> =>
      api.post<PublicProduct>('/products', input),
    [],
  );

  const updateProduct = useCallback(
    (id: string, input: UpdateProductInput): Promise<PublicProduct> =>
      api.patch<PublicProduct>(`/products/${id}`, input),
    [],
  );

  const deleteProduct = useCallback(async (id: string): Promise<void> => {
    await api.del<{ id: string }>(`/products/${id}`);
  }, []);

  const uploadImage = useCallback(async (file: File): Promise<string> => {
    const form = new FormData();
    form.append('file', file);
    const { url } = await api.upload<{ url: string }>('/products/uploads', form);
    return url;
  }, []);

  return {
    products,
    loading,
    error,
    refresh,
    createProduct,
    updateProduct,
    deleteProduct,
    uploadImage,
  };
}
