import { useState, type FormEvent } from 'react';
import axios from 'axios';
import { Loader2 } from 'lucide-react';
import type { CreateMealInput } from '../../hooks/useMeals';
import type { CreateProductRequest, MealTypeName, ProductItem } from '../../types/api';

interface CustomProductFormProps {
  initialName: string;
  mealType: MealTypeName;
  isBusy: boolean;
  onCreateProduct: (payload: CreateProductRequest) => Promise<ProductItem>;
  onCreateMeal: (input: CreateMealInput) => Promise<unknown>;
  onSuccess: () => void;
}

const DECIMAL_PATTERN = /^(0|[1-9]\d*)(\.\d?)?$/;

function updateNumericField(raw: string, max: number, setter: (value: string) => void) {
  const normalized = raw.replace(',', '.');
  if (normalized === '') {
    setter('');
    return;
  }
  if (!DECIMAL_PATTERN.test(normalized)) return;
  if (Number(normalized) > max) return;
  setter(normalized);
}

export default function CustomProductForm({
  initialName,
  mealType,
  isBusy,
  onCreateProduct,
  onCreateMeal,
  onSuccess,
}: CustomProductFormProps) {
  const [name, setName] = useState(initialName);
  const [calories, setCalories] = useState('');
  const [protein, setProtein] = useState('');
  const [carbs, setCarbs] = useState('');
  const [fat, setFat] = useState('');
  const [grams, setGrams] = useState('100');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);

    const trimmedName = name.trim();
    const parsedCalories = Number(calories);
    const parsedProtein = Number(protein || '0');
    const parsedCarbs = Number(carbs || '0');
    const parsedFat = Number(fat || '0');
    const parsedGrams = Number(grams);

    if (trimmedName.length < 2) {
      setError('Product name must be at least 2 characters.');
      return;
    }
    if (
      calories.trim() === '' ||
      !Number.isFinite(parsedCalories) ||
      parsedCalories < 0 ||
      parsedCalories > 1000
    ) {
      setError('Calories per 100g must be between 0 and 1000.');
      return;
    }
    if (
      !Number.isFinite(parsedProtein) ||
      parsedProtein < 0 ||
      parsedProtein > 100 ||
      !Number.isFinite(parsedCarbs) ||
      parsedCarbs < 0 ||
      parsedCarbs > 100 ||
      !Number.isFinite(parsedFat) ||
      parsedFat < 0 ||
      parsedFat > 100
    ) {
      setError('Protein, carbs, and fat per 100g must each be between 0 and 100g.');
      return;
    }
    if (parsedProtein + parsedCarbs + parsedFat > 105) {
      setError('Total macros per 100g cannot exceed 100g.');
      return;
    }
    if (!Number.isFinite(parsedGrams) || parsedGrams <= 0 || parsedGrams > 5000) {
      setError('Enter a valid portion between 1 and 5000 g.');
      return;
    }

    try {
      const created = await onCreateProduct({
        name: trimmedName,
        calories: parsedCalories,
        protein: parsedProtein,
        fat: parsedFat,
        carbs: parsedCarbs,
      });

      await onCreateMeal({
        productId: created.id,
        grams: parsedGrams,
        mealType,
      });

      onSuccess();
    } catch (err) {
      if (axios.isAxiosError<{ message?: string }>(err) && err.response?.data?.message) {
        setError(err.response.data.message);
      } else {
        setError('Could not create product. Check the values and try again.');
      }
    }
  };

  return (
    <form noValidate onSubmit={handleSubmit} className="space-y-3.5">
      <div>
        <label className="block text-xs font-semibold text-neutral-700">Product name</label>
        <input
          type="text"
          maxLength={100}
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Homemade chicken cutlet"
          className="mt-1 w-full rounded-2xl border border-neutral-200 px-3.5 py-2 text-sm text-neutral-950 outline-none focus:border-neutral-900"
        />
      </div>

      <div className="space-y-3 rounded-2xl border border-neutral-200/80 bg-neutral-50/70 p-3.5">
        <p className="text-[11px] font-semibold uppercase tracking-wide text-neutral-500">
          Nutrition per 100g
        </p>

        <div>
          <label className="block text-xs font-semibold text-neutral-700">Calories (kcal)</label>
          <input
            type="text"
            inputMode="decimal"
            value={calories}
            onChange={(e) => updateNumericField(e.target.value, 1000, setCalories)}
            placeholder="0"
            className="mt-1 w-full rounded-2xl border border-neutral-200 bg-white px-3.5 py-2 text-sm text-neutral-950 outline-none focus:border-neutral-900"
          />
        </div>

        <div className="grid grid-cols-3 gap-2.5">
          <div>
            <label className="block text-xs font-semibold text-neutral-700">Protein (g)</label>
            <input
              type="text"
              inputMode="decimal"
              value={protein}
              onChange={(e) => updateNumericField(e.target.value, 100, setProtein)}
              placeholder="0"
              className="mt-1 w-full rounded-2xl border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-950 outline-none focus:border-neutral-900"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-neutral-700">Carbs (g)</label>
            <input
              type="text"
              inputMode="decimal"
              value={carbs}
              onChange={(e) => updateNumericField(e.target.value, 100, setCarbs)}
              placeholder="0"
              className="mt-1 w-full rounded-2xl border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-950 outline-none focus:border-neutral-900"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-neutral-700">Fat (g)</label>
            <input
              type="text"
              inputMode="decimal"
              value={fat}
              onChange={(e) => updateNumericField(e.target.value, 100, setFat)}
              placeholder="0"
              className="mt-1 w-full rounded-2xl border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-950 outline-none focus:border-neutral-900"
            />
          </div>
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-neutral-700">Portion now (g)</label>
        <input
          type="text"
          inputMode="decimal"
          value={grams}
          onChange={(e) => updateNumericField(e.target.value, 5000, setGrams)}
          placeholder="100"
          className="mt-1 w-full rounded-2xl border border-neutral-200 px-3.5 py-2 text-sm text-neutral-950 outline-none focus:border-neutral-900"
        />
      </div>

      {error && <p className="text-xs text-red-500">{error}</p>}

      <button
        type="submit"
        disabled={isBusy}
        className="flex w-full items-center justify-center gap-2 rounded-full bg-neutral-950 py-3 text-sm font-semibold text-white transition hover:bg-neutral-800 disabled:opacity-50 cursor-pointer"
      >
        {isBusy && <Loader2 className="h-4 w-4 animate-spin" />}
        Save &amp; add to {mealType}
      </button>
    </form>
  );
}