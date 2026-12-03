import { RefreshCw } from 'lucide-react';

const GOAL_LABELS: Record<string, string> = {
  lose: 'Lose weight',
  maintain: 'Maintain',
  gain: 'Gain weight',
};

const GENDER_LABELS: Record<string, string> = {
  M: 'Male',
  F: 'Female',
};

const ACTIVITY_LABELS: Record<number, string> = {
  1.2: 'Sedentary',
  1.375: 'Lightly active',
  1.55: 'Moderately active',
  1.725: 'Very active',
  1.9: 'Extra active',
};

interface ProfileOverviewSectionProps {
  displayName: string;
  email: string;
  gender?: string | null;
  age?: number | null;
  heightCm?: number | null;
  weightKg?: number | null;
  activityMultiplier?: number | null;
  goal?: string | null;
  onRecalculate: () => void;
}

export default function ProfileOverviewSection({
  displayName,
  email,
  gender,
  age,
  heightCm,
  weightKg,
  activityMultiplier,
  goal,
  onRecalculate,
}: ProfileOverviewSectionProps) {
  const avatarLetter = (displayName.trim() || email || 'U')[0].toUpperCase();

  const bodyMetricBadges = [
    gender ? GENDER_LABELS[gender.toUpperCase()] ?? gender : null,
    age ? `${age} yrs` : null,
    heightCm ? `${heightCm} cm` : null,
    weightKg ? `${weightKg} kg` : null,
    activityMultiplier
      ? ACTIVITY_LABELS[activityMultiplier] ?? `Activity ${activityMultiplier}`
      : null,
    goal ? GOAL_LABELS[goal.toLowerCase()] ?? goal : null,
  ].filter(Boolean) as string[];

  return (
    <div className="space-y-4 pb-5 border-b border-neutral-100">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="w-12 h-12 rounded-full bg-neutral-950 text-white font-bold text-lg flex items-center justify-center shrink-0">
            {avatarLetter}
          </div>
          <div className="min-w-0">
            <p className="font-semibold text-neutral-950 truncate">{displayName}</p>
            <p className="text-sm text-neutral-500 truncate">{email}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={onRecalculate}
          title="Recalculate goals via onboarding"
          className="shrink-0 px-4 py-2.5 rounded-full border border-neutral-200 bg-white text-neutral-800 text-xs font-semibold hover:border-neutral-300 hover:bg-neutral-50 transition-colors inline-flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Recalculate</span>
        </button>
      </div>

      {bodyMetricBadges.length > 0 ? (
        <div className="flex flex-wrap items-center gap-2">
          {bodyMetricBadges.map((badge) => (
            <span
              key={badge}
              className="px-3 py-1 rounded-full bg-neutral-100 text-neutral-700 text-xs font-medium"
            >
              {badge}
            </span>
          ))}
        </div>
      ) : (
        <p className="text-xs text-neutral-400">
          No body metrics saved yet — use Recalculate to update your height, weight, and goal.
        </p>
      )}
    </div>
  );
}