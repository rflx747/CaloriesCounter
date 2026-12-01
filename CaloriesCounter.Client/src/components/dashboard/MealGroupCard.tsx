import { useState } from 'react';
import {
  Apple,
  ChevronDown,
  ChevronUp,
  Coffee,
  Loader2,
  Moon,
  Pencil,
  Plus,
  Sun,
  Trash2,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { MealLogItem, MealTypeName } from '../../types/api';

const MEAL_ICONS: Record<MealTypeName, LucideIcon> = {
  Breakfast: Coffee,
  Lunch: Sun,
  Dinner: Moon,
  Snack: Apple,
};

const roundMacro = (value: number) => Math.round(value * 10) / 10;

interface MealGroupCardProps {
  mealType: MealTypeName;
  items: MealLogItem[];
  deletingId: number | null;
  onEdit: (item: MealLogItem) => void;
  onDelete: (id: number) => void;
  onAddClick: (mealType: MealTypeName) => void;
}

export default function MealGroupCard({
  mealType,
  items,
  deletingId,
  onEdit,
  onDelete,
  onAddClick,
}: MealGroupCardProps) {
  const [isExpanded, setIsExpanded] = useState(true);
  const Icon = MEAL_ICONS[mealType];

  const totals = items.reduce(
    (acc, item) => ({
      calories: acc.calories + item.calories,
      protein: acc.protein + item.protein,
      carbs: acc.carbs + item.carbs,
      fat: acc.fat + item.fat,
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0 },
  );

  return (
    <div className="rounded-3xl border border-gray-200 bg-white p-4 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gray-100 text-gray-700">
            <Icon className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-gray-900">{mealType}</h3>
            <p className="text-xs text-gray-500">
              {Math.round(totals.calories)} kcal
              {items.length > 0 && (
                <span>
                  {' '}
                  · P {roundMacro(totals.protein)}g · C {roundMacro(totals.carbs)}g · F{' '}
                  {roundMacro(totals.fat)}g
                </span>
              )}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          {items.length > 0 && (
            <button
              type="button"
              onClick={() => setIsExpanded((prev) => !prev)}
              aria-label={isExpanded ? `Collapse ${mealType}` : `Expand ${mealType}`}
              className="flex h-8 w-8 items-center justify-center rounded-full text-gray-400 transition hover:bg-gray-100 hover:text-gray-700 cursor-pointer"
            >
              {isExpanded ? (
                <ChevronUp className="h-4 w-4" />
              ) : (
                <ChevronDown className="h-4 w-4" />
              )}
            </button>
          )}

          <button
            type="button"
            onClick={() => onAddClick(mealType)}
            className="inline-flex items-center gap-1.5 rounded-full bg-black px-3.5 py-1.5 text-xs font-medium text-white transition hover:bg-gray-800 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            Add
          </button>
        </div>
      </div>

      {items.length > 0 && isExpanded && (
        <ul className="mt-4 divide-y divide-gray-100">
          {items.map((item) => {
            const isDeleting = deletingId === item.id;
            const hasTime = Boolean(item.time && item.time !== '00:00:00' && item.time !== '00:00');
            return (
              <li
                key={item.id}
                className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-gray-900">
                    {item.productName}
                  </p>
                 <p className="text-xs text-gray-500">
                    {item.grams} g{hasTime ? ` · ${item.time.slice(0, 5)}` : ''} · P {roundMacro(item.protein)} g · C{' '}
                    {roundMacro(item.carbs)} g · F {roundMacro(item.fat)} g
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <span className="mr-1 text-sm font-semibold text-gray-900">
                    {Math.round(item.calories)} kcal
                  </span>
                  <div className="flex items-center gap-0.5">
                    <button
                      type="button"
                      disabled={isDeleting}
                      onClick={() => onEdit(item)}
                      aria-label={`Edit ${item.productName}`}
                      className="rounded-full p-1.5 text-gray-400 transition hover:bg-gray-100 hover:text-gray-900 disabled:opacity-50 cursor-pointer"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={isDeleting}
                      onClick={() => onDelete(item.id)}
                      aria-label={`Delete ${item.productName}`}
                      className="rounded-full p-1.5 text-gray-400 transition hover:bg-red-50 hover:text-red-500 disabled:opacity-50 cursor-pointer"
                    >
                      {isDeleting ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Trash2 className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}