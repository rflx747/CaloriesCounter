import { Droplets, Flame, Target, Utensils } from 'lucide-react';
import type { AnalyticsSummary } from '../../types/api';

interface AnalyticsSummaryCardsProps {
  data: AnalyticsSummary;
}

export default function AnalyticsSummaryCards({ data }: AnalyticsSummaryCardsProps) {
  const targetHitRate =
    data.daysLogged > 0
      ? Math.round((data.daysOnTarget / data.daysLogged) * 100)
      : 0;

  return (
    <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <div className="bg-white border border-neutral-200/80 rounded-2xl p-5 shadow-xs">
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-medium text-neutral-500 uppercase tracking-wider">
            Avg Calories
          </span>
          <Flame className="w-4 h-4 text-amber-500" />
        </div>
        <p className="text-2xl font-bold tracking-tight text-neutral-950">
          {Math.round(data.averageDailyCalories)}
          <span className="text-sm font-normal text-neutral-500 ml-1">kcal</span>
        </p>
        <p className="text-xs text-neutral-500 mt-1.5">
          Goal: {Math.round(data.caloriesGoal)} kcal
        </p>
      </div>

      <div className="bg-white border border-neutral-200/80 rounded-2xl p-5 shadow-xs">
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-medium text-neutral-500 uppercase tracking-wider">
            On Target
          </span>
          <Target className="w-4 h-4 text-emerald-500" />
        </div>
        <p className="text-2xl font-bold tracking-tight text-neutral-950">
          {data.daysOnTarget}
          <span className="text-sm font-normal text-neutral-500 ml-1">
            / {data.daysLogged} {data.daysLogged === 1 ? 'day' : 'days'}
          </span>
        </p>
        <p className="text-xs text-neutral-500 mt-1.5">
          {targetHitRate}% within ±10% of kcal goal
        </p>
      </div>

      <div className="bg-white border border-neutral-200/80 rounded-2xl p-5 shadow-xs">
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-medium text-neutral-500 uppercase tracking-wider">
            Avg Macros
          </span>
          <Utensils className="w-4 h-4 text-purple-500" />
        </div>
        <p className="text-lg sm:text-xl font-bold tracking-tight text-neutral-950 flex items-baseline gap-1.5 flex-wrap">
          <span>
            {Math.round(data.averageDailyProtein)}
            <span className="text-xs font-semibold text-rose-400 ml-0.5">P</span>
          </span>
          <span className="text-neutral-300">·</span>
          <span>
            {Math.round(data.averageDailyCarbs)}
            <span className="text-xs font-semibold text-cyan-500 ml-0.5">C</span>
          </span>
          <span className="text-neutral-300">·</span>
          <span>
            {Math.round(data.averageDailyFat)}
            <span className="text-xs font-semibold text-purple-500 ml-0.5">F</span>
          </span>
        </p>
        <p className="text-xs text-neutral-500 mt-1.5">
          Daily avg (g) · {data.daysLogged}d logged
        </p>
      </div>

      <div className="bg-white border border-neutral-200/80 rounded-2xl p-5 shadow-xs">
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-medium text-neutral-500 uppercase tracking-wider">
            Avg Water
          </span>
          <Droplets className="w-4 h-4 text-sky-500" />
        </div>
        <p className="text-2xl font-bold tracking-tight text-neutral-950">
          {Math.round(data.averageDailyWaterMl)}
          <span className="text-sm font-normal text-neutral-500 ml-1">ml</span>
        </p>
        <p className="text-xs text-neutral-500 mt-1.5">
          Goal: {data.waterGoalMl} ml
        </p>
      </div>
    </section>
  );
}