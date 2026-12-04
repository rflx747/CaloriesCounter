import type { AnalyticsSummary } from '../../types/api';
import { formatDateLabels, type ChartDay } from './ChartUtils';
import CaloriesChartCard from './CaloriesChartCard';
import MacroSplitCard from './MacroSplitCard';
import WaterChartCard from './WaterChartCard';

interface AnalyticsChartsProps {
  data: AnalyticsSummary;
  days: number;
}

export default function AnalyticsCharts({ data, days }: AnalyticsChartsProps) {
  const chartData: ChartDay[] = data.dailyBreakdown.map((d) => ({
    ...d,
    ...formatDateLabels(d.date),
  }));

  const xAxisInterval = days === 30 ? 2 : days === 14 ? 1 : 0;

  return (
    <>
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <CaloriesChartCard data={data} chartData={chartData} xAxisInterval={xAxisInterval} />
        <MacroSplitCard data={data} />
      </section>

      <WaterChartCard data={data} chartData={chartData} xAxisInterval={xAxisInterval} />
    </>
  );
}