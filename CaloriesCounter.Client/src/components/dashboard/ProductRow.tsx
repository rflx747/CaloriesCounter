import { Loader2, Pencil, Trash2 } from 'lucide-react';

export const roundMacro = (value: number) => Math.round(value * 10) / 10;

interface ProductRowProps {
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  isCustom?: boolean;
  isDeleting?: boolean;
  onClick: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
}

export default function ProductRow({
  name,
  calories,
  protein,
  carbs,
  fat,
  isCustom = false,
  isDeleting = false,
  onClick,
  onEdit,
  onDelete,
}: ProductRowProps) {
  return (
    <div className="flex w-full items-center justify-between gap-2 rounded-2xl border border-neutral-100 px-3.5 py-2.5 transition hover:border-neutral-300 hover:bg-neutral-50">
      <button
        type="button"
        onClick={onClick}
        className="flex min-w-0 flex-1 items-center justify-between gap-3 text-left cursor-pointer"
      >
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <p className="truncate text-sm font-medium text-neutral-900">{name}</p>
            {isCustom && (
              <span className="shrink-0 rounded-full bg-neutral-100 px-2 py-0.5 text-[10px] font-semibold text-neutral-600">
                Custom
              </span>
            )}
          </div>
          <p className="text-xs text-neutral-400">
            P {roundMacro(protein)} g · C {roundMacro(carbs)} g · F {roundMacro(fat)} g
          </p>
        </div>
        <div className="shrink-0 text-right">
          <p className="text-sm font-semibold text-neutral-950">{Math.round(calories)} kcal</p>
          <p className="text-[11px] text-neutral-400">per 100g</p>
        </div>
      </button>

      {isCustom && onEdit && onDelete && (
        <div className="flex shrink-0 items-center gap-0.5 border-l border-neutral-100 pl-2">
          <button
            type="button"
            disabled={isDeleting}
            onClick={onEdit}
            aria-label={`Edit ${name}`}
            className="rounded-full p-1.5 text-neutral-400 transition hover:bg-neutral-200/70 hover:text-neutral-900 disabled:opacity-50 cursor-pointer"
          >
            <Pencil className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            disabled={isDeleting}
            onClick={onDelete}
            aria-label={`Delete ${name}`}
            className="rounded-full p-1.5 text-neutral-400 transition hover:bg-red-50 hover:text-red-500 disabled:opacity-50 cursor-pointer"
          >
            {isDeleting ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Trash2 className="h-3.5 w-3.5" />
            )}
          </button>
        </div>
      )}
    </div>
  );
}