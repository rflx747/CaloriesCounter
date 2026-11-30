import { useEffect, useState } from 'react';
import axios from 'axios';
import { X } from 'lucide-react';
import type { CreateMealInput } from '../../hooks/useMeals';
import { useProducts } from '../../hooks/useProducts';
import type { MealTypeName, ProductItem, ProductSearchItem } from '../../types/api';
import { getTodayApiDate } from '../../utils/date';
import CustomProductForm from './CustomProductForm';
import ProductPortionStep from './ProductPortionStep';
import ProductSearchList, { type SelectedProduct } from './ProductSearchList';

const MEAL_TYPES: MealTypeName[] = ['Breakfast', 'Lunch', 'Dinner', 'Snack'];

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
    searchExternal,
    externalResults,
    isSearchingExternal,
    resetExternalSearch,
  } = useProducts();

  const [mealType, setMealType] = useState<MealTypeName>(initialMealType);
  const [activeTab, setActiveTab] = useState<'search' | 'custom'>('search');
  const [query, setQuery] = useState('');
  const [selectedProduct, setSelectedProduct] = useState<SelectedProduct | null>(null);
  const [searchError, setSearchError] = useState<string | null>(null);

  const isPastDate = selectedDate !== getTodayApiDate();
  const isBusy = isSubmittingMeal || isCreatingProduct;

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
      (item) => item.name.trim().toLowerCase() === product.name.trim().toLowerCase(),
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

  const handleExternalSearch = async () => {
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
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-[2px]"
      onClick={() => {
        if (!isBusy) onClose();
      }}
    >
      <div
        className="flex max-h-[88vh] w-full max-w-lg flex-col overflow-hidden rounded-3xl border border-neutral-200 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-neutral-100 px-6 py-4">
          <div>
            <h2 className="text-lg font-bold text-neutral-950">Add food</h2>
            {isPastDate && (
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

        <div className="border-b border-neutral-100 px-6 py-3">
          <div className="flex flex-wrap gap-1.5">
            {MEAL_TYPES.map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setMealType(type)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition cursor-pointer ${
                  mealType === type
                    ? 'bg-neutral-950 text-white'
                    : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200 hover:text-neutral-900'
                }`}
              >
                {type}
              </button>
            ))}
          </div>

          {!selectedProduct && (
            <div className="mt-3 grid grid-cols-2 rounded-2xl bg-neutral-100 p-1">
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
          )}
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-4">
          {selectedProduct ? (
            <ProductPortionStep
              product={selectedProduct}
              mealType={mealType}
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
                if (externalResults !== null) {
                  resetExternalSearch();
                }
              }}
              products={products}
              isLoadingProducts={isLoadingProducts}
              externalResults={externalResults}
              isSearchingExternal={isSearchingExternal}
              error={searchError}
              onSearchExternal={handleExternalSearch}
              onSelectLocal={handleSelectLocal}
              onSelectExternal={handleSelectExternal}
              onSwitchToCustom={() => setActiveTab('custom')}
            />
          ) : (
            <CustomProductForm
              initialName={query.trim()}
              mealType={mealType}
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