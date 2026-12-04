import {
  Bar,
  BarChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { AnalyticsSummary } from '../../types/api';
import { DailyTooltip, getCalorieBarColor, type ChartDay } from './ChartUtils';

interface CaloriesChartCardProps {
  data: AnalyticsSummary;
  chartData: ChartDay[];
  xAxisInterval: number;
}

export default function CaloriesChartCard({ data, chartData, xAxisInterval }: CaloriesChartCardProps) {
  const calorieData = chartData.map((d) => ({
    ...d,
    fill: getCalorieBarColor(d.calories, data.caloriesGoal),
  }));
  const maxCalorie = Math.max(...chartData.map((d) => d.calories), data.caloriesGoal);
  const caloriesMax = Math.max(500, Math.ceil((maxCalorie * 1.12) / 500) * 500);

  return (
    <div className="lg:col-span-2 bg-white border border-neutral-200/80 rounded-2xl p-6 shadow-xs">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
        <div>
          <h2 className="text-base font-semibold text-neutral-950">Daily Calories</h2>
          <p className="text-xs text-neutral-500">
            {data.daysLogged} of {data.daysCalculated} days · Goal {Math.round(data.caloriesGoal)} kcal
          </p>
        </div>

        <div className="flex items-center gap-3 text-xs text-neutral-500">
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
            On target
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-indigo-500" />
            Below
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
            Over
          </span>
        </div>
      </div>

      <div className="h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={calorieData} margin={{ top: 10, right: 10, left: -12, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f4f4f5" />
            <XAxis
              dataKey="shortDate"
              tick={{ fontSize: 11, fill: '#737373' }}
              tickLine={false}
              axisLine={false}
              interval={xAxisInterval}
            />
            <YAxis
              domain={[0, caloriesMax]}
              tick={{ fontSize: 11, fill: '#737373' }}
              tickLine={false}
              axisLine={false}
            />
            <Tooltip
              cursor={{ fill: 'rgba(15, 23, 42, 0.04)', radius: 8 }}
              content={
                <DailyTooltip
                  unit="kcal"
                  goal={data.caloriesGoal}
                  labelName="Calories"
                />
              }
            />
            {data.caloriesGoal > 0 && (
              <ReferenceLine
                y={data.caloriesGoal}
                stroke="#a3a3a3"
                strokeDasharray="4 4"
                strokeWidth={1.5}
              />
            )}
            <Bar
              dataKey="calories"
              radius={[8, 8, 0, 0]}
              maxBarSize={32}
              background={{ fill: '#f5f5f5', radius: 8 }}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}