import { useState } from 'react';
import { ChevronDown, Loader2, Trash2 } from 'lucide-react';
import type { WaterLogItem } from '../../types/api';

interface WaterLogListProps {
  logs: WaterLogItem[];
  deletingId: number | null;
  onDelete: (id: number) => void;
}

export default function WaterLogList({
  logs,
  deletingId,
  onDelete,
}: WaterLogListProps) {
  const [isOpen, setIsOpen] = useState(false);

  if (logs.length === 0) return null;

  const logsReversed = [...logs].reverse();

  return (
    <div className="mt-4 pt-3 border-t border-neutral-100">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="w-full flex items-center justify-between text-xs font-semibold text-neutral-500 hover:text-neutral-900 py-1 transition cursor-pointer"
      >
        <span>History ({logs.length})</span>
        <ChevronDown
          className={`w-4 h-4 transition-transform duration-200 ${
            isOpen ? 'rotate-180' : ''
          }`}
        />
      </button>

      {isOpen && (
        <div className="mt-2 space-y-2 max-h-60 overflow-y-auto pr-1">
          {logsReversed.map((log) => {
            const isDeleting = deletingId === log.id;
            const hasTime = Boolean(log.time && log.time !== '00:00:00' && log.time !== '00:00');
            return (
              <div
                key={log.id}
                className="flex items-center justify-between text-xs px-3 py-2 rounded-xl bg-neutral-50/80"
              >
                <div className="flex items-center gap-3">
                 {hasTime && <span className="font-mono text-neutral-400">{log.time}</span>}
                  <span className="font-semibold text-neutral-900">
                    +{log.milliliters} ml
                  </span>
                </div>

                <button
                  type="button"
                  disabled={isDeleting}
                  onClick={() => onDelete(log.id)}
                  aria-label="Delete water log"
                  className="p-1 text-neutral-400 hover:text-red-600 disabled:opacity-40 transition cursor-pointer"
                >
                  {isDeleting ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Trash2 className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}