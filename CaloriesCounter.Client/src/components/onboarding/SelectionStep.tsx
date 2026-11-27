import type { SelectOption } from './constants';

interface SelectionStepProps<T extends string | number> {
  title: string;
  subtitle: string;
  options: SelectOption<T>[];
  selectedValue: T | null;
  onSelect: (value: T) => void;
  compact?: boolean;
}

export default function SelectionStep<T extends string | number>({
  title,
  subtitle,
  options,
  selectedValue,
  onSelect,
  compact = false,
}: SelectionStepProps<T>) {
  return (
    <div>
      <h1 className="text-3xl font-bold tracking-tight text-neutral-950">
        {title}
      </h1>
      <p className="text-neutral-500 text-sm mt-1.5 mb-6">{subtitle}</p>

      <div className={compact ? 'space-y-2.5' : 'space-y-3'}>
        {options.map((item) => {
          const Icon = item.icon;
          const selected = selectedValue === item.value;

          return (
            <button
              key={String(item.value)}
              type="button"
              onClick={() => onSelect(item.value)}
              className={`w-full rounded-2xl border text-left flex items-center gap-4 transition cursor-pointer ${
                compact ? 'p-4' : 'p-5'
              } ${
                selected
                  ? 'bg-neutral-950 border-neutral-950 text-white'
                  : 'bg-neutral-50/70 border-neutral-200 text-neutral-950 hover:border-neutral-400'
              }`}
            >
              {Icon && (
                <div
                  className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
                    selected
                      ? 'bg-white/15 text-white'
                      : 'bg-white text-neutral-900 border border-neutral-200'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                </div>
              )}
              <div>
                <div
                  className={`font-semibold ${
                    item.description ? 'text-base' : 'text-lg'
                  }`}
                >
                  {item.title}
                </div>
                {item.description && (
                  <div
                    className={`text-xs mt-0.5 ${
                      selected ? 'text-neutral-300' : 'text-neutral-500'
                    }`}
                  >
                    {item.description}
                  </div>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}