import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useMeals } from '../hooks/useMeals';
import type { MacroTotals, MealLogItem, MealTypeName } from '../types/api';
import { getTodayApiDate, shiftApiDate } from '../utils/date';
import DashboardHeader from '../components/dashboard/DashboardHeader';
import NutritionSummaryCard from '../components/dashboard/NutritionSummaryCard';
import WaterTrackerCard from '../components/dashboard/WaterTrackerCard';
import MealDiarySection from '../components/dashboard/MealDiarySection';
import AddMealModal from '../components/dashboard/AddMealModal';
import EditMealModal from '../components/dashboard/EditMealModal';

const EMPTY_MACROS: MacroTotals = {
  calories: 0,
  protein: 0,
  fat: 0,
  carbs: 0,
};

export default function DashboardPage() {
  const { profile, logout } = useAuth();
  const [selectedDate, setSelectedDate] = useState(getTodayApiDate);
  const [addMealTarget, setAddMealTarget] = useState<MealTypeName | null>(null);
  const [editingMeal, setEditingMeal] = useState<MealLogItem | null>(null);

  const {
    data,
    isLoading,
    isFetching,
    error,
    refetch,
    createMeal,
    isCreatingMeal,
    updateMeal,
    isUpdatingMeal,
    deleteMeal,
    deletingId,
    copyMeals,
    isCopying,
  } = useMeals(selectedDate);

  const goals: MacroTotals = {
    calories: profile?.dailyCaloriesGoal ?? 0,
    protein: profile?.dailyProteinGoal ?? 0,
    fat: profile?.dailyFatGoal ?? 0,
    carbs: profile?.dailyCarbsGoal ?? 0,
  };

  return (
    <main className="min-h-screen bg-neutral-50 py-8 px-4">
      <div className="w-full max-w-6xl mx-auto space-y-6">
        <DashboardHeader
          displayName={profile?.name || profile?.email || 'User'}
          selectedDate={selectedDate}
          onPrevDay={() => setSelectedDate((prev) => shiftApiDate(prev, -1))}
          onNextDay={() => setSelectedDate((prev) => shiftApiDate(prev, 1))}
          onSelectDate={(date) => setSelectedDate(date)}
          onLogout={logout}
        />

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:items-start">
          <div className="space-y-6 lg:sticky lg:top-6">
            {isLoading ? (
            <div className="bg-white rounded-3xl border border-neutral-200/80 p-6 space-y-6 animate-pulse">
              <div className="flex items-center justify-between">
                <div className="space-y-3">
                  <div className="h-4 w-20 rounded-full bg-neutral-200" />
                  <div className="h-10 w-32 rounded-xl bg-neutral-200" />
                  <div className="h-3 w-24 rounded-full bg-neutral-100" />
                </div>
                <div className="h-28 w-28 rounded-full border-8 border-neutral-100" />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div className="h-20 rounded-2xl bg-neutral-100" />
                <div className="h-20 rounded-2xl bg-neutral-100" />
                <div className="h-20 rounded-2xl bg-neutral-100" />
              </div>
            </div>
          ) : error ? (
              <div className="bg-white rounded-3xl border border-red-200 p-6 text-center">
                <p className="text-sm font-medium text-red-600 mb-3">
                  Failed to load daily nutrition data.
                </p>
                <button
                  type="button"
                  onClick={() => refetch()}
                  className="px-4 py-2 rounded-full bg-neutral-950 text-white text-sm font-semibold hover:bg-neutral-800 transition cursor-pointer"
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

          <div className="space-y-4">
            {isLoading ? (
            <div className="space-y-3 animate-pulse">
              <div className="h-6 w-20 rounded-lg bg-neutral-200" />
              {[0, 1, 2, 3].map((idx) => (
                <div
                  key={idx}
                  className="h-20 rounded-3xl border border-neutral-200/80 bg-white p-4 flex items-center justify-between"
                >
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-2xl bg-neutral-100" />
                    <div className="space-y-2">
                      <div className="h-4 w-24 rounded-full bg-neutral-200" />
                      <div className="h-3 w-16 rounded-full bg-neutral-100" />
                    </div>
                  </div>
                  <div className="h-9 w-20 rounded-full bg-neutral-100" />
                </div>
              ))}
            </div>
          ) : (
            <MealDiarySection
              selectedDate={selectedDate}
              meals={data?.meals ?? []}
              deletingId={deletingId}
              isCopying={isCopying}
              onEditMeal={setEditingMeal}
              onDeleteMeal={deleteMeal}
              onCopyMeals={copyMeals}
              onAddMeal={setAddMealTarget}
            />
          )}

            {addMealTarget && (
              <AddMealModal
                initialMealType={addMealTarget}
                isSubmittingMeal={isCreatingMeal}
                onCreateMeal={async (input) => {
                  await createMeal(input);
                }}
                onClose={() => setAddMealTarget(null)}
              />
            )}

            {editingMeal && (
              <EditMealModal
                meal={editingMeal}
                isBusy={isUpdatingMeal}
                onUpdateMeal={updateMeal}
                onClose={() => setEditingMeal(null)}
              />
            )}
          </div>
        </div>
      </div>
    </main>
  );
}