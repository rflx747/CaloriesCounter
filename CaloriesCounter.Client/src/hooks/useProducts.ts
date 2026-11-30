import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import api from '../api/axios';
import type {
  CreateProductRequest,
  ProductItem,
  ProductSearchItem,
} from '../types/api';

export interface UpdateProductInput {
  id: number;
  payload: CreateProductRequest;
}

export function useProducts() {
  const queryClient = useQueryClient();

  const productsQuery = useQuery<ProductItem[]>({
    queryKey: ['products'],
    queryFn: async () => {
      const { data } = await api.get<ProductItem[]>('/api/products');
      return data;
    },
    staleTime: 60_000,
  });

  const createProductMutation = useMutation({
    mutationFn: async (payload: CreateProductRequest) => {
      const { data } = await api.post<ProductItem>('/api/products', payload);
      return data;
    },
    onSuccess: (created) => {
      queryClient.setQueryData<ProductItem[]>(['products'], (prev) =>
        prev ? [created, ...prev] : [created],
      );
    },
  });

  const updateProductMutation = useMutation({
    mutationFn: async ({ id, payload }: UpdateProductInput) => {
      const { data } = await api.put<ProductItem>(`/api/products/${id}`, payload);
      return data;
    },
    onSuccess: (updated) => {
      queryClient.setQueryData<ProductItem[]>(['products'], (prev) =>
        prev ? prev.map((item) => (item.id === updated.id ? updated : item)) : [updated],
      );
      queryClient.invalidateQueries({ queryKey: ['meals'] });
    },
  });

  const deleteProductMutation = useMutation({
    mutationFn: async (id: number) => {
      await api.delete(`/api/products/${id}`);
    },
    onSuccess: (_, id) => {
      queryClient.setQueryData<ProductItem[]>(['products'], (prev) =>
        prev ? prev.filter((item) => item.id !== id) : [],
      );
    },
  });

  const searchExternalMutation = useMutation({
    mutationFn: async (query: string) => {
      try {
        const { data } = await api.get<ProductSearchItem[]>('/api/products/search', {
          params: { query, externalOnly: true },
        });
        return data;
      } catch (err) {
        if (axios.isAxiosError(err) && err.response?.status === 404) {
          return [];
        }
        throw err;
      }
    },
  });

  return {
    products: productsQuery.data ?? [],
    isLoadingProducts: productsQuery.isLoading,
    createProduct: createProductMutation.mutateAsync,
    isCreatingProduct: createProductMutation.isPending,
    updateProduct: updateProductMutation.mutateAsync,
    isUpdatingProduct: updateProductMutation.isPending,
    deleteProduct: deleteProductMutation.mutateAsync,
    deletingProductId: deleteProductMutation.isPending ? deleteProductMutation.variables : null,
    searchExternal: searchExternalMutation.mutateAsync,
    externalResults: searchExternalMutation.data ?? null,
    isSearchingExternal: searchExternalMutation.isPending,
    resetExternalSearch: searchExternalMutation.reset,
  };
}