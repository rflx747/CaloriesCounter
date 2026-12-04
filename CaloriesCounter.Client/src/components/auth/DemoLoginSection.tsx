import { Loader2, Sparkles } from 'lucide-react';

interface DemoLoginSectionProps {
  loading: boolean;
  disabled: boolean;
  onClick: () => void;
}

export default function DemoLoginSection({ loading, disabled, onClick }: DemoLoginSectionProps) {
  return (
    <div className="mt-5">
      <div className="relative flex items-center justify-center mb-4">
        <div className="w-full border-t border-neutral-200" />
        <span className="bg-white px-3 text-xs font-medium text-neutral-400 uppercase tracking-wider">
          or
        </span>
        <div className="w-full border-t border-neutral-200" />
      </div>

      <button
        type="button"
        onClick={onClick}
        disabled={disabled}
        className="w-full py-3.5 rounded-full border border-neutral-200 bg-neutral-50 text-neutral-900 font-semibold text-sm hover:bg-neutral-100 active:scale-[0.99] disabled:opacity-50 transition cursor-pointer flex items-center justify-center gap-2"
      >
        {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
        Try Demo Account
      </button>
    </div>
  );
}