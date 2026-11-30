import { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import { X } from 'lucide-react';
import type { CreateMealInput } from '../../hooks/useMeals';
import { useProducts } from '../../hooks/useProducts';
import type { MealTypeName, ProductItem, ProductSearchItem } from '../../types/api';
import { getTodayApiDate } from '../../utils/date';
import CustomProductForm from './CustomProductForm';
import EditProductForm from './EditProductForm';
import ProductPortionStep from './ProductPortionStep';
import ProductSearchList, { type SelectedProduct } from './ProductSearchList';

interface AddMealModalProps {
  initialMealType: MealTypeName;
  selectedDate: string;
  isSubmittingMeal: boolean;
  onCreateMeal: (input: CreateMealInput) => Promise<unknown>;
  onClose: () => void;
}

export default function AddMealModal({
  initialMealType,
  selectedDate,
  isSubmittingMeal,
  onCreateMeal,
  onClose,
}: AddMealModalProps) {
  const {
    products,
    isLoadingProducts,
    createProduct,
    isCreatingProduct,
    updateProduct,
    isUpdatingProduct,
    deleteProduct,
    deletingProductId,
    searchExternal,
    externalResults,
    isSearchingExternal,
    resetExternalSearch,
  } = useProducts();

  const [activeTab, setActiveTab] = useState<'search' | 'custom'>('search');
  const [query, setQuery] = useState('');
  const [selectedProduct, setSelectedProduct] = useState<SelectedProduct | null>(null);
  const [editingProduct, setEditingProduct] = useState<ProductItem | null>(null);
  const [searchError, setSearchError] = useState<string | null>(null);

  const isPastDate = selectedDate !== getTodayApiDate();
  const isBusy =
    isSubmittingMeal ||
    isCreatingProduct ||
    isUpdatingProduct ||
    deletingProductId !== null;

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !isBusy) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isBusy, onClose]);

  const handleSelectLocal = (product: ProductItem) => {
    setSearchError(null);
    setSelectedProduct({
      id: product.id,
      name: product.name,
      calories: product.calories,
      protein: product.protein,
      fat: product.fat,
      carbs: product.carbs,
      source: 'local',
    });
  };

  const handleSelectExternal = (product: ProductSearchItem) => {
    setSearchError(null);
    const localMatch = products.find(
      (item) =>
        item.name.trim().toLowerCase() === product.name.trim().toLowerCase() &&
        Math.round(item.calories) === Math.round(product.calories) &&
        Math.round(item.protein * 10) === Math.round(product.protein * 10) &&
        Math.round(item.fat * 10) === Math.round(product.fat * 10) &&
        Math.round(item.carbs * 10) === Math.round(product.carbs * 10),
    );
    setSelectedProduct({
      id: localMatch?.id,
      name: product.name,
      calories: product.calories,
      protein: product.protein,
      fat: product.fat,
      carbs: product.carbs,
      source: localMatch ? 'local' : 'usda',
    });
  };

  const handleDeleteLocal = async (product: ProductItem) => {
    setSearchError(null);
    try {
      await deleteProduct(product.id);
    } catch (err) {
      if (axios.isAxiosError<{ message?: string }>(err) && err.response?.data?.message) {
        setSearchError(err.response.data.message);
      } else {
        setSearchError('Could not delete custom product right now.');
      }
    }
  };

  const handleExternalSearch = useCallback(async () => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setSearchError('Enter at least 2 characters to search USDA.');
      return;
    }
    setSearchError(null);
    try {
      await searchExternal(trimmed);
    } catch (err) {
      if (axios.isAxiosError<{ message?: string }>(err) && err.response?.data?.message) {
        setSearchError(err.response.data.message);
      } else {
        setSearchError('Could not search external products right now.');
      }
    }
  }, [query, searchExternal]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-[2px]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !isBusy) {
          onClose();
        }
      }}
    >
      <div className="flex max-h-[88vh] w-full max-w-lg flex-col overflow-hidden rounded-3xl border border-neutral-200 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-neutral-100 px-6 py-4">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-neutral-950">
                {editingProduct ? 'Edit custom product' : 'Add food'}
              </h2>
              {!editingProduct && (
                <span className="rounded-full bg-neutral-100 px-2.5 py-0.5 text-xs font-semibold text-neutral-700">
                  {initialMealType}
                </span>
              )}
            </div>
            {!editingProduct && isPastDate && (
              <p className="mt-0.5 text-xs text-neutral-500">
                New entries are saved to Today&apos;s diary.
              </p>
            )}
          </div>
          <button
            type="button"
            disabled={isBusy}
            onClick={onClose}
            aria-label="Close modal"
            className="flex h-8 w-8 items-center justify-center rounded-full text-neutral-400 transition hover:bg-neutral-100 hover:text-neutral-900 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {!selectedProduct && !editingProduct && (
          <div className="border-b border-neutral-100 px-6 py-3">
            <div className="grid grid-cols-2 rounded-2xl bg-neutral-100 p-1">
              <button
                type="button"
                onClick={() => {
                  setActiveTab('search');
                  setSearchError(null);
                }}
                className={`rounded-xl py-1.5 text-xs font-semibold transition cursor-pointer ${
                  activeTab === 'search'
                    ? 'bg-white text-neutral-950 shadow-sm'
                    : 'text-neutral-500 hover:text-neutral-900'
                }`}
              >
                Search catalog
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveTab('custom');
                  setSearchError(null);
                }}
                className={`rounded-xl py-1.5 text-xs font-semibold transition cursor-pointer ${
                  activeTab === 'custom'
                    ? 'bg-white text-neutral-950 shadow-sm'
                    : 'text-neutral-500 hover:text-neutral-900'
                }`}
              >
                Create custom
              </button>
            </div>
          </div>
        )}

        <div className="flex-1 overflow-y-auto px-6 py-4">
          {editingProduct ? (
            <EditProductForm
              product={editingProduct}
              isBusy={isUpdatingProduct}
              onBack={() => setEditingProduct(null)}
              onUpdateProduct={updateProduct}
              onSuccess={() => setEditingProduct(null)}
            />
          ) : selectedProduct ? (
            <ProductPortionStep
              product={selectedProduct}
              mealType={initialMealType}
              isBusy={isBusy}
              onBack={() => setSelectedProduct(null)}
              onCreateProduct={createProduct}
              onCreateMeal={onCreateMeal}
              onSuccess={onClose}
            />
          ) : activeTab === 'search' ? (
            <ProductSearchList
              query={query}
              onQueryChange={(value) => {
                setQuery(value);
                setSearchError(null);
                if (externalResults !== null) {
                  resetExternalSearch();
                }
              }}
              products={products}
              isLoadingProducts={isLoadingProducts}
              externalResults={externalResults}
              isSearchingExternal={isSearchingExternal}
              deletingProductId={deletingProductId}
              error={searchError}
              onSearchExternal={handleExternalSearch}
              onSelectLocal={handleSelectLocal}
              onSelectExternal={handleSelectExternal}
              onEditLocal={(product) => {
                setSearchError(null);
                setEditingProduct(product);
              }}
              onDeleteLocal={handleDeleteLocal}
              onSwitchToCustom={() => setActiveTab('custom')}
            />
          ) : (
            <CustomProductForm
              initialName={query.trim()}
              mealType={initialMealType}
              isBusy={isBusy}
              onCreateProduct={createProduct}
              onCreateMeal={onCreateMeal}
              onSuccess={onClose}
            />
          )}
        </div>
      </div>
    </div>
  );
}