import { Check, Droplets, Flame } from 'lucide-react';
import type { DailyGoals } from '../../types/api';

interface PlanResultProps {
  dailyGoals: DailyGoals;
  onContinue: () => void;
}

export default function PlanResult({ dailyGoals, onContinue }: PlanResultProps) {
  const macros = [
    { label: 'Protein', value: dailyGoals.protein, color: 'bg-rose-500' },
    { label: 'Carbs', value: dailyGoals.carbs, color: 'bg-amber-500' },
    { label: 'Fat', value: dailyGoals.fat, color: 'bg-sky-500' },
  ];

  return (
    <div className="min-h-screen bg-neutral-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-3xl border border-neutral-200/80 shadow-sm p-8">
        <div className="w-12 h-12 rounded-full bg-emerald-500 text-white flex items-center justify-center mx-auto mb-5">
          <Check className="w-6 h-6 stroke-[2.5]" />
        </div>

        <h1 className="text-3xl font-bold tracking-tight text-neutral-950 text-center">
          Your plan is ready!
        </h1>
        <p className="text-neutral-500 text-sm text-center mt-1.5 mb-7">
          Daily recommendations tailored to your body and goal
        </p>

        <div className="rounded-2xl bg-neutral-950 text-white p-6 mb-4 flex items-center justify-between">
          <div>
            <p className="text-xs uppercase tracking-wider text-neutral-400 font-semibold">
              Daily calorie goal
            </p>
            <p className="text-4xl font-bold tracking-tight mt-1">
              {dailyGoals.calories}{' '}
              <span className="text-base font-medium text-neutral-400">kcal</span>
            </p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center">
            <Flame className="w-6 h-6 text-white" />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2.5 mb-4">
          {macros.map((macro) => (
            <div
              key={macro.label}
              className="rounded-2xl border border-neutral-200 bg-neutral-50/70 p-4"
            >
              <div className="flex items-center gap-1.5 text-xs font-medium text-neutral-500">
                <span className={`w-2 h-2 rounded-full ${macro.color}`} />
                {macro.label}
              </div>
              <p className="text-xl font-bold text-neutral-950 mt-1.5">
                {macro.value}g
              </p>
            </div>
          ))}
        </div>

        <div className="rounded-2xl border border-neutral-200 bg-neutral-50/70 px-4 py-3.5 mb-7 flex items-center justify-between">
          <div className="flex items-center gap-2.5 text-sm font-medium text-neutral-700">
            <Droplets className="w-4 h-4 text-sky-500" />
            Daily water target
          </div>
          <span className="text-sm font-bold text-neutral-950">
            {dailyGoals.water} ml
          </span>
        </div>

        <button
          type="button"
          onClick={onContinue}
          className="w-full py-4 rounded-full bg-neutral-950 text-white font-semibold text-base hover:bg-neutral-800 active:scale-[0.99] transition cursor-pointer"
        >
          Continue to Dashboard
        </button>
      </div>
    </div>
  );
}