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
    if (!Number.isFinite(parsedCalories) || parsedCalories < 0 || parsedCalories > 1000) {
      setError('Calories per 100g must be between 0 and 1000.');
      return;
    }
    if (
      !Number.isFinite(parsedProtein) ||
      parsedProtein < 0 ||
      !Number.isFinite(parsedCarbs) ||
      parsedCarbs < 0 ||
      !Number.isFinite(parsedFat) ||
      parsedFat < 0
    ) {
      setError('Macros must be valid non-negative numbers.');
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
    <form onSubmit={handleSubmit} className="space-y-3.5">
      <div>
        <label className="block text-xs font-semibold text-neutral-700">Product name</label>
        <input
          type="text"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Homemade chicken cutlet"
          className="mt-1 w-full rounded-2xl border border-neutral-200 px-3.5 py-2 text-sm text-neutral-950 outline-none focus:border-neutral-900"
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-semibold text-neutral-700">
            Calories (per 100g)
          </label>
          <input
            type="number"
            required
            min={0}
            max={1000}
            step="any"
            value={calories}
            onChange={(e) => setCalories(e.target.value)}
            placeholder="165"
            className="mt-1 w-full rounded-2xl border border-neutral-200 px-3.5 py-2 text-sm text-neutral-950 outline-none focus:border-neutral-900"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-neutral-700">Portion now (g)</label>
          <input
            type="number"
            required
            min={1}
            max={5000}
            step="any"
            value={grams}
            onChange={(e) => setGrams(e.target.value)}
            placeholder="100"
            className="mt-1 w-full rounded-2xl border border-neutral-200 px-3.5 py-2 text-sm text-neutral-950 outline-none focus:border-neutral-900"
          />
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2.5">
        <div>
          <label className="block text-xs font-semibold text-neutral-700">Protein (g)</label>
          <input
            type="number"
            min={0}
            step="any"
            value={protein}
            onChange={(e) => setProtein(e.target.value)}
            placeholder="0"
            className="mt-1 w-full rounded-2xl border border-neutral-200 px-3 py-2 text-sm text-neutral-950 outline-none focus:border-neutral-900"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-neutral-700">Carbs (g)</label>
          <input
            type="number"
            min={0}
            step="any"
            value={carbs}
            onChange={(e) => setCarbs(e.target.value)}
            placeholder="0"
            className="mt-1 w-full rounded-2xl border border-neutral-200 px-3 py-2 text-sm text-neutral-950 outline-none focus:border-neutral-900"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-neutral-700">Fat (g)</label>
          <input
            type="number"
            min={0}
            step="any"
            value={fat}
            onChange={(e) => setFat(e.target.value)}
            placeholder="0"
            className="mt-1 w-full rounded-2xl border border-neutral-200 px-3 py-2 text-sm text-neutral-950 outline-none focus:border-neutral-900"
          />
        </div>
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