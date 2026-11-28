import { Flame } from 'lucide-react';
import type { MacroTotals } from '../../types/api';

interface NutritionSummaryCardProps {
  consumed: MacroTotals;
  goals: MacroTotals;
  isFetching?: boolean;
}

interface MacroBarProps {
  label: string;
  consumed: number;
  goal: number;
  barColor: string;
}

function MacroBar({ label, consumed, goal, barColor }: MacroBarProps) {
  const safeGoal = goal > 0 ? goal : 1;
  const percent = Math.min((consumed / safeGoal) * 100, 100);
  const isOver = consumed > goal && goal > 0;

  return (
    <div className="bg-neutral-50/80 border border-neutral-200/70 rounded-2xl p-4">
      <div className="flex items-baseline justify-between mb-2">
        <span className="text-xs font-semibold text-neutral-500">{label}</span>
        <span className="text-xs font-medium text-neutral-400">
          / {Math.round(goal)}g
        </span>
      </div>

      <p
        className={`text-xl font-bold tracking-tight ${
          isOver ? 'text-red-600' : 'text-neutral-950'
        }`}
      >
        {Math.round(consumed)}
        <span className="text-sm font-medium text-neutral-400 ml-0.5">g</span>
      </p>

      <div className="h-1.5 w-full bg-neutral-200/80 rounded-full overflow-hidden mt-3">
        <div
          className={`h-full rounded-full transition-all duration-300 ${
            isOver ? 'bg-red-500' : barColor
          }`}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}

export default function NutritionSummaryCard({
  consumed,
  goals,
  isFetching = false,
}: NutritionSummaryCardProps) {
  const calorieGoal = Math.round(goals.calories);
  const calorieConsumed = Math.round(consumed.calories);
  const remaining = calorieGoal - calorieConsumed;
  const isOver = remaining < 0;

  const progress =
    calorieGoal > 0 ? Math.min(calorieConsumed / calorieGoal, 1) : 0;

  const radius = 58;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - progress);

  return (
    <section
      className={`bg-white rounded-3xl border border-neutral-200/80 shadow-xs p-6 sm:p-7 transition-opacity ${
        isFetching ? 'opacity-70' : 'opacity-100'
      }`}
    >
      <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
        <div className="text-center sm:text-left">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-500 mb-2">
            <Flame className="w-4 h-4 text-neutral-900" />
            <span>Calories</span>
          </div>

          <div className="text-5xl font-bold tracking-tight text-neutral-950">
            {Math.abs(remaining)}
          </div>

          <p
            className={`text-sm font-medium mt-1 ${
              isOver ? 'text-red-600' : 'text-neutral-500'
            }`}
          >
            {isOver ? 'kcal over daily goal' : 'kcal remaining'}
          </p>

          <div className="flex items-center justify-center sm:justify-start gap-5 mt-5 pt-4 border-t border-neutral-100 text-sm">
            <div>
              <span className="text-neutral-400 block text-xs">Eaten</span>
              <span className="font-semibold text-neutral-950">
                {calorieConsumed} kcal
              </span>
            </div>
            <div className="w-px h-7 bg-neutral-200" />
            <div>
              <span className="text-neutral-400 block text-xs">Daily Goal</span>
              <span className="font-semibold text-neutral-950">
                {calorieGoal} kcal
              </span>
            </div>
          </div>
        </div>

        <div className="relative w-36 h-36 flex items-center justify-center shrink-0">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 140 140">
            <circle
              cx="70"
              cy="70"
              r={radius}
              fill="none"
              stroke="currentColor"
              strokeWidth="12"
              className="text-neutral-100"
            />
            <circle
              cx="70"
              cy="70"
              r={radius}
              fill="none"
              stroke="currentColor"
              strokeWidth="12"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              className={`transition-all duration-500 ${
                isOver ? 'text-red-500' : 'text-neutral-950'
              }`}
            />
          </svg>

          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-2xl font-bold text-neutral-950">
              {Math.round(progress * 100)}%
            </span>
            <span className="text-[11px] font-medium text-neutral-400">
              of goal
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3 mt-6">
        <MacroBar
          label="Protein"
          consumed={consumed.protein}
          goal={goals.protein}
          barColor="bg-neutral-950"
        />
        <MacroBar
          label="Carbs"
          consumed={consumed.carbs}
          goal={goals.carbs}
          barColor="bg-neutral-700"
        />
        <MacroBar
          label="Fat"
          consumed={consumed.fat}
          goal={goals.fat}
          barColor="bg-neutral-500"
        />
      </div>
    </section>
  );
}