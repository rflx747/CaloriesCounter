import { useEffect, useMemo, useRef } from 'react';
import { Globe, Loader2, Plus, Search } from 'lucide-react';
import type { ProductItem, ProductSearchItem } from '../../types/api';

export interface SelectedProduct {
  id?: number;
  name: string;
  calories: number;
  protein: number;
  fat: number;
  carbs: number;
  source: 'local' | 'usda';
}

interface ProductSearchListProps {
  query: string;
  onQueryChange: (value: string) => void;
  products: ProductItem[];
  isLoadingProducts: boolean;
  externalResults: ProductSearchItem[] | null;
  isSearchingExternal: boolean;
  error: string | null;
  onSearchExternal: () => void;
  onSelectLocal: (product: ProductItem) => void;
  onSelectExternal: (product: ProductSearchItem) => void;
  onSwitchToCustom: () => void;
}

const roundMacro = (value: number) => Math.round(value * 10) / 10;

interface ProductRowProps {
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  isCustom?: boolean;
  onClick: () => void;
}

function ProductRow({
  name,
  calories,
  protein,
  carbs,
  fat,
  isCustom = false,
  onClick,
}: ProductRowProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-center justify-between gap-3 rounded-2xl border border-neutral-100 px-3.5 py-2.5 text-left transition hover:border-neutral-300 hover:bg-neutral-50 cursor-pointer"
    >
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          <p className="truncate text-sm font-medium text-neutral-900">{name}</p>
          {isCustom && (
            <span className="shrink-0 rounded-full bg-neutral-100 px-2 py-0.5 text-[10px] font-semibold text-neutral-600">
              Custom
            </span>
          )}
        </div>
        <p className="text-xs text-neutral-400">
          P {roundMacro(protein)}g · C {roundMacro(carbs)}g · F {roundMacro(fat)}g
        </p>
      </div>
      <div className="shrink-0 text-right">
        <p className="text-sm font-semibold text-neutral-950">{Math.round(calories)} kcal</p>
        <p className="text-[10px] text-neutral-400">per 100g</p>
      </div>
    </button>
  );
}

export default function ProductSearchList({
  query,
  onQueryChange,
  products,
  isLoadingProducts,
  externalResults,
  isSearchingExternal,
  error,
  onSearchExternal,
  onSelectLocal,
  onSelectExternal,
  onSwitchToCustom,
}: ProductSearchListProps) {
  const lastAutoQueryRef = useRef('');
  const trimmedQuery = query.trim();

  const filteredLocalProducts = useMemo(() => {
    const normalized = trimmedQuery.toLowerCase();
    const list = normalized
      ? products.filter((item) => item.name.toLowerCase().includes(normalized))
      : products;

    return [...list].sort((a, b) => {
      const aCustom = a.userId !== null ? 1 : 0;
      const bCustom = b.userId !== null ? 1 : 0;
      if (aCustom !== bCustom) return bCustom - aCustom;
      return aCustom ? b.id - a.id : a.id - b.id;
    });
  }, [products, trimmedQuery]);

  useEffect(() => {
    if (trimmedQuery.length < 2 || filteredLocalProducts.length > 0) {
      lastAutoQueryRef.current = '';
      return;
    }
    if (
      isLoadingProducts ||
      isSearchingExternal ||
      externalResults !== null ||
      lastAutoQueryRef.current === trimmedQuery
    ) {
      return;
    }

    const timer = window.setTimeout(() => {
      lastAutoQueryRef.current = trimmedQuery;
      onSearchExternal();
    }, 450);

    return () => window.clearTimeout(timer);
  }, [
    trimmedQuery,
    filteredLocalProducts.length,
    isLoadingProducts,
    isSearchingExternal,
    externalResults,
    onSearchExternal,
  ]);

  const hasLocal = filteredLocalProducts.length > 0;
  const hasExternal = externalResults !== null && externalResults.length > 0;
  const isWaitingAutoUsda =
    !isLoadingProducts &&
    !hasLocal &&
    !error &&
    trimmedQuery.length >= 2 &&
    externalResults === null;

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                onSearchExternal();
              }
            }}
            placeholder="Search chicken, banana, oats..."
            className="w-full rounded-full border border-neutral-200 py-2.5 pl-10 pr-4 text-sm text-neutral-950 outline-none placeholder:text-neutral-400 focus:border-neutral-900"
          />
        </div>

        <button
          type="button"
          disabled={isSearchingExternal || trimmedQuery.length < 2}
          onClick={onSearchExternal}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-4 py-2 text-xs font-semibold text-neutral-800 transition hover:bg-neutral-100 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
        >
          {isSearchingExternal ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Globe className="h-3.5 w-3.5" />
          )}
          USDA
        </button>
      </div>

      {error && <p className="text-xs text-red-500">{error}</p>}

      {(isSearchingExternal || isWaitingAutoUsda) && !hasLocal && (
        <div className="flex items-center justify-center gap-2 rounded-2xl border border-dashed border-neutral-200 py-6 text-xs text-neutral-500">
          <Loader2 className="h-4 w-4 animate-spin text-neutral-400" />
          Searching USDA...
        </div>
      )}

      {hasExternal && (
        <div>
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-neutral-400">
            USDA results ({externalResults.length})
          </p>
          <div className="space-y-1.5">
            {externalResults.map((item, index) => (
              <ProductRow
                key={`${item.name}-${index}`}
                name={item.name}
                calories={item.calories}
                protein={item.protein}
                carbs={item.carbs}
                fat={item.fat}
                onClick={() => onSelectExternal(item)}
              />
            ))}
          </div>
        </div>
      )}

      {isLoadingProducts ? (
        <div className="flex items-center justify-center py-8 text-neutral-400">
          <Loader2 className="h-5 w-5 animate-spin" />
        </div>
      ) : hasLocal ? (
        <div>
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-neutral-400">
            Catalog ({filteredLocalProducts.length})
          </p>
          <div className="space-y-1.5">
            {filteredLocalProducts.map((item) => (
              <ProductRow
                key={item.id}
                name={item.name}
                calories={item.calories}
                protein={item.protein}
                carbs={item.carbs}
                fat={item.fat}
                isCustom={item.userId !== null}
                onClick={() => onSelectLocal(item)}
              />
            ))}
          </div>
        </div>
      ) : !isSearchingExternal && !isWaitingAutoUsda && !hasExternal ? (
        <div className="rounded-2xl border border-dashed border-neutral-200 p-5 text-center">
          <p className="text-xs text-neutral-500">
            {trimmedQuery
              ? `Nothing found in catalog or USDA for "${trimmedQuery}".`
              : 'No products in catalog yet.'}
          </p>
          <button
            type="button"
            onClick={onSwitchToCustom}
            className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-neutral-300 bg-white px-3.5 py-1.5 text-xs font-medium text-neutral-800 transition hover:bg-neutral-100 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            Create custom
          </button>
        </div>
      ) : null}
    </div>
  );
}