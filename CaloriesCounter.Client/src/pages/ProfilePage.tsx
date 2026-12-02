import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { ArrowLeft, Check, Loader2, LogOut, RefreshCw } from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import type { UpdateGoalsRequest } from '../types/api';

const GOAL_LABELS: Record<string, string> = {
  cut: 'Lose weight',
  maintain: 'Maintain',
  bulk: 'Gain weight',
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

export default function ProfilePage() {
  const { profile, logout, refreshProfile } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [name, setName] = useState('');
  const [calories, setCalories] = useState('');
  const [protein, setProtein] = useState('');
  const [carbs, setCarbs] = useState('');
  const [fat, setFat] = useState('');
  const [water, setWater] = useState('');

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!profile) return;
    setName(profile.name ?? '');
    setCalories(String(Math.round(profile.dailyCaloriesGoal)));
    setProtein(String(Math.round(profile.dailyProteinGoal)));
    setCarbs(String(Math.round(profile.dailyCarbsGoal)));
    setFat(String(Math.round(profile.dailyFatGoal)));
    setWater(String(Math.round(profile.dailyWaterGoal)));
  }, [profile]);

  if (!profile) return null;

  const numCalories = Number(calories);
  const numProtein = Number(protein);
  const numCarbs = Number(carbs);
  const numFat = Number(fat);
  const numWater = Number(water);

  const macroCalories =
    Number.isFinite(numProtein) && Number.isFinite(numCarbs) && Number.isFinite(numFat)
      ? Math.round(numProtein * 4 + numCarbs * 4 + numFat * 9)
      : 0;

  const hasChanges =
    name.trim() !== (profile.name ?? '').trim() ||
    numCalories !== Math.round(profile.dailyCaloriesGoal) ||
    numProtein !== Math.round(profile.dailyProteinGoal) ||
    numCarbs !== Math.round(profile.dailyCarbsGoal) ||
    numFat !== Math.round(profile.dailyFatGoal) ||
    numWater !== Math.round(profile.dailyWaterGoal);

  const bodyMetricBadges = [
    profile.gender ? (GENDER_LABELS[profile.gender.toUpperCase()] ?? profile.gender) : null,
    profile.age ? `${profile.age} y/o` : null,
    profile.heightCm ? `${profile.heightCm} cm` : null,
    profile.weightKg ? `${profile.weightKg} kg` : null,
    profile.activityMultiplier ? (ACTIVITY_LABELS[profile.activityMultiplier] ?? `Activity ×${profile.activityMultiplier}`) : null,
    profile.goal ? (GOAL_LABELS[profile.goal.toLowerCase()] ?? profile.goal) : null,
  ].filter(Boolean) as string[];
  
  const handleNumericChange = (
    rawValue: string,
    max: number,
    setter: (value: string) => void
  ) => {
    const digits = rawValue.replace(/\D/g, '');
    if (digits === '') {
      setter('');
      setSaved(false);
      return;
    }

    const normalized = digits.replace(/^0+/, '') || '0';
    if (Number(normalized) > max) return;

    setter(normalized);
    setSaved(false);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaved(false);

    const trimmedName = name.trim();
    if (trimmedName.length < 2 || trimmedName.length > 30) {
      setError('Name must be between 2 and 30 characters.');
      return;
    }
    if (!Number.isFinite(numCalories) || numCalories < 500 || numCalories > 10000) {
      setError('Daily calories must be between 500 and 10,000 kcal.');
      return;
    }
    if (
      !Number.isFinite(numProtein) || numProtein < 1 || numProtein > 1000 ||
      !Number.isFinite(numCarbs) || numCarbs < 1 || numCarbs > 1500 ||
      !Number.isFinite(numFat) || numFat < 1 || numFat > 500
    ) {
      setError('Macros must be positive and within realistic limits.');
      return;
    }
    if (!Number.isInteger(numWater) || numWater < 250 || numWater > 10000) {
      setError('Daily water goal must be between 250 and 10,000 ml.');
      return;
    }

    const payload: UpdateGoalsRequest = {
      name: trimmedName,
      dailyCaloriesGoal: Math.round(numCalories),
      dailyProteinGoal: Math.round(numProtein),
      dailyCarbsGoal: Math.round(numCarbs),
      dailyFatGoal: Math.round(numFat),
      dailyWaterGoal: numWater,
    };

    setSaving(true);
    try {
      await api.put('/api/profile', payload);
      await refreshProfile();
      await queryClient.invalidateQueries({ queryKey: ['water'] });
      setSaved(true);
    } catch (err) {
      if (axios.isAxiosError(err)) {
        const errors = err.response?.data?.errors;
        if (errors && typeof errors === 'object') {
          const firstMessage = Object.values(errors).flat()[0];
          setError(typeof firstMessage === 'string' ? firstMessage : 'Validation error.');
        } else {
          setError(err.response?.data?.message || 'Failed to update profile.');
        }
      } else {
        setError('Unable to connect to the server.');
      }
    } finally {
      setSaving(false);
    }
  };

  const avatarLetter = (name.trim() || profile.email || 'U')[0].toUpperCase();

  return (
    <div className="min-h-screen bg-neutral-50 text-neutral-900">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-5">
        <header className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => navigate('/')}
              aria-label="Back to dashboard"
              title="Back to Dashboard"
              className="w-10 h-10 rounded-full bg-white border border-neutral-200 text-neutral-700 hover:border-neutral-300 hover:text-neutral-950 flex items-center justify-center transition cursor-pointer shadow-xs"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
                Account Settings
              </p>
              <h1 className="text-2xl font-bold tracking-tight text-neutral-950">
                Profile & Goals
              </h1>
            </div>
          </div>

          <button
            type="button"
            onClick={logout}
            aria-label="Log out"
            title="Log out"
            className="w-10 h-10 rounded-full bg-white border border-neutral-200 text-neutral-700 hover:border-neutral-300 hover:text-neutral-950 flex items-center justify-center transition cursor-pointer shadow-xs"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </header>

        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-3xl border border-neutral-200/80 p-6 shadow-xs space-y-5"
        >
          <div className="space-y-4 pb-5 border-b border-neutral-100">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-4 min-w-0">
                <div className="w-12 h-12 rounded-full bg-neutral-950 text-white font-bold text-lg flex items-center justify-center shrink-0">
                  {avatarLetter}
                </div>
                <div className="min-w-0">
                  <p className="font-semibold text-neutral-950 truncate">
                    {name.trim() || profile.name}
                  </p>
                  <p className="text-sm text-neutral-500 truncate">{profile.email}</p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => navigate('/onboarding')}
                title="Recalculate goals via onboarding"
                className="shrink-0 px-4 py-2.5 rounded-full border border-neutral-200 bg-white text-neutral-900 text-sm font-semibold hover:border-neutral-300 hover:bg-neutral-50 transition cursor-pointer inline-flex items-center gap-2"
              >
                <RefreshCw className="w-4 h-4" />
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
                Body metrics aren&apos;t saved yet — use Recalculate to update your height, weight, and goal.
              </p>
            )}
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-500 mb-1.5">
                Display name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setSaved(false);
                }}
                maxLength={30}
                className="w-full rounded-2xl border border-neutral-200 bg-neutral-50/60 px-4 py-3 text-neutral-900 font-medium focus:bg-white focus:border-neutral-950 focus:outline-none transition"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-500 mb-1.5">
                  Daily calories (kcal)
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  value={calories}
                  onChange={(e) => handleNumericChange(e.target.value, 10000, setCalories)}
                  className="w-full rounded-2xl border border-neutral-200 bg-neutral-50/60 px-4 py-3 text-neutral-900 font-medium focus:bg-white focus:border-neutral-950 focus:outline-none transition"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-500 mb-1.5">
                  Daily water (ml)
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  value={water}
                  onChange={(e) => handleNumericChange(e.target.value, 10000, setWater)}
                  className="w-full rounded-2xl border border-neutral-200 bg-neutral-50/60 px-4 py-3 text-neutral-900 font-medium focus:bg-white focus:border-neutral-950 focus:outline-none transition"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-500 mb-1.5">
                  Protein (g)
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  value={protein}
                  onChange={(e) => handleNumericChange(e.target.value, 1000, setProtein)}
                  className="w-full rounded-2xl border border-neutral-200 bg-neutral-50/60 px-4 py-3 text-neutral-900 font-medium focus:bg-white focus:border-neutral-950 focus:outline-none transition"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-500 mb-1.5">
                  Carbs (g)
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  value={carbs}
                  onChange={(e) => handleNumericChange(e.target.value, 1500, setCarbs)}
                  className="w-full rounded-2xl border border-neutral-200 bg-neutral-50/60 px-4 py-3 text-neutral-900 font-medium focus:bg-white focus:border-neutral-950 focus:outline-none transition"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-500 mb-1.5">
                  Fat (g)
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  value={fat}
                  onChange={(e) => handleNumericChange(e.target.value, 500, setFat)}
                  className="w-full rounded-2xl border border-neutral-200 bg-neutral-50/60 px-4 py-3 text-neutral-900 font-medium focus:bg-white focus:border-neutral-950 focus:outline-none transition"
                />
              </div>
            </div>

            {macroCalories > 0 && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-neutral-50 px-4 py-2.5 text-xs text-neutral-500">
                <span>
                  Macros total: <strong className="text-neutral-800">{macroCalories} kcal</strong>
                </span>
                {Math.abs(macroCalories - numCalories) >= 5 && (
                  <button
                    type="button"
                    onClick={() => {
                      setCalories(String(macroCalories));
                      setSaved(false);
                    }}
                    className="font-semibold text-neutral-900 underline underline-offset-2 hover:text-neutral-700 cursor-pointer"
                  >
                    Sync calories to {macroCalories} kcal
                  </button>
                )}
              </div>
            )}
          </div>

          {error && (
            <div className="p-3.5 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-sm font-medium">
              {error}
            </div>
          )}

          {saved && (
            <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm font-medium flex items-center gap-2">
              <Check className="w-4 h-4 shrink-0" />
              <span>Profile and daily goals updated.</span>
            </div>
          )}

          <button
            type="submit"
            disabled={!hasChanges || saving}
            className="w-full py-3.5 rounded-full bg-neutral-950 text-white font-semibold hover:bg-neutral-800 active:scale-[0.99] disabled:opacity-40 disabled:pointer-events-none transition cursor-pointer flex items-center justify-center gap-2"
          >
            {saving && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>{saving ? 'Saving...' : 'Save changes'}</span>
          </button>
        </form>
      </div>
    </div>
  );
}