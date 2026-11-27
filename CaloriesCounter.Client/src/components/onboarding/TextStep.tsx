import type { KeyboardEvent } from 'react';

interface TextStepProps {
  title: string;
  subtitle: string;
  placeholder: string;
  value: string;
  maxLength?: number;
  onChange: (value: string) => void;
  onEnter?: () => void;
}

export default function TextStep({
  title,
  subtitle,
  placeholder,
  value,
  maxLength = 30,
  onChange,
  onEnter,
}: TextStepProps) {
  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && onEnter) {
      e.preventDefault();
      onEnter();
    }
  };

  return (
    <div>
      <h1 className="text-3xl font-bold tracking-tight text-neutral-950">
        {title}
      </h1>
      <p className="text-neutral-500 text-sm mt-1.5 mb-8">{subtitle}</p>

      <div>
        <input
          type="text"
          autoFocus
          maxLength={maxLength}
          placeholder={placeholder}
          value={value}
          onKeyDown={handleKeyDown}
          onChange={(e) => onChange(e.target.value)}
          className="w-full text-center text-3xl font-bold tracking-tight py-6 px-4 rounded-2xl border border-neutral-200 bg-neutral-50/70 text-neutral-950 placeholder:text-neutral-300 focus:outline-none focus:border-neutral-950 focus:bg-white transition"
        />
        <span className="block text-center text-xs font-medium text-neutral-400 mt-3">
          2-30 characters
        </span>
      </div>
    </div>
  );
}