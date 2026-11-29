import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';

export interface SelectOption<T extends string | number> {
  label: string;
  value: T;
  disabled?: boolean;
}

interface SelectMenuProps<T extends string | number> {
  value: T;
  options: Array<SelectOption<T>>;
  onChange: (value: T) => void;
  ariaLabel?: string;
  variant?: 'pill' | 'ghost';
  align?: 'left' | 'right';
  menuWidthClass?: string;
}

export default function SelectMenu<T extends string | number>({
  value,
  options,
  onChange,
  ariaLabel,
  variant = 'pill',
  align = 'left',
  menuWidthClass = 'min-w-[9rem]',
}: SelectMenuProps<T>) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    const handleMouseDown = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('keydown', handleKeyDown, true);
    return () => {
      document.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('keydown', handleKeyDown, true);
    };
  }, [isOpen]);

  const selectedOption = options.find((option) => option.value === value);

  const triggerClass =
    variant === 'pill'
      ? 'inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-3 py-1.5 text-xs font-medium text-neutral-700 transition hover:bg-neutral-50 cursor-pointer whitespace-nowrap'
      : 'inline-flex items-center gap-1 rounded-lg px-2 py-1 text-sm font-semibold text-neutral-900 transition hover:bg-neutral-100 cursor-pointer whitespace-nowrap';

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        aria-label={ariaLabel}
        aria-expanded={isOpen}
        onClick={() => setIsOpen((prev) => !prev)}
        className={triggerClass}
      >
        <span>{selectedOption?.label ?? String(value)}</span>
        <ChevronDown
          className={`h-3.5 w-3.5 text-neutral-400 transition-transform ${
            isOpen ? 'rotate-180' : ''
          }`}
        />
      </button>

      {isOpen && (
        <div
          className={`absolute top-full z-[60] mt-1.5 max-h-56 overflow-y-auto rounded-2xl border border-neutral-200/90 bg-white p-1.5 shadow-xl ${menuWidthClass} ${
            align === 'right' ? 'right-0' : 'left-0'
          }`}
        >
          {options.map((option) => {
            const isSelected = option.value === value;
            return (
              <button
                key={String(option.value)}
                type="button"
                disabled={option.disabled}
                onClick={() => {
                  onChange(option.value);
                  setIsOpen(false);
                }}
                className={`flex w-full items-center justify-between gap-2 rounded-xl px-2.5 py-1.5 text-left text-xs transition ${
                  isSelected
                    ? 'bg-neutral-950 font-semibold text-white'
                    : option.disabled
                      ? 'cursor-not-allowed text-neutral-300'
                      : 'text-neutral-700 hover:bg-neutral-100 cursor-pointer'
                }`}
              >
                <span className="truncate">{option.label}</span>
                {isSelected && <Check className="h-3.5 w-3.5 shrink-0" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}