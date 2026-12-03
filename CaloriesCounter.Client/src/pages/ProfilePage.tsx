import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Check, Loader2, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import ProfileOverviewSection from '../components/profile/ProfileOverviewSection';
import { useProfileForm } from '../hooks/useProfileForm';

const INPUT_CLASS =
  'w-full rounded-2xl border border-neutral-200 bg-neutral-50/60 px-4 py-3 text-neutral-900 font-medium focus:bg-white focus:border-neutral-400 focus:outline-none transition-colors';

const LABEL_CLASS =
  'block text-xs font-semibold uppercase tracking-wider text-neutral-500 mb-1.5';

export default function ProfilePage() {
  const { profile, logout } = useAuth();
  const navigate = useNavigate();
  const {
    name,
    calories,
    protein,
    carbs,
    fat,
    water,
    numCalories,
    macroSummary,
    hasChanges,
    saving,
    error,
    saved,
    handleNameChange,
    handleWaterChange,
    handleCaloriesChange,
    handleMacroChange,
    syncCaloriesToMacros,
    handleSubmit,
  } = useProfileForm();

  if (!profile) return null;

  const { macroCalories, proteinPct, carbsPct, fatPct } = macroSummary;

  return (
    <div className="min-h-screen bg-neutral-50 text-neutral-900">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-5">
        <header className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => navigate('/')}
              aria-label="Back to dashboard"
              title="Back to dashboard"
              className="w-10 h-10 rounded-full bg-white border border-neutral-200 text-neutral-700 hover:border-neutral-300 hover:text-neutral-950 flex items-center justify-center transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
                Account
              </p>
              <h1 className="text-2xl font-bold tracking-tight text-neutral-950">
                Profile
              </h1>
            </div>
          </div>

          <button
            type="button"
            onClick={logout}
            aria-label="Log out"
            title="Log out"
            className="w-10 h-10 rounded-full bg-white border border-neutral-200 text-neutral-700 hover:border-neutral-300 hover:text-neutral-950 flex items-center justify-center transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </header>

        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-3xl border border-neutral-200/80 shadow-sm p-6 sm:p-7 space-y-6"
        >
          <ProfileOverviewSection
            displayName={name.trim() || profile.name}
            email={profile.email}
            gender={profile.gender}
            age={profile.age}
            heightCm={profile.heightCm}
            weightKg={profile.weightKg}
            activityMultiplier={profile.activityMultiplier}
            goal={profile.goal}
            onRecalculate={() => navigate('/onboarding')}
          />

          <div className="space-y-4">
            <div>
              <label className={LABEL_CLASS}>Display Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => handleNameChange(e.target.value)}
                maxLength={30}
                className={INPUT_CLASS}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={LABEL_CLASS}>Daily Calories (kcal)</label>
                <input
                  type="text"
                  inputMode="numeric"
                  value={calories}
                  onChange={(e) => handleCaloriesChange(e.target.value)}
                  className={INPUT_CLASS}
                />
              </div>

              <div>
                <label className={LABEL_CLASS}>Daily Water (ml)</label>
                <input
                  type="text"
                  inputMode="numeric"
                  value={water}
                  onChange={(e) => handleWaterChange(e.target.value)}
                  className={INPUT_CLASS}
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className={LABEL_CLASS}>Protein (g)</label>
                <input
                  type="text"
                  inputMode="numeric"
                  value={protein}
                  onChange={(e) => handleMacroChange('protein', e.target.value, 1000)}
                  className={INPUT_CLASS}
                />
              </div>

              <div>
                <label className={LABEL_CLASS}>Carbs (g)</label>
                <input
                  type="text"
                  inputMode="numeric"
                  value={carbs}
                  onChange={(e) => handleMacroChange('carbs', e.target.value, 1500)}
                  className={INPUT_CLASS}
                />
              </div>

              <div>
                <label className={LABEL_CLASS}>Fat (g)</label>
                <input
                  type="text"
                  inputMode="numeric"
                  value={fat}
                  onChange={(e) => handleMacroChange('fat', e.target.value, 500)}
                  className={INPUT_CLASS}
                />
              </div>
            </div>

            {macroCalories > 0 && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-neutral-50 px-4 py-2.5 text-xs text-neutral-500">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span>
                    Macro total: <strong className="text-neutral-800">{macroCalories} kcal</strong>
                  </span>
                  <span className="text-neutral-300">·</span>
                  <span>
                    <strong className="text-rose-400">{proteinPct}%</strong> P
                    {' · '}
                    <strong className="text-cyan-500">{carbsPct}%</strong> C
                    {' · '}
                    <strong className="text-purple-500">{fatPct}%</strong> F
                  </span>
                </div>
                {Math.abs(macroCalories - numCalories) > 4 && (
                  <button
                    type="button"
                    onClick={syncCaloriesToMacros}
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
            className="w-full py-3.5 rounded-full bg-neutral-950 text-white font-semibold hover:bg-neutral-800 active:scale-[0.99] disabled:opacity-40 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            {saving && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>{saving ? 'Saving...' : 'Save changes'}</span>
          </button>
        </form>
      </div>
    </div>
  );
}