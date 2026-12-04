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
  dotColor: string;
}

function MacroBar({ label, consumed, goal, barColor, dotColor }: MacroBarProps) {
  const roundedConsumed = Math.round(consumed);
  const roundedGoal = Math.round(goal);
  const pct = goal > 0 ? Math.min((consumed / goal) * 100, 100) : 0;
  const overAmount = goal > 0 && roundedConsumed > roundedGoal ? roundedConsumed - roundedGoal : 0;

  return (
    <div className="bg-neutral-50/80 border border-neutral-200/70 rounded-2xl p-3 sm:p-4">
      <div className="flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:justify-between mb-1.5 sm:mb-1">
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-600 whitespace-nowrap">
          <span className={`w-2 h-2 rounded-full shrink-0 ${dotColor}`} />
          {label}
        </span>
        <span className="text-[11px] sm:text-xs font-medium text-neutral-400 whitespace-nowrap">
          / {roundedGoal}g
        </span>
      </div>
      <div className="flex items-baseline gap-1.5">
        <span className="text-xl font-bold tracking-tight text-neutral-900">
          {roundedConsumed}
          <span className="text-xs font-medium text-neutral-400 ml-0.5">g</span>
        </span>
        {overAmount > 0 && (
          <span className="text-[11px] font-medium text-neutral-500">
            +{overAmount}g
          </span>
        )}
      </div>
      <div className="mt-3 h-1.5 w-full bg-neutral-200/80 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-300 ${barColor}`}
          style={{ width: `${pct}%` }}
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
  const caloriesGoal = Math.round(goals.calories);
  const caloriesConsumed = Math.round(consumed.calories);
  const remaining = caloriesGoal - caloriesConsumed;

  const rawPercent =
    caloriesGoal > 0 ? Math.round((caloriesConsumed / caloriesGoal) * 100) : 0;
  const ringProgress =
    caloriesGoal > 0 ? Math.min(caloriesConsumed / caloriesGoal, 1) : 0;

  const isOver = remaining < 0;
  const isOnTarget =
    caloriesGoal > 0 &&
    caloriesConsumed > 0 &&
    Math.abs(caloriesConsumed - caloriesGoal) <= caloriesGoal * 0.1;
  const isHighOver = caloriesGoal > 0 && caloriesConsumed > caloriesGoal * 1.1;

  const ringColor = isOnTarget
    ? 'text-emerald-500'
    : isHighOver
      ? 'text-amber-500'
      : 'text-indigo-500';

  const statusTextColor = isHighOver
    ? 'text-amber-600'
    : isOnTarget
      ? 'text-emerald-600'
      : 'text-neutral-500';

  const statusText = isHighOver
    ? 'kcal over daily goal'
    : isOver
      ? 'kcal over · on target'
      : isOnTarget
        ? 'kcal left · on target'
        : 'kcal remaining';

  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - ringProgress);

  return (
    <section
      className={`bg-white rounded-3xl border border-neutral-200/80 shadow-sm p-6 sm:p-7 transition-opacity ${
        isFetching ? 'opacity-70' : 'opacity-100'
      }`}
    >
      <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
        <div className="text-center sm:text-left">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-500 mb-2">
            <Flame className="w-4 h-4 text-amber-500" />
            <span>Calories</span>
          </div>
          <div
            className={`text-5xl font-bold tracking-tight ${
              isHighOver ? 'text-amber-600' : 'text-neutral-900'
            }`}
          >
            {Math.abs(remaining)}
          </div>
          <div className={`text-sm font-medium mt-1 ${statusTextColor}`}>
            {statusText}
          </div>

          <div className="flex items-center justify-center sm:justify-start gap-6 mt-5 pt-4 border-t border-neutral-100 text-sm">
            <div>
              <div className="text-neutral-400 text-xs">Eaten</div>
              <div className="font-semibold text-neutral-900">
                {caloriesConsumed} kcal
              </div>
            </div>
            <div className="w-px h-7 bg-neutral-200" />
            <div>
              <div className="text-neutral-400 text-xs">Daily goal</div>
              <div className="font-semibold text-neutral-900">
                {caloriesGoal} kcal
              </div>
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
              strokeWidth="10"
              className="text-neutral-100"
            />
            <circle
              cx="70"
              cy="70"
              r={radius}
              fill="none"
              stroke="currentColor"
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              className={`transition-all duration-500 ${ringColor}`}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-2xl font-bold text-neutral-900">
              {rawPercent}%
            </span>
            <span className="text-[11px] font-medium text-neutral-400">
              {isOnTarget ? 'on target' : 'of goal'}
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3 mt-6">
        <MacroBar
          label="Protein"
          consumed={consumed.protein}
          goal={goals.protein}
          barColor="bg-rose-400"
          dotColor="bg-rose-400"
        />
        <MacroBar
          label="Carbs"
          consumed={consumed.carbs}
          goal={goals.carbs}
          barColor="bg-cyan-500"
          dotColor="bg-cyan-500"
        />
        <MacroBar
          label="Fat"
          consumed={consumed.fat}
          goal={goals.fat}
          barColor="bg-purple-500"
          dotColor="bg-purple-500"
        />
      </div>
    </section>
  );
}