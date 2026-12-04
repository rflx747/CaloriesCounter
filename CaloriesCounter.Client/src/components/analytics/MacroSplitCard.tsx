import { Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import type { AnalyticsSummary } from '../../types/api';
import { MACRO_COLORS, MacroTooltip } from './ChartUtils';

interface MacroSplitCardProps {
  data: AnalyticsSummary;
}

export default function MacroSplitCard({ data }: MacroSplitCardProps) {
  const hasMacroData =
    data.proteinPercentage > 0 ||
    data.carbsPercentage > 0 ||
    data.fatPercentage > 0;

  const macroPieData = [
    { name: 'Protein', value: data.proteinPercentage, fill: MACRO_COLORS.protein },
    { name: 'Carbs', value: data.carbsPercentage, fill: MACRO_COLORS.carbs },
    { name: 'Fat', value: data.fatPercentage, fill: MACRO_COLORS.fat },
  ];

  const macroRows = [
    {
      label: 'Protein',
      pct: data.proteinPercentage,
      avg: data.averageDailyProtein,
      goal: data.proteinGoal,
      color: 'bg-rose-400',
    },
    {
      label: 'Carbs',
      pct: data.carbsPercentage,
      avg: data.averageDailyCarbs,
      goal: data.carbsGoal,
      color: 'bg-cyan-500',
    },
    {
      label: 'Fat',
      pct: data.fatPercentage,
      avg: data.averageDailyFat,
      goal: data.fatGoal,
      color: 'bg-purple-500',
    },
  ];

  return (
    <div className="bg-white border border-neutral-200/80 rounded-2xl p-6 shadow-xs flex flex-col">
      <h2 className="text-base font-semibold text-neutral-950">Macro Split</h2>
      <p className="text-xs text-neutral-500 mb-4">
        Avg across {data.daysLogged} logged {data.daysLogged === 1 ? 'day' : 'days'}
      </p>

      {hasMacroData ? (
        <>
          <div className="relative h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={macroPieData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={56}
                  outerRadius={78}
                  paddingAngle={3}
                  stroke="none"
                />
                <Tooltip content={<MacroTooltip />} />
              </PieChart>
            </ResponsiveContainer>

            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-xl font-bold tracking-tight text-neutral-950">
                {Math.round(data.averageDailyCalories)}
              </span>
              <span className="text-[11px] text-neutral-400">avg kcal</span>
            </div>
          </div>

          <div className="mt-auto pt-3 border-t border-neutral-100 space-y-2.5">
            <div className="flex items-center justify-between text-[11px] text-neutral-400">
              <span>Share of kcal</span>
              <span>Avg daily / goal</span>
            </div>

            {macroRows.map((macro) => (
              <div key={macro.label} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span className={`w-2.5 h-2.5 rounded-full ${macro.color}`} />
                  <span className="font-medium text-neutral-800">{macro.label}</span>
                  <span className="text-neutral-400">({macro.pct}%)</span>
                </div>
                <div className="text-neutral-600">
                  <span className="font-semibold text-neutral-950">
                    {Math.round(macro.avg)}
                  </span>
                  {macro.goal > 0 && (
                    <span className="text-neutral-400"> / {Math.round(macro.goal)} g</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </>
      ) : (
        <div className="flex-1 flex items-center justify-center text-xs text-neutral-400 text-center py-10">
          No meals logged yet
        </div>
      )}
    </div>
  );
}