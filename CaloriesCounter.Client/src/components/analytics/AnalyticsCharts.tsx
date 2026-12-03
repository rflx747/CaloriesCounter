import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { AnalyticsSummary, DailyAnalytics } from "../../types/api";

interface AnalyticsChartsProps {
  data: AnalyticsSummary;
  days: number;
}

interface ChartDay extends DailyAnalytics {
  shortDate: string;
  fullDate: string;
}

interface DailyTooltipProps {
  active?: boolean;
  payload?: Array<{
    value?: number;
    payload?: ChartDay;
  }>;
  unit: string;
  goal?: number;
  labelName: string;
}

interface MacroTooltipProps {
  active?: boolean;
  payload?: Array<{
    name?: string;
    value?: number;
  }>;
}

const MACRO_COLORS = {
  protein: "#fb7185",
  fat: "#a855f7",
  carbs: "#06b6d4",
};

function formatDateLabels(dateStr: string) {
  const [year, month, day] = dateStr.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  return {
    shortDate: date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    }),
    fullDate: date.toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
    }),
  };
}

function getCalorieBarColor(calories: number, goal: number) {
  if (calories <= 0) return "transparent";
  if (goal <= 0) return "#6366f1";
  const diffRatio = Math.abs(calories - goal) / goal;
  if (diffRatio <= 0.1) return "#10b981";
  if (calories > goal) return "#f59e0b";
  return "#6366f1";
}

function DailyTooltip({ active, payload, unit, goal, labelName }: DailyTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  const item = payload[0];
  const day = item.payload;
  const value = Math.round(item.value ?? 0);
  const diff = goal && goal > 0 ? value - Math.round(goal) : null;

  return (
    <div className="bg-white border border-neutral-200 rounded-2xl px-3.5 py-2.5 shadow-lg text-xs">
      <p className="font-semibold text-neutral-900 mb-1">{day?.fullDate}</p>
      {value > 0 ? (
        <>
          <p className="text-neutral-700">
            {labelName}:{" "}
            <span className="font-semibold text-neutral-950">
              {value} {unit}
            </span>
          </p>
          {diff !== null && (
            <p className="text-neutral-500 mt-0.5">
              {diff > 0 ? `+${diff}` : diff} {unit} vs goal ({Math.round(goal!)} {unit})
            </p>
          )}
        </>
      ) : (
        <p className="text-neutral-400">No logs</p>
      )}
    </div>
  );
}

function MacroTooltip({ active, payload }: MacroTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  const item = payload[0];

  return (
    <div className="bg-white border border-neutral-200 rounded-xl px-3 py-2 shadow-md text-xs">
      <span className="font-semibold text-neutral-950">{item.name}: </span>
      <span className="text-neutral-700">{item.value ?? 0}%</span>
    </div>
  );
}

export default function AnalyticsCharts({ data, days }: AnalyticsChartsProps) {
  const chartData: ChartDay[] = data.dailyBreakdown.map((item) => ({
    ...item,
    ...formatDateLabels(item.date),
  }));

  const waterDaysLogged = data.dailyBreakdown.filter((d) => d.waterMl > 0).length;
  const maxDayCalories = Math.max(...chartData.map((d) => d.calories), 0);
  const caloriesYMax =
    Math.ceil((Math.max(maxDayCalories, data.caloriesGoal, 500) * 1.12) / 500) * 500;

  const maxDayWater = Math.max(...chartData.map((d) => d.waterMl), 0);
  const waterYMax =
    Math.ceil((Math.max(maxDayWater, data.waterGoalMl, 1000) * 1.12) / 500) * 500;

  const hasMacroData =
    data.proteinPercentage > 0 ||
    data.fatPercentage > 0 ||
    data.carbsPercentage > 0;

  const macroPieData = [
    { name: "Protein", value: data.proteinPercentage, color: MACRO_COLORS.protein },
    { name: "Carbs", value: data.carbsPercentage, color: MACRO_COLORS.carbs },
    { name: "Fat", value: data.fatPercentage, color: MACRO_COLORS.fat },
  ];

  const macroRows = [
    {
      label: "Protein",
      pct: data.proteinPercentage,
      avg: data.averageDailyProtein,
      goal: data.proteinGoal,
      color: "bg-rose-400",
    },
    {
      label: "Carbs",
      pct: data.carbsPercentage,
      avg: data.averageDailyCarbs,
      goal: data.carbsGoal,
      color: "bg-cyan-500",
    },
    {
      label: "Fat",
      pct: data.fatPercentage,
      avg: data.averageDailyFat,
      goal: data.fatGoal,
      color: "bg-purple-500",
    },
  ];

  const xAxisInterval = days === 30 ? 4 : days === 14 ? 1 : 0;

  return (
    <>
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white border border-neutral-200 rounded-3xl p-6 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-5">
            <div>
              <h2 className="text-base font-semibold text-neutral-950">
                Daily Calories
              </h2>
              <p className="text-xs text-neutral-500">
                Logged {data.daysLogged} of {data.daysCalculated} days · Goal {Math.round(data.caloriesGoal)} kcal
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
              <BarChart
                data={chartData}
                margin={{ top: 10, right: 10, left: -12, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                <XAxis
                  dataKey="shortDate"
                  tick={{ fontSize: 11, fill: "#737373" }}
                  tickLine={false}
                  axisLine={false}
                  interval={xAxisInterval}
                />
                <YAxis
                  domain={[0, caloriesYMax]}
                  tick={{ fontSize: 11, fill: "#737373" }}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip
                  cursor={{ fill: "rgba(15, 23, 42, 0.04)", radius: 8 }}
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
                    stroke="#64748b"
                    strokeDasharray="4 4"
                    strokeWidth={1.5}
                  />
                )}
                <Bar
                  dataKey="calories"
                  radius={[8, 8, 4, 4]}
                  maxBarSize={32}
                  background={{ fill: "#f5f5f5", radius: 8 }}
                >
                  {chartData.map((entry) => (
                    <Cell
                      key={entry.date}
                      fill={getCalorieBarColor(entry.calories, data.caloriesGoal)}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white border border-neutral-200 rounded-3xl p-6 shadow-xs flex flex-col">
          <h2 className="text-base font-semibold text-neutral-950">Macro Split</h2>
          <p className="text-xs text-neutral-500 mb-3">
            Avg across {data.daysLogged} logged {data.daysLogged === 1 ? "day" : "days"}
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
                      innerRadius={56}
                      outerRadius={80}
                      paddingAngle={3}
                      strokeWidth={0}
                    >
                      {macroPieData.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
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
                  <span>Daily avg / goal</span>
                </div>
                {macroRows.map((macro) => (
                  <div
                    key={macro.label}
                    className="flex items-center justify-between text-xs"
                  >
                    <div className="flex items-center gap-2">
                      <span className={`w-2.5 h-2.5 rounded-full ${macro.color}`} />
                      <span className="font-medium text-neutral-800">{macro.label}</span>
                      <span className="text-neutral-400">{macro.pct}%</span>
                    </div>
                    <span className="text-neutral-500">
                      <strong className="text-neutral-950">
                        {Math.round(macro.avg)}g
                      </strong>{" "}
                      / {Math.round(macro.goal)}g
                    </span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-xs text-neutral-400 text-center py-10">
              No meal macros logged yet
            </div>
          )}
        </div>
      </section>

      <section className="bg-white border border-neutral-200 rounded-3xl p-6 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 mb-5">
          <div>
            <h2 className="text-base font-semibold text-neutral-950">
              Daily Water Intake
            </h2>
            <p className="text-xs text-neutral-500">
              {waterDaysLogged} {waterDaysLogged === 1 ? "day" : "days"} logged ·{" "}
              {(data.totalWaterMl / 1000).toFixed(1)} L total
            </p>
          </div>
          <span className="text-xs text-neutral-500">
            Daily goal: {data.waterGoalMl} ml
          </span>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              margin={{ top: 10, right: 10, left: -12, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
              <XAxis
                dataKey="shortDate"
                tick={{ fontSize: 11, fill: "#737373" }}
                tickLine={false}
                axisLine={false}
                interval={xAxisInterval}
              />
              <YAxis
                domain={[0, waterYMax]}
                tick={{ fontSize: 11, fill: "#737373" }}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip
                cursor={{ fill: "rgba(14, 165, 233, 0.06)", radius: 8 }}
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
                  stroke="#0284c7"
                  strokeDasharray="4 4"
                  strokeWidth={1.5}
                />
              )}
              <Bar
                dataKey="waterMl"
                fill="#0ea5e9"
                radius={[8, 8, 4, 4]}
                maxBarSize={32}
                background={{ fill: "#f0f9ff", radius: 8 }}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>
    </>
  );
}