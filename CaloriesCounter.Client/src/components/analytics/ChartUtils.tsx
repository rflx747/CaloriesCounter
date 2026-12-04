import type { DailyAnalytics } from '../../types/api';

export interface ChartDay extends DailyAnalytics {
  shortDate: string;
  fullDate: string;
}

export interface DailyTooltipProps {
  active?: boolean;
  payload?: Array<{ value?: number; payload?: ChartDay }>;
  unit: string;
  goal?: number;
  labelName: string;
}

export interface MacroTooltipProps {
  active?: boolean;
  payload?: Array<{ name?: string; value?: number }>;
}

export const MACRO_COLORS = {
  protein: '#fb7185',
  carbs: '#06b6d4',
  fat: '#a855f7',
};

export function formatDateLabels(dateStr: string) {
  const [year, month, day] = dateStr.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return {
    shortDate: date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    }),
    fullDate: date.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    }),
  };
}

export function getCalorieBarColor(calories: number, goal: number): string {
  if (goal <= 0) return '#10b981';
  if (calories === 0) return '#e5e7eb';
  const diffRatio = (calories - goal) / goal;
  if (diffRatio < -0.1) return '#6366f1';
  if (diffRatio > 0.1) return '#f59e0b';
  return '#10b981';
}

export function DailyTooltip({ active, payload, unit, goal, labelName }: DailyTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  const item = payload[0];
  const value = Math.round(item.value ?? 0);
  const day = item.payload as ChartDay;
  const diff = goal && goal > 0 ? Math.round(value - goal) : null;

  return (
    <div className="bg-white border border-neutral-200 rounded-xl px-3.5 py-2.5 shadow-lg text-xs">
      <p className="font-semibold text-neutral-900 mb-1">{day.fullDate}</p>
      {value > 0 ? (
        <>
          <p className="text-neutral-700">
            {labelName}: <span className="font-semibold text-neutral-950">{value}</span> {unit}
          </p>
          {diff !== null && (
            <p className="text-neutral-500 mt-0.5">
              {diff >= 0 ? `+${diff}` : diff} {unit} vs goal ({Math.round(goal!)} {unit})
            </p>
          )}
        </>
      ) : (
        <p className="text-neutral-400">No logs</p>
      )}
    </div>
  );
}

export function MacroTooltip({ active, payload }: MacroTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  const item = payload[0];

  return (
    <div className="bg-white border border-neutral-200 rounded-xl px-3 py-2 shadow-md text-xs">
      <span className="font-semibold text-neutral-900">{item.name}: </span>
      <span className="text-neutral-700">{item.value ?? 0}%</span>
    </div>
  );
}