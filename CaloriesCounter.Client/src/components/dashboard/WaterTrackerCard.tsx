import { useState, type SyntheticEvent } from 'react';
import { Droplets, Loader2, Plus } from 'lucide-react';
import { useWater } from '../../hooks/useWater';
import { getTodayApiDate } from '../../utils/date';
import WaterLogList from './WaterLogList';

interface WaterTrackerCardProps {
  selectedDate: string;
}

const QUICK_AMOUNTS = [250, 500];
const MIN_ENTRY_ML = 100;
const MAX_ENTRY_ML = 1000;
const MAX_DAILY_ML = 5000;

export default function WaterTrackerCard({
  selectedDate,
}: WaterTrackerCardProps) {
  const [customAmount, setCustomAmount] = useState('');
  const [inputError, setInputError] = useState<string | null>(null);
  const isToday = selectedDate === getTodayApiDate();

  const {
    data,
    isLoading,
    isFetching,
    isError,
    refetch,
    addWaterMutation,
    deleteWaterMutation,
  } = useWater(selectedDate);

  if (isLoading) {
    return (
      <section className="bg-white rounded-3xl border border-neutral-200/80 shadow-xs p-6 flex items-center justify-center">
        <Loader2 className="w-5 h-5 animate-spin text-neutral-400" />
      </section>
    );
  }

  if (isError || !data) {
    return (
      <section className="bg-white rounded-3xl border border-red-200 p-6 text-center">
        <p className="text-sm font-medium text-red-600 mb-3">
          Failed to load water tracking data.
        </p>
        <button
          type="button"
          onClick={() => refetch()}
          className="px-4 py-1.5 rounded-full bg-neutral-950 text-white text-xs font-semibold hover:bg-neutral-800 transition cursor-pointer"
        >
          Try again
        </button>
      </section>
    );
  }

  const goal = data.goal > 0 ? data.goal : 2000;
  const percent = Math.min((data.consumed / goal) * 100, 100);
  const isGoalReached = data.consumed >= goal;
  const remainingToDailyCap = Math.max(0, MAX_DAILY_ML - data.consumed);
  const isDailyCapReached = remainingToDailyCap < MIN_ENTRY_ML;

  const submitWater = (amount: number) => {
    setInputError(null);
    addWaterMutation.mutate(amount, {
      onSuccess: () => setCustomAmount(''),
    });
  };

  const handleCustomSubmit = (e: SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    const parsed = Number.parseInt(customAmount, 10);

    if (!Number.isFinite(parsed) || parsed < MIN_ENTRY_ML || parsed > MAX_ENTRY_ML) {
      setInputError(`Enter between ${MIN_ENTRY_ML} and ${MAX_ENTRY_ML} ml.`);
      return;
    }

    if (parsed > remainingToDailyCap) {
      setInputError(`Daily limit is ${MAX_DAILY_ML} ml (${remainingToDailyCap} ml left).`);
      return;
    }

    submitWater(parsed);
  };

  return (
    <section
      className={`bg-white rounded-3xl border border-neutral-200/80 shadow-xs p-6 transition-opacity ${
        isFetching ? 'opacity-70' : 'opacity-100'
      }`}
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-500">
            <Droplets className="w-4 h-4 text-sky-500" />
            <span>Water</span>
          </div>

          <div className="flex items-baseline gap-1.5 mt-1">
            <span className="text-2xl font-bold tracking-tight text-neutral-950">
              {data.consumed}
            </span>
            <span className="text-sm font-medium text-neutral-400">
              / {goal} ml
            </span>
          </div>
        </div>

        <span
          className={`text-xs font-semibold px-3 py-1 rounded-full ${
            isGoalReached
              ? 'bg-emerald-50 text-emerald-700'
              : 'bg-neutral-100 text-neutral-600'
          }`}
        >
          {isGoalReached ? 'Goal reached' : `${data.remaining} ml left`}
        </span>
      </div>

      <div className="h-2 w-full bg-neutral-100 rounded-full overflow-hidden mt-4">
        <div
          className={`h-full rounded-full transition-all duration-300 ${
            isGoalReached ? 'bg-emerald-500' : 'bg-sky-500'
          }`}
          style={{ width: `${percent}%` }}
        />
      </div>

      {isToday ? (
        isDailyCapReached ? (
          <p className="text-xs font-medium text-neutral-400 mt-4">
            Daily cap of {MAX_DAILY_ML} ml reached. Delete an entry to log more.
          </p>
        ) : (
          <div className="flex flex-wrap items-center gap-2 mt-4">
            {QUICK_AMOUNTS.map((amount) => {
              const exceedsCap = amount > remainingToDailyCap;
              return (
                <button
                  key={amount}
                  type="button"
                  disabled={addWaterMutation.isPending || exceedsCap}
                  onClick={() => submitWater(amount)}
                  className="inline-flex items-center gap-1 px-3.5 py-2 rounded-full bg-neutral-950 text-white text-xs font-semibold hover:bg-neutral-800 disabled:opacity-40 transition cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{amount} ml</span>
                </button>
              );
            })}

            <form
                noValidate
                onSubmit={handleCustomSubmit}
                className="flex items-center gap-1.5 ml-auto"
              >
                <input
                  type="text"
                  inputMode="numeric"
                  value={customAmount}
                  onChange={(e) => {
                    const value = e.target.value;
                    if (value === '') {
                      setCustomAmount('');
                      if (inputError) setInputError(null);
                      return;
                    }
                    if (!/^[1-9]\d*$/.test(value)) return;
                    const maxAllowed = Math.min(MAX_ENTRY_ML, remainingToDailyCap);
                    if (Number(value) > maxAllowed) return;
                    setCustomAmount(value);
                    if (inputError) setInputError(null);
                  }}
                  placeholder="100-1000 ml"
                  className="w-28 px-3 py-1.5 text-xs font-medium bg-neutral-50 border border-neutral-200 rounded-full focus:outline-none focus:border-neutral-900"
                />
                <button
                  type="submit"
                  disabled={addWaterMutation.isPending || !customAmount}
                  className="px-3.5 py-1.5 rounded-full border border-neutral-200 text-xs font-semibold text-neutral-900 hover:bg-neutral-100 disabled:opacity-40 transition cursor-pointer"
                >
                  Add
                </button>
              </form>
          </div>
        )
      ) : (
        <p className="text-xs text-neutral-400 mt-4">
          Switch back to Today to log new water intake.
        </p>
      )}

      {(inputError || addWaterMutation.isError) && (
        <p className="text-xs font-medium text-red-600 mt-2">
          {inputError ?? 'Could not add water entry. Please try again.'}
        </p>
      )}

      <WaterLogList
        logs={data.logs}
        deletingId={
          deleteWaterMutation.isPending
            ? (deleteWaterMutation.variables ?? null)
            : null
        }
        onDelete={(id) => deleteWaterMutation.mutate(id)}
      />
    </section>
  );
}