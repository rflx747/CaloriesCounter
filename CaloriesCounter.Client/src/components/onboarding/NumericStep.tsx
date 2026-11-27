import type { KeyboardEvent } from 'react';

interface NumericStepProps {
  title: string;
  subtitle: string;
  unit: string;
  value: string;
  min: number;
  max: number;
  step?: string;
  maxDecimals?: number;
  onChange: (value: string) => void;
}

export default function NumericStep({
  title,
  subtitle,
  unit,
  value,
  min,
  max,
  step,
  maxDecimals = 0,
  onChange,
}: NumericStepProps) {
  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    const blocked = ['e', 'E', '+', '-'];
    if (maxDecimals === 0) {
      blocked.push('.', ',');
    }
    if (blocked.includes(e.key)) {
      e.preventDefault();
    }
  };

  const handleChange = (raw: string) => {
    if (raw === '') {
      onChange('');
      return;
    }

    const pattern =
      maxDecimals > 0
        ? new RegExp(`^\\d{0,3}(\\.\\d{0,${maxDecimals}})?$`)
        : /^\d{0,3}$/;

    if (pattern.test(raw)) {
      onChange(raw);
    }
  };

  return (
    <div>
      <h1 className="text-3xl font-bold tracking-tight text-neutral-950">
        {title}
      </h1>
      <p className="text-neutral-500 text-sm mt-1.5 mb-8">{subtitle}</p>

      <div className="relative">
        <input
          type="number"
          min={min}
          max={max}
          step={step}
          value={value}
          onKeyDown={handleKeyDown}
          onChange={(e) => handleChange(e.target.value)}
          className="w-full text-center text-4xl font-bold tracking-tight py-6 px-4 rounded-2xl border border-neutral-200 bg-neutral-50/70 text-neutral-950 focus:outline-none focus:border-neutral-950 focus:bg-white transition"
        />
        <span className="block text-center text-xs font-medium text-neutral-400 mt-3">
          {unit}
        </span>
      </div>
    </div>
  );
}