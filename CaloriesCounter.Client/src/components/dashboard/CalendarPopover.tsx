import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { getTodayApiDate } from '../../utils/date';
import SelectMenu from './SelectMenu';

const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const WEEKDAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];

function parseDateParts(iso: string) {
  const [year, month, day] = iso.split('-').map(Number);
  return { year, month: month - 1, day };
}

function formatIsoDate(year: number, month: number, day: number) {
  const m = String(month + 1).padStart(2, '0');
  const d = String(day).padStart(2, '0');
  return `${year}-${m}-${d}`;
}

function buildCalendarCells(year: number, month: number): Array<number | null> {
  const firstWeekday = (new Date(year, month, 1).getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells: Array<number | null> = Array(firstWeekday).fill(null);

  for (let day = 1; day <= daysInMonth; day += 1) {
    cells.push(day);
  }

  return cells;
}

interface CalendarPopoverProps {
  value: string;
  onChange: (date: string) => void;
  onClose: () => void;
  minDate?: string;
  maxDate?: string;
  align?: 'left' | 'right';
}

export default function CalendarPopover({
  value,
  onChange,
  onClose,
  minDate = '2024-01-01',
  maxDate = getTodayApiDate(),
  align = 'right',
}: CalendarPopoverProps) {
  const today = getTodayApiDate();
  const initial = parseDateParts(value || today);
  const minParts = parseDateParts(minDate);
  const maxParts = parseDateParts(maxDate);

  const [viewYear, setViewYear] = useState(initial.year);
  const [viewMonth, setViewMonth] = useState(initial.month);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const canGoPrev =
    viewYear > minParts.year || (viewYear === minParts.year && viewMonth > minParts.month);
  const canGoNext =
    viewYear < maxParts.year || (viewYear === maxParts.year && viewMonth < maxParts.month);

  const years: number[] = [];
  for (let y = maxParts.year; y >= minParts.year; y -= 1) {
    years.push(y);
  }

  const monthOptions = MONTHS.map((label, index) => ({
  label,
  value: index,
  disabled:
    (viewYear === minParts.year && index < minParts.month) ||
    (viewYear === maxParts.year && index > maxParts.month),
}));

const yearOptions = years.map((year) => ({
  label: String(year),
  value: year,
}));

  const handlePrevMonth = () => {
    if (!canGoPrev) return;
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (!canGoNext) return;
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const handleYearChange = (nextYear: number) => {
    let nextMonth = viewMonth;
    if (nextYear === minParts.year && nextMonth < minParts.month) {
      nextMonth = minParts.month;
    }
    if (nextYear === maxParts.year && nextMonth > maxParts.month) {
      nextMonth = maxParts.month;
    }
    setViewYear(nextYear);
    setViewMonth(nextMonth);
  };

  const cells = buildCalendarCells(viewYear, viewMonth);

  return (
    <>
      <div className="fixed inset-0 z-40" onClick={onClose} />
      <div
        className={`absolute top-full z-50 mt-2 w-72 rounded-3xl border border-neutral-200/90 bg-white p-4 shadow-xl ${
          align === 'right' ? 'right-0' : 'left-0'
        }`}
      >
        <div className="mb-3 flex items-center justify-between gap-1">
          <button
            type="button"
            disabled={!canGoPrev}
            onClick={handlePrevMonth}
            aria-label="Previous month"
            className="flex h-8 w-8 items-center justify-center rounded-full text-neutral-600 transition hover:bg-neutral-100 disabled:cursor-not-allowed disabled:opacity-30 cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          <div className="flex items-center gap-0.5">
            <SelectMenu
                value={viewMonth}
                options={monthOptions}
                onChange={setViewMonth}
                ariaLabel="Select month"
                variant="ghost"
                align="left"
                menuWidthClass="w-36"
            />

            <SelectMenu
                value={viewYear}
                options={yearOptions}
                onChange={handleYearChange}
                ariaLabel="Select year"
                variant="ghost"
                align="right"
                menuWidthClass="w-24"
            />
            </div>

          <button
            type="button"
            disabled={!canGoNext}
            onClick={handleNextMonth}
            aria-label="Next month"
            className="flex h-8 w-8 items-center justify-center rounded-full text-neutral-600 transition hover:bg-neutral-100 disabled:cursor-not-allowed disabled:opacity-30 cursor-pointer"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        <div className="mb-1.5 grid grid-cols-7 text-center text-[11px] font-medium text-neutral-400">
          {WEEKDAYS.map((day) => (
            <span key={day} className="py-1">
              {day}
            </span>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1">
          {cells.map((day, index) => {
            if (day === null) {
              return <div key={`empty-${index}`} className="h-8 w-8" />;
            }

            const cellIso = formatIsoDate(viewYear, viewMonth, day);
            const isSelected = cellIso === value;
            const isToday = cellIso === today;
            const isDisabled = cellIso < minDate || cellIso > maxDate;

            return (
              <button
                key={cellIso}
                type="button"
                disabled={isDisabled}
                onClick={() => onChange(cellIso)}
                className={`mx-auto flex h-8 w-8 items-center justify-center rounded-full text-xs transition ${
                  isSelected
                    ? 'bg-neutral-950 font-semibold text-white'
                    : isDisabled
                      ? 'cursor-not-allowed text-neutral-300'
                      : isToday
                        ? 'font-semibold text-neutral-950 ring-1 ring-neutral-900 hover:bg-neutral-100 cursor-pointer'
                        : 'text-neutral-700 hover:bg-neutral-100 cursor-pointer'
                }`}
              >
                {day}
              </button>
            );
          })}
        </div>

        <div className="mt-3 flex items-center justify-between border-t border-neutral-100 pt-2.5">
          <button
            type="button"
            onClick={() => onChange(today)}
            disabled={today < minDate || today > maxDate}
            className="rounded-full px-3 py-1 text-xs font-semibold text-neutral-900 transition hover:bg-neutral-100 disabled:opacity-40 cursor-pointer"
          >
            Today
          </button>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full px-3 py-1 text-xs font-medium text-neutral-500 transition hover:bg-neutral-100 hover:text-neutral-900 cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </>
  );
}