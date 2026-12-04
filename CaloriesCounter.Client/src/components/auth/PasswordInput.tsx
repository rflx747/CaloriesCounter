import { useState, type ReactNode } from 'react';
import { Eye, EyeOff } from 'lucide-react';

interface PasswordInputProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  ariaToggleLabel: string;
  rightSlot?: ReactNode;
}

export default function PasswordInput({
  label,
  value,
  onChange,
  ariaToggleLabel,
  rightSlot,
}: PasswordInputProps) {
  const [visible, setVisible] = useState(false);

  return (
    <div>
      <div className="flex items-center justify-between mb-1.5">
        <label className="block text-sm font-medium text-neutral-700">{label}</label>
        {rightSlot}
      </div>
      <div className="relative">
        <input
          type={visible ? 'text' : 'password'}
          required
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="••••••••"
          className="w-full px-4 py-3.5 pr-12 rounded-2xl border border-neutral-200 bg-neutral-50/70 text-neutral-950 placeholder:text-neutral-400 focus:outline-none focus:border-neutral-900 focus:bg-white transition"
        />
        <button
          type="button"
          onClick={() => setVisible((prev) => !prev)}
          className="absolute right-3.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-700 p-1 cursor-pointer"
          aria-label={ariaToggleLabel}
        >
          {visible ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
        </button>
      </div>
    </div>
  );
}