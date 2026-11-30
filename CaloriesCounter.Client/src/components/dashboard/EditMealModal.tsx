import { useEffect, useState, type FormEvent } from 'react';
import axios from 'axios';
import { Loader2, X } from 'lucide-react';
import type { UpdateMealInput } from '../../hooks/useMeals';
import type { MealLogItem, MealTypeName } from '../../types/api';

const MEAL_TYPES: MealTypeName[] = ['Breakfast', 'Lunch', 'Dinner', 'Snack'];
const GRAM_PRESETS = [50, 100, 150, 200, 250];
const DECIMAL_PATTERN = /^(0|[1-9]\d*)(\.\d?)?$/;
const roundMacro = (value: number) => Math.round(value * 10) / 10;

interface EditMealModalProps {
  meal: MealLogItem;
  isBusy: boolean;
  onUpdateMeal: (input: UpdateMealInput) => Promise<unknown>;
  onClose: () => void;
}

export default function EditMealModal({
  meal,
  isBusy,
  onUpdateMeal,
  onClose,
}: EditMealModalProps) {
  const [grams, setGrams] = useState(String(meal.grams));
  const [mealType, setMealType] = useState<MealTypeName>(meal.mealType);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !isBusy) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isBusy, onClose]);

  const parsedGrams = Number(grams);
  const ratio =
    Number.isFinite(parsedGrams) && parsedGrams > 0 && meal.grams > 0
      ? parsedGrams / meal.grams
      : 0;

  const previewCalories = Math.round(meal.calories * ratio);
  const previewProtein = roundMacro(meal.protein * ratio);
  const previewCarbs = roundMacro(meal.carbs * ratio);
  const previewFat = roundMacro(meal.fat * ratio);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);

    if (!Number.isFinite(parsedGrams) || parsedGrams <= 0 || parsedGrams > 5000) {
      setError('Enter a valid portion between 1 and 5000 g.');
      return;
    }

    try {
      await onUpdateMeal({
        id: meal.id,
        productId: meal.productId,
        grams: parsedGrams,
        mealType,
      });
      onClose();
    } catch (err) {
      if (axios.isAxiosError<{ message?: string }>(err) && err.response?.data?.message) {
        setError(err.response.data.message);
      } else {
        setError('Could not update meal entry. Please try again.');
      }
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-[2px]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !isBusy) {
          onClose();
        }
      }}
    >
      <div className="w-full max-w-md overflow-hidden rounded-3xl border border-neutral-200 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-neutral-100 px-6 py-4">
          <div className="min-w-0 pr-3">
            <h2 className="text-lg font-bold text-neutral-950">Edit entry</h2>
            <p className="truncate text-xs text-neutral-500">{meal.productName}</p>
          </div>
          <button
            type="button"
            disabled={isBusy}
            onClick={onClose}
            aria-label="Close modal"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-neutral-400 transition hover:bg-neutral-100 hover:text-neutral-900 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form noValidate onSubmit={handleSubmit} className="space-y-4 px-6 py-5">
          <div>
            <label className="block text-xs font-semibold text-neutral-700">Meal group</label>
            <div className="mt-1.5 grid grid-cols-4 gap-1.5">
              {MEAL_TYPES.map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setMealType(type)}
                  className={`rounded-full py-1.5 text-xs font-semibold transition cursor-pointer ${
                    mealType === type
                      ? 'bg-neutral-950 text-white'
                      : 'border border-neutral-200 bg-white text-neutral-600 hover:bg-neutral-100'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-neutral-700">
              Portion weight (g)
            </label>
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
                if (!DECIMAL_PATTERN.test(normalized)) return;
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
                    grams === String(preset)
                      ? 'bg-neutral-950 text-white'
                      : 'border border-neutral-200 text-neutral-600 hover:bg-neutral-100'
                  }`}
                >
                  {preset}g
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-4 gap-2 rounded-2xl border border-neutral-100 bg-neutral-50 p-3 text-center">
            <div>
              <p className="text-[11px] text-neutral-400">Calories</p>
              <p className="text-sm font-bold text-neutral-950">{previewCalories}</p>
            </div>
            <div>
              <p className="text-[11px] text-neutral-400">Protein</p>
              <p className="text-sm font-bold text-neutral-950">{previewProtein}g</p>
            </div>
            <div>
              <p className="text-[11px] text-neutral-400">Carbs</p>
              <p className="text-sm font-bold text-neutral-950">{previewCarbs}g</p>
            </div>
            <div>
              <p className="text-[11px] text-neutral-400">Fat</p>
              <p className="text-sm font-bold text-neutral-950">{previewFat}g</p>
            </div>
          </div>

          {error && <p className="text-xs text-red-500">{error}</p>}

          <div className="flex gap-2">
            <button
              type="button"
              disabled={isBusy}
              onClick={onClose}
              className="flex-1 rounded-full border border-neutral-200 py-2.5 text-sm font-semibold text-neutral-700 transition hover:bg-neutral-100 disabled:opacity-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isBusy}
              className="flex flex-1 items-center justify-center gap-2 rounded-full bg-neutral-950 py-2.5 text-sm font-semibold text-white transition hover:bg-neutral-800 disabled:opacity-50 cursor-pointer"
            >
              {isBusy && <Loader2 className="h-4 w-4 animate-spin" />}
              Save changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}