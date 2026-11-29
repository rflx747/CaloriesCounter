import { useState } from 'react';
import { useQuery, keepPreviousData } from '@tanstack/react-query';
import { Loader2 } from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import type { DailyMealsResponse, MacroTotals } from '../types/api';
import { getTodayApiDate, shiftApiDate } from '../utils/date';
import DashboardHeader from '../components/dashboard/DashboardHeader';
import NutritionSummaryCard from '../components/dashboard/NutritionSummaryCard';
import WaterTrackerCard from '../components/dashboard/WaterTrackerCard';

const EMPTY_MACROS: MacroTotals = {
  calories: 0,
  protein: 0,
  fat: 0,
  carbs: 0,
};

export default function DashboardPage() {
  const { profile, logout } = useAuth();
  const [selectedDate, setSelectedDate] = useState(getTodayApiDate);

  const { data, isLoading, isFetching, isError, refetch } = useQuery({
    queryKey: ['meals', selectedDate],
    queryFn: async () => {
      const response = await api.get<DailyMealsResponse>('/api/meals', {
        params: { date: selectedDate },
      });
      return response.data;
    },
    placeholderData: keepPreviousData,
  });

  const goals: MacroTotals = {
    calories: profile?.dailyCaloriesGoal ?? 0,
    protein: profile?.dailyProteinGoal ?? 0,
    fat: profile?.dailyFatGoal ?? 0,
    carbs: profile?.dailyCarbsGoal ?? 0,
  };

  return (
    <div className="min-h-screen bg-neutral-50 py-6 sm:py-10 px-4">
      <div className="w-full max-w-2xl mx-auto space-y-6">
        <DashboardHeader
          displayName={profile?.name || profile?.email || 'User'}
          selectedDate={selectedDate}
          onPrevDay={() => setSelectedDate((prev) => shiftApiDate(prev, -1))}
          onNextDay={() => setSelectedDate((prev) => shiftApiDate(prev, 1))}
          onResetToday={() => setSelectedDate(getTodayApiDate())}
          onLogout={logout}
        />

        {isLoading ? (
          <div className="bg-white rounded-3xl border border-neutral-200/80 p-12 flex items-center justify-center">
            <Loader2 className="w-6 h-6 animate-spin text-neutral-400" />
          </div>
        ) : isError ? (
          <div className="bg-white rounded-3xl border border-red-200 p-6 text-center">
            <p className="text-sm font-medium text-red-600 mb-3">
              Failed to load daily nutrition data.
            </p>
            <button
              type="button"
              onClick={() => refetch()}
              className="px-5 py-2 rounded-full bg-neutral-950 text-white text-sm font-semibold hover:bg-neutral-800 transition cursor-pointer"
            >
              Try again
            </button>
          </div>
        ) : (
          <NutritionSummaryCard
            consumed={data?.consumed ?? EMPTY_MACROS}
            goals={goals}
            isFetching={isFetching}
          />
        )}
        <WaterTrackerCard selectedDate={selectedDate} />
      </div>
    </div>
  );
}