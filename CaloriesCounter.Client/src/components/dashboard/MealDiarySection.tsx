import { useState } from 'react';
import { Copy } from 'lucide-react';
import type { CopyMealsInput } from '../../hooks/useMeals';
import type { MealLogItem, MealTypeName } from '../../types/api';
import CopyMealsPanel from './CopyMealsPanel';
import MealGroupCard from './MealGroupCard';

const MEAL_ORDER: MealTypeName[] = ['Breakfast', 'Lunch', 'Dinner', 'Snack'];

interface MealDiarySectionProps {
  selectedDate: string;
  meals: MealLogItem[];
  deletingId: number | null;
  isCopying: boolean;
  onEditMeal: (item: MealLogItem) => void;
  onDeleteMeal: (id: number) => Promise<void>;
  onCopyMeals: (input: CopyMealsInput) => Promise<unknown>;
  onAddMeal: (mealType: MealTypeName) => void;
}

export default function MealDiarySection({
  selectedDate,
  meals,
  deletingId,
  isCopying,
  onEditMeal,
  onDeleteMeal,
  onCopyMeals,
  onAddMeal,
}: MealDiarySectionProps) {
  const [isCopyOpen, setIsCopyOpen] = useState(false);

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-gray-900">Meals</h2>
        <button
          type="button"
          onClick={() => setIsCopyOpen((prev) => !prev)}
          className="inline-flex items-center gap-1.5 rounded-full border border-gray-200 bg-white px-3.5 py-1.5 text-xs font-medium text-gray-700 transition hover:bg-gray-50 cursor-pointer"
        >
          <Copy className="h-3.5 w-3.5" />
          Copy day
        </button>
      </div>

      {isCopyOpen && (
        <CopyMealsPanel
          selectedDate={selectedDate}
          isCopying={isCopying}
          onCopy={onCopyMeals}
          onClose={() => setIsCopyOpen(false)}
        />
      )}

      <div className="space-y-3">
        {MEAL_ORDER.map((mealType) => (
          <MealGroupCard
            key={mealType}
            mealType={mealType}
            items={meals.filter((item) => item.mealType === mealType)}
            deletingId={deletingId}
            onEdit={onEditMeal}
            onDelete={(id) => {
              void onDeleteMeal(id);
            }}
            onAddClick={onAddMeal}
          />
        ))}
      </div>
    </section>
  );
}