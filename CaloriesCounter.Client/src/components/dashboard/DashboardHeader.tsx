import { useState } from "react";
import { Link } from "react-router-dom";
import { formatDisplayDate, getTodayApiDate } from "../../utils/date";
import CalendarPopover from "./CalendarPopover";
import { BarChart3, Calendar, ChevronLeft, ChevronRight, LogOut, User } from "lucide-react";

interface DashboardHeaderProps {
  displayName: string;
  selectedDate: string;
  onPrevDay: () => void;
  onNextDay: () => void;
  onSelectDate: (date: string) => void; 
  onLogout: () => void;
}

export default function DashboardHeader({
  displayName,
  selectedDate,
  onPrevDay,
  onNextDay,
  onSelectDate,
  onLogout,
}: DashboardHeaderProps) {
  const isToday = selectedDate === getTodayApiDate();

 const [isCalendarOpen, setIsCalendarOpen] = useState(false);

  return (
    <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
          Daily Overview
        </p>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-neutral-950 mt-0.5">
          Hi, {displayName}
        </h1>
      </div>

      <div className="flex items-center justify-between sm:justify-end gap-2">
        <div className="flex items-center gap-1 bg-white border border-neutral-200/80 rounded-full p-1 shadow-xs">
          <button
            type="button"
            onClick={onPrevDay}
            aria-label="Previous day"
            className="w-8 h-8 rounded-full flex items-center justify-center text-neutral-600 hover:text-neutral-950 hover:bg-neutral-100 transition cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <div className="relative">
            <button
              type="button"
              onClick={() => setIsCalendarOpen((prev) => !prev)}
              title="Select date"
              className="flex items-center gap-1.5 px-3 py-1 text-sm font-semibold text-neutral-900 rounded-full hover:bg-neutral-100 transition cursor-pointer"
            >
              <Calendar className="w-3.5 h-3.5 text-neutral-400" />
              <span>{formatDisplayDate(selectedDate)}</span>
            </button>

            {isCalendarOpen && (
              <CalendarPopover
                value={selectedDate}
                align="right"
                onChange={(date) => {
                  onSelectDate(date);
                  setIsCalendarOpen(false);
                }}
                onClose={() => setIsCalendarOpen(false)}
              />
            )}
          </div>

          <button
            type="button"
            onClick={onNextDay}
            disabled={isToday}
            aria-label="Next day"
            className="w-8 h-8 rounded-full flex items-center justify-center text-neutral-600 hover:text-neutral-950 hover:bg-neutral-100 disabled:opacity-30 disabled:pointer-events-none transition cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
        
        <div className="flex items-center gap-2">
          <Link
            to="/analytics"
            title="Analytics"
            aria-label="Analytics"
            className="w-10 h-10 rounded-full bg-white border border-neutral-200 text-neutral-700 hover:border-neutral-300 hover:text-neutral-950 flex items-center justify-center transition-colors shadow-xs"
          >
            <BarChart3 className="w-4 h-4" />
          </Link>
          <Link
            to="/profile"
            title="Profile & Settings"
            aria-label="Profile and settings"
            className="w-10 h-10 rounded-full bg-white border border-neutral-200 text-neutral-700 hover:border-neutral-300 hover:text-neutral-950 flex items-center justify-center transition-colors shadow-xs"
          >
            <User className="w-4 h-4" />
          </Link>

        <button
          type="button"
          onClick={onLogout}
          title="Log out"
          aria-label="Log out"
          className="w-10 h-10 rounded-full bg-white border border-neutral-200 text-neutral-700 hover:border-neutral-300 hover:text-neutral-950 flex items-center justify-center transition cursor-pointer shadow-xs"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
      </div>
    </header>
  );
}