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
import { DailyTooltip, type ChartDay } from './ChartUtils';

interface WaterChartCardProps {
  data: AnalyticsSummary;
  chartData: ChartDay[];
  xAxisInterval: number;
}

export default function WaterChartCard({ data, chartData, xAxisInterval }: WaterChartCardProps) {
  const waterDaysLogged = data.dailyBreakdown.filter((d) => d.waterMl > 0).length;
  const maxWater = Math.max(...chartData.map((d) => d.waterMl), data.waterGoalMl);
  const waterMax = Math.max(1000, Math.ceil((maxWater * 1.12) / 500) * 500);

  return (
    <section className="bg-white border border-neutral-200/80 rounded-2xl p-6 shadow-xs">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-5">
        <div>
          <h2 className="text-base font-semibold text-neutral-950">Daily Water Intake</h2>
          <p className="text-xs text-neutral-500">
            {waterDaysLogged} of {data.daysCalculated} {data.daysCalculated === 1 ? 'day' : 'days'} logged ·{' '}
            {(data.totalWaterMl / 1000).toFixed(1)} L total
          </p>
        </div>
        <span className="text-xs text-neutral-500">Goal: {Math.round(data.waterGoalMl)} ml</span>
      </div>

      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} margin={{ top: 10, right: 10, left: -12, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f4f4f5" />
            <XAxis
              dataKey="shortDate"
              tick={{ fontSize: 11, fill: '#737373' }}
              tickLine={false}
              axisLine={false}
              interval={xAxisInterval}
            />
            <YAxis
              domain={[0, waterMax]}
              tick={{ fontSize: 11, fill: '#737373' }}
              tickLine={false}
              axisLine={false}
            />
            <Tooltip
              cursor={{ fill: 'rgba(14, 165, 233, 0.06)', radius: 8 }}
              content={
                <DailyTooltip
                  unit="ml"
                  goal={data.waterGoalMl}
                  labelName="Water"
                />
              }
            />
            {data.waterGoalMl > 0 && (
              <ReferenceLine
                y={data.waterGoalMl}
                stroke="#7dd3fc"
                strokeDasharray="4 4"
                strokeWidth={1.5}
              />
            )}
            <Bar
              dataKey="waterMl"
              fill="#0ea5e9"
              radius={[8, 8, 0, 0]}
              maxBarSize={32}
              background={{ fill: '#f5f5f5', radius: 8 }}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}