import { useMemo } from 'react';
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
  onClick: () => void;
}

function ProductRow({ name, calories, protein, carbs, fat, onClick }: ProductRowProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-center justify-between gap-3 rounded-2xl border border-neutral-100 px-3.5 py-2.5 text-left transition hover:border-neutral-300 hover:bg-neutral-50 cursor-pointer"
    >
      <div className="min-w-0">
        <p className="truncate text-sm font-medium text-neutral-900">{name}</p>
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
  const filteredLocalProducts = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) {
      return products.slice(0, 30);
    }
    return products.filter((item) => item.name.toLowerCase().includes(trimmed));
  }, [products, query]);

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
          disabled={isSearchingExternal || query.trim().length < 2}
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

      {externalResults !== null && (
        <div>
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-neutral-400">
            USDA results ({externalResults.length})
          </p>
          {externalResults.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-neutral-200 p-3 text-center text-xs text-neutral-500">
              Nothing found in USDA for &ldquo;{query.trim()}&rdquo;.
            </p>
          ) : (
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
          )}
        </div>
      )}

      <div>
        <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-neutral-400">
          Your catalog ({filteredLocalProducts.length})
        </p>

        {isLoadingProducts ? (
          <div className="flex items-center justify-center py-8 text-neutral-400">
            <Loader2 className="h-5 w-5 animate-spin" />
          </div>
        ) : filteredLocalProducts.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-neutral-200 p-5 text-center">
            <p className="text-xs text-neutral-500">No matching products in your catalog.</p>
            <div className="mt-3 flex flex-wrap justify-center gap-2">
              {query.trim().length >= 2 && (
                <button
                  type="button"
                  onClick={onSearchExternal}
                  disabled={isSearchingExternal}
                  className="inline-flex items-center gap-1.5 rounded-full bg-neutral-950 px-3.5 py-1.5 text-xs font-medium text-white transition hover:bg-neutral-800 cursor-pointer"
                >
                  <Globe className="h-3.5 w-3.5" />
                  Search USDA
                </button>
              )}
              <button
                type="button"
                onClick={onSwitchToCustom}
                className="inline-flex items-center gap-1.5 rounded-full border border-neutral-300 bg-white px-3.5 py-1.5 text-xs font-medium text-neutral-800 transition hover:bg-neutral-100 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                Create custom
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-1.5">
            {filteredLocalProducts.map((item) => (
              <ProductRow
                key={item.id}
                name={item.name}
                calories={item.calories}
                protein={item.protein}
                carbs={item.carbs}
                fat={item.fat}
                onClick={() => onSelectLocal(item)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}