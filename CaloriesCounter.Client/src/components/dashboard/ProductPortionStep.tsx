import { useState } from 'react';
import axios from 'axios';
import { ArrowLeft, Loader2 } from 'lucide-react';
import type { CreateMealInput } from '../../hooks/useMeals';
import type { CreateProductRequest, MealTypeName, ProductItem } from '../../types/api';
import type { SelectedProduct } from './ProductSearchList';

const GRAM_PRESETS = [50, 100, 150, 200, 250];
const roundMacro = (value: number) => Math.round(value * 10) / 10;

interface ProductPortionStepProps {
  product: SelectedProduct;
  mealType: MealTypeName;
  isBusy: boolean;
  onBack: () => void;
  onCreateProduct: (payload: CreateProductRequest) => Promise<ProductItem>;
  onCreateMeal: (input: CreateMealInput) => Promise<unknown>;
  onSuccess: () => void;
}

export default function ProductPortionStep({
  product,
  mealType,
  isBusy,
  onBack,
  onCreateProduct,
  onCreateMeal,
  onSuccess,
}: ProductPortionStepProps) {
  const [grams, setGrams] = useState('100');
  const [error, setError] = useState<string | null>(null);

  const multiplier = Math.max(0, Number(grams) || 0) / 100;

  const macroStats = [
    { label: 'Calories', value: String(Math.round(product.calories * multiplier)), bold: true },
    { label: 'Protein', value: `${roundMacro(product.protein * multiplier)}g`, bold: false },
    { label: 'Carbs', value: `${roundMacro(product.carbs * multiplier)}g`, bold: false },
    { label: 'Fat', value: `${roundMacro(product.fat * multiplier)}g`, bold: false },
  ];

  const handleConfirm = async () => {
    setError(null);
    const parsedGrams = Number(grams);

    if (!Number.isFinite(parsedGrams) || parsedGrams <= 0 || parsedGrams > 5000) {
      setError('Enter a valid portion between 1 and 5000 g.');
      return;
    }

    try {
      let productId = product.id;

      if (!productId) {
        const created = await onCreateProduct({
          name: product.name,
          calories: product.calories,
          protein: product.protein,
          fat: product.fat,
          carbs: product.carbs,
        });
        productId = created.id;
      }

      await onCreateMeal({ productId, grams: parsedGrams, mealType });
      onSuccess();
    } catch (err) {
      if (axios.isAxiosError<{ message?: string }>(err) && err.response?.data?.message) {
        setError(err.response.data.message);
      } else {
        setError('Could not log this meal. Please try again.');
      }
    }
  };

  return (
    <div className="space-y-4">
      <button
        type="button"
        disabled={isBusy}
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-500 transition hover:text-neutral-900 cursor-pointer"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to search
      </button>

      <div className="rounded-2xl border border-neutral-200 bg-neutral-50/70 p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-base font-semibold text-neutral-950">{product.name}</h3>
          {product.source === 'usda' && (
            <span className="shrink-0 rounded-full bg-neutral-900 px-2 py-0.5 text-[10px] font-semibold text-white">
              USDA
            </span>
          )}
        </div>
        <p className="mt-1 text-xs text-neutral-500">
          Per 100g · {Math.round(product.calories)} kcal · P {roundMacro(product.protein)}g · C{' '}
          {roundMacro(product.carbs)}g · F {roundMacro(product.fat)}g
        </p>
      </div>

      <div>
        <label className="block text-xs font-semibold text-neutral-700">Portion weight (g)</label>
        <input
          type="text"
          inputMode="decimal"
          value={grams}
          onChange={(e) => {
            const normalized = e.target.value.replace(',', '.');
            if (normalized === '') {
              setGrams('');
              return;
            }
            if (!/^(0|[1-9]\d*)(\.\d?)?$/.test(normalized)) return;
            if (Number(normalized) > 5000) return;
            setGrams(normalized);
          }}
          className="mt-1.5 w-full rounded-2xl border border-neutral-200 px-4 py-2.5 text-sm font-medium text-neutral-950 outline-none focus:border-neutral-900"
        />
        <div className="mt-2 flex flex-wrap gap-1.5">
          {GRAM_PRESETS.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => setGrams(String(preset))}
              className={`rounded-full px-3 py-1 text-xs font-medium transition cursor-pointer ${
                Number(grams) === preset
                  ? 'bg-neutral-900 text-white'
                  : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
              }`}
            >
              {preset}g
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-4 gap-2 rounded-2xl border border-neutral-200 p-3 text-center">
        {macroStats.map((stat) => (
          <div key={stat.label}>
            <p className="text-[11px] text-neutral-400">{stat.label}</p>
            <p
              className={`mt-0.5 text-sm ${
                stat.bold ? 'font-bold text-neutral-950' : 'font-semibold text-neutral-900'
              }`}
            >
              {stat.value}
            </p>
          </div>
        ))}
      </div>

      {error && <p className="text-xs text-red-500">{error}</p>}

      <button
        type="button"
        disabled={isBusy}
        onClick={handleConfirm}
        className="flex w-full items-center justify-center gap-2 rounded-full bg-neutral-950 py-3 text-sm font-semibold text-white transition hover:bg-neutral-800 disabled:opacity-50 cursor-pointer"
      >
        {isBusy && <Loader2 className="h-4 w-4 animate-spin" />}
        Add to {mealType}
      </button>
    </div>
  );
}