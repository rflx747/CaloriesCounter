import { useState } from 'react';
import axios from 'axios';
import { Calendar, Copy, Loader2, X } from 'lucide-react';
import type { CopyMealsInput } from '../../hooks/useMeals';
import type { MealTypeName } from '../../types/api';
import { formatDisplayDate, shiftApiDate } from '../../utils/date';
import CalendarPopover from './CalendarPopover';
import SelectMenu from './SelectMenu';

const MEAL_OPTIONS: Array<{ label: string; value: MealTypeName | 'ALL' }> = [
  { label: 'All meals', value: 'ALL' },
  { label: 'Breakfast', value: 'Breakfast' },
  { label: 'Lunch', value: 'Lunch' },
  { label: 'Dinner', value: 'Dinner' },
  { label: 'Snack', value: 'Snack' },
];

interface CopyMealsPanelProps {
  selectedDate: string;
  isCopying: boolean;
  onCopy: (input: CopyMealsInput) => Promise<unknown>;
  onClose: () => void;
}

export default function CopyMealsPanel({
  selectedDate,
  isCopying,
  onCopy,
  onClose,
}: CopyMealsPanelProps) {
  const yesterday = shiftApiDate(selectedDate, -1);
  const [fromDate, setFromDate] = useState(yesterday);
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const [mealFilter, setMealFilter] = useState<MealTypeName | 'ALL'>('ALL');
  const [error, setError] = useState<string | null>(null);

  const runCopy = async (sourceDate: string, mealType: MealTypeName | null) => {
    setError(null);

    if (!sourceDate) {
      setError('Select a date to copy from.');
      return;
    }
    if (sourceDate === selectedDate) {
      setError('Choose a different date than the current day.');
      return;
    }

    try {
      await onCopy({ fromDate: sourceDate, mealType });
      onClose();
    } catch (err) {
      if (axios.isAxiosError<{ message?: string }>(err) && err.response?.data?.message) {
        setError(err.response.data.message);
      } else {
        setError('Could not copy meals. Try another date.');
      }
    }
  };

  return (
    <div className="rounded-3xl border border-gray-200 bg-gray-50/70 p-4">
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm font-semibold text-gray-900">Copy meals to {selectedDate}</p>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close copy panel"
          className="rounded-full p-1 text-gray-400 transition hover:bg-gray-200 hover:text-gray-700 cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button
          type="button"
          disabled={isCopying}
          onClick={() => runCopy(yesterday, null)}
          className="inline-flex items-center gap-1.5 rounded-full bg-black px-3.5 py-2 text-xs font-medium text-white transition hover:bg-gray-800 disabled:opacity-50 cursor-pointer"
        >
          {isCopying ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Copy className="h-3.5 w-3.5" />}
          Copy yesterday
        </button>

        <span className="text-xs text-gray-400">or from</span>

        <div className="relative">
          <button
            type="button"
            onClick={() => setIsCalendarOpen((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-full border border-gray-200 bg-white px-3 py-1.5 text-xs font-medium text-gray-700 transition hover:bg-gray-50 cursor-pointer"
          >
            <Calendar className="h-3.5 w-3.5 text-gray-400" />
            <span>{formatDisplayDate(fromDate)}</span>
          </button>

          {isCalendarOpen && (
            <CalendarPopover
              value={fromDate}
              align="left"
              onChange={(date) => {
                setFromDate(date);
                setIsCalendarOpen(false);
              }}
              onClose={() => setIsCalendarOpen(false)}
            />
          )}
        </div>

        <SelectMenu
          value={mealFilter}
          options={MEAL_OPTIONS}
          onChange={setMealFilter}
          ariaLabel="Select meal type"
          variant="pill"
          align="left"
          menuWidthClass="w-36"
        />

        <button
          type="button"
          disabled={isCopying}
          onClick={() => runCopy(fromDate, mealFilter === 'ALL' ? null : mealFilter)}
          className="rounded-full border border-gray-300 bg-white px-3.5 py-1.5 text-xs font-medium text-gray-800 transition hover:bg-gray-100 disabled:opacity-50 cursor-pointer"
        >
          Copy selected
        </button>
      </div>

      {error && <p className="mt-2.5 text-xs text-red-500">{error}</p>}
    </div>
  );
}