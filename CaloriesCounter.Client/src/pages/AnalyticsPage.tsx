import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  BarChart3,
  Calendar,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import api from '../api/axios';
import AnalyticsCharts from '../components/analytics/AnalyticsCharts';
import AnalyticsSummaryCards from '../components/analytics/AnalyticsSummaryCards';
import CalendarPopover from '../components/dashboard/CalendarPopover';
import type { AnalyticsSummary } from '../types/api';

type PeriodOption = 7 | 14 | 30;

const PERIOD_OPTIONS: Array<{ value: PeriodOption; label: string }> = [
  { value: 7, label: '7D' },
  { value: 14, label: '14D' },
  { value: 30, label: '30D' },
];

const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

function getLocalDateStr(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function shiftDate(dateStr: string, deltaDays: number): string {
  const [year, month, day] = dateStr.split('-').map(Number);
  const date = new Date(year, month - 1, day + deltaDays);
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function formatRangeLabel(endDateStr: string, periodDays: number): string {
  const startDateStr = shiftDate(endDateStr, -(periodDays - 1));
  const [sy, sm, sd] = startDateStr.split('-').map(Number);
  const [ey, em, ed] = endDateStr.split('-').map(Number);
  const start = new Date(sy, sm - 1, sd);
  const end = new Date(ey, em - 1, ed);
  const currentYear = new Date().getFullYear();

  const startLabel = start.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
  const endLabel = end.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    ...(ey !== currentYear ? { year: 'numeric' } : {}),
  });

  return `${startLabel} – ${endLabel}`;
}

export default function AnalyticsPage() {
  const today = getLocalDateStr();
  const [searchParams] = useSearchParams();
  const initialEndDate = useMemo(() => {
    const param = searchParams.get('endDate');
    if (param && DATE_REGEX.test(param) && param <= today) return param;
    return today;
  }, []);

  const [days, setDays] = useState<PeriodOption>(7);
  const [endDate, setEndDate] = useState<string>(initialEndDate);
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [data, setData] = useState<AnalyticsSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const requestIdRef = useRef(0);

  const isToday = endDate >= today;
  const rangeLabel = formatRangeLabel(endDate, days);

  const fetchAnalytics = useCallback(async (period: PeriodOption, end: string) => {
    const requestId = ++requestIdRef.current;
    setLoading(true);
    setError(null);
    try {
      const response = await api.get<AnalyticsSummary>('/api/analytics/summary', {
        params: { days: period, endDate: end },
      });
      if (requestId !== requestIdRef.current) return;
      setData(response.data);
    } catch {
      if (requestId !== requestIdRef.current) return;
      setError('Failed to load analytics data. Please try again.');
    } finally {
      if (requestId === requestIdRef.current) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    fetchAnalytics(days, endDate);
  }, [days, endDate, fetchAnalytics]);

  const handlePrevPeriod = () => {
    setEndDate((prev) => shiftDate(prev, -days));
  };

  const handleNextPeriod = () => {
    if (isToday) return;
    setEndDate((prev) => {
      const next = shiftDate(prev, days);
      return next > today ? today : next;
    });
  };

  const handleSelectDate = (dateStr: string) => {
    setEndDate(dateStr > today ? today : dateStr);
    setCalendarOpen(false);
  };

  const hasAnyData =
    data !== null && (data.daysLogged > 0 || data.totalWaterMl > 0);

  return (
    <div className="min-h-screen bg-neutral-50 text-neutral-950">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <Link
              to="/"
              aria-label="Back to Dashboard"
              className="w-10 h-10 rounded-full bg-white border border-neutral-200 text-neutral-700 hover:border-neutral-300 hover:text-neutral-950 flex items-center justify-center transition-colors shadow-xs"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-neutral-950">
                Analytics
              </h1>
              <p className="text-sm text-neutral-500">
                Nutrition and hydration trends · {rangeLabel}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
            <div className="relative inline-flex items-center bg-white border border-neutral-200 rounded-full p-1 shadow-xs">
              <button
                type="button"
                onClick={handlePrevPeriod}
                aria-label="Previous period"
                className="w-8 h-8 rounded-full flex items-center justify-center text-neutral-600 hover:bg-neutral-100 hover:text-neutral-950 transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => setCalendarOpen((prev) => !prev)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs sm:text-sm font-medium text-neutral-800 hover:bg-neutral-100 transition-colors cursor-pointer"
              >
                <Calendar className="w-3.5 h-3.5 text-neutral-500" />
                <span>{rangeLabel}</span>
              </button>

              <button
                type="button"
                onClick={handleNextPeriod}
                disabled={isToday}
                aria-label="Next period"
                className="w-8 h-8 rounded-full flex items-center justify-center text-neutral-600 hover:bg-neutral-100 hover:text-neutral-950 disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>

              {calendarOpen && (
                <CalendarPopover
                  value={endDate}
                  onChange={handleSelectDate}
                  onClose={() => setCalendarOpen(false)}
                  maxDate={today}
                  align="right"
                />
              )}
            </div>

            <div className="inline-flex items-center bg-white border border-neutral-200 rounded-full p-1 shadow-xs">
              {PERIOD_OPTIONS.map((option) => {
                const active = days === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setDays(option.value)}
                    className={`px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                      active
                        ? 'bg-neutral-950 text-white'
                        : 'text-neutral-600 hover:text-neutral-950'
                    }`}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          </div>
        </header>

        {loading && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {Array.from({ length: 4 }).map((_, idx) => (
                <div
                  key={idx}
                  className="h-28 rounded-2xl bg-white border border-neutral-200 animate-pulse"
                />
              ))}
            </div>
            <div className="h-80 rounded-2xl bg-white border border-neutral-200 animate-pulse" />
          </div>
        )}

        {!loading && error && (
          <div className="bg-white border border-red-200 rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3 text-red-600">
              <AlertCircle className="w-5 h-5 shrink-0" />
              <p className="text-sm font-medium">{error}</p>
            </div>
            <button
              type="button"
              onClick={() => fetchAnalytics(days, endDate)}
              className="px-4 py-2 rounded-full bg-neutral-950 text-white text-sm font-medium hover:bg-neutral-800 transition-colors cursor-pointer self-start sm:self-auto"
            >
              Retry
            </button>
          </div>
        )}

        {!loading && !error && data && !hasAnyData && (
          <div className="bg-white border border-neutral-200 rounded-2xl p-10 text-center">
            <div className="w-12 h-12 rounded-2xl bg-neutral-100 text-neutral-600 flex items-center justify-center mx-auto mb-4">
              <BarChart3 className="w-6 h-6" />
            </div>
            <h2 className="text-lg font-semibold text-neutral-950 mb-1">
              No data for {rangeLabel}
            </h2>
            <p className="text-sm text-neutral-500 max-w-md mx-auto mb-6">
              Try another date range or log meals and water on the dashboard to see trends for this period.
            </p>
            <div className="flex items-center justify-center gap-3">
              {!isToday && (
                <button
                  type="button"
                  onClick={() => setEndDate(today)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white border border-neutral-200 text-neutral-800 text-sm font-medium hover:bg-neutral-100 transition-colors cursor-pointer"
                >
                  Jump to today
                </button>
              )}
              <Link
                to="/"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-neutral-950 text-white text-sm font-medium hover:bg-neutral-800 transition-colors"
              >
                Go to Dashboard
              </Link>
            </div>
          </div>
        )}

        {!loading && !error && data && hasAnyData && (
          <>
            <AnalyticsSummaryCards data={data} />
            <AnalyticsCharts data={data} days={days} />
          </>
        )}
      </div>
    </div>
  );
}