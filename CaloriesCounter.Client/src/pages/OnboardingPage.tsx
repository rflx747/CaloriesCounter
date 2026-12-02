import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AxiosError } from 'axios';
import { ArrowLeft, Loader2, LogOut, X } from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import type {
  CalculateProfileRequest,
  CalculateProfileResponse,
  DailyGoals,
  Gender,
  GoalType,
} from '../types/api';
import {
  ACTIVITY_OPTIONS,
  GENDER_OPTIONS,
  GOAL_OPTIONS,
  TOTAL_STEPS,
} from '../components/onboarding/constants';
import TextStep from '../components/onboarding/TextStep';
import SelectionStep from '../components/onboarding/SelectionStep';
import NumericStep from '../components/onboarding/NumericStep';
import PlanResult from '../components/onboarding/PlanResult';

export default function OnboardingPage() {
  const { profile, needsOnboarding, refreshProfile, logout } = useAuth();
  const navigate = useNavigate();

  const normalizedGoal = profile?.goal?.toLowerCase();
  const initialGoal: GoalType | null =
    normalizedGoal === 'cut' || normalizedGoal === 'maintain' || normalizedGoal === 'bulk'
      ? normalizedGoal
      : null;
  const initialGender: Gender | null =
    profile?.gender?.toUpperCase() === 'M'
      ? 'M'
      : profile?.gender?.toUpperCase() === 'F'
        ? 'F'
        : null;

  const [step, setStep] = useState(1);

  const [name, setName] = useState(profile?.name ?? '');
  const [gender, setGender] = useState<Gender | null>(initialGender);
  const [age, setAge] = useState(profile?.age ? String(profile.age) : '20');
  const [heightCm, setHeightCm] = useState(profile?.heightCm ? String(profile.heightCm) : '175');
  const [weightKg, setWeightKg] = useState(profile?.weightKg ? String(profile.weightKg) : '70');
  const [activityMultiplier, setActivityMultiplier] = useState<number | null>(
    profile?.activityMultiplier ?? 1.55
  );
  const [goal, setGoal] = useState<GoalType | null>(initialGoal);

  const [calculating, setCalculating] = useState(false);
  const [dailyGoals, setDailyGoals] = useState<DailyGoals | null>(null);
  const [error, setError] = useState<string | null>(null);

  const trimmedName = name.trim();
  const ageNum = Number(age);
  const heightNum = Number(heightCm);
  const weightNum = Number(weightKg);

  const isStepValid = (): boolean => {
    switch (step) {
      case 1:
        return trimmedName.length >= 2 && trimmedName.length <= 30;
      case 2:
        return gender !== null;
      case 3:
        return Number.isInteger(ageNum) && ageNum >= 14 && ageNum <= 100;
      case 4:
        return !Number.isNaN(heightNum) && heightNum >= 100 && heightNum <= 250;
      case 5:
        return !Number.isNaN(weightNum) && weightNum >= 30 && weightNum <= 300;
      case 6:
        return activityMultiplier !== null;
      case 7:
        return goal !== null;
      default:
        return false;
    }
  };

  const handleBack = () => {
    setError(null);
    if (step === 1 && !needsOnboarding) {
      navigate('/profile');
      return;
    }
    if (step > 1) {
      setStep((prev) => prev - 1);
    }
  };

  const handleNext = async () => {
    if (!isStepValid()) return;
    setError(null);

    if (step < TOTAL_STEPS) {
      setStep((prev) => prev + 1);
      return;
    }

    if (!gender || !activityMultiplier || !goal) return;

    const payload: CalculateProfileRequest = {
      name: trimmedName,
      age: ageNum,
      gender,
      weightKg: weightNum,
      heightCm: heightNum,
      activityMultiplier,
      goal,
    };

    setCalculating(true);
    try {
      const { data } = await api.post<CalculateProfileResponse>(
        '/api/profile/calculate',
        payload
      );
      const updatedProfile = await refreshProfile();
      setDailyGoals({
        calories: data?.dailyGoals?.calories ?? updatedProfile.dailyCaloriesGoal,
        protein: data?.dailyGoals?.protein ?? updatedProfile.dailyProteinGoal,
        carbs: data?.dailyGoals?.carbs ?? updatedProfile.dailyCarbsGoal,
        fat: data?.dailyGoals?.fat ?? updatedProfile.dailyFatGoal,
        water: data?.dailyGoals?.water ?? updatedProfile.dailyWaterGoal,
      });
    } catch (err) {
      if (err instanceof AxiosError) {
        const errors = err.response?.data?.errors;
        if (errors && typeof errors === 'object') {
          const firstMessage = Object.values(errors).flat()[0];
          setError(typeof firstMessage === 'string' ? firstMessage : 'Validation error.');
        } else {
          setError('Failed to calculate your plan. Please check your inputs.');
        }
      } else {
        setError('Unable to connect to the server.');
      }
    } finally {
      setCalculating(false);
    }
  };

  if (calculating) {
    return (
      <div className="min-h-screen bg-neutral-50 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white rounded-3xl border border-neutral-200/80 shadow-sm p-10 text-center">
          <div className="w-14 h-14 rounded-2xl bg-neutral-950 text-white flex items-center justify-center mx-auto mb-6">
            <Loader2 className="w-7 h-7 animate-spin" />
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-neutral-950">
            Creating your plan...
          </h2>
          <p className="text-neutral-500 text-sm mt-2">
            Calculating your daily calorie and macro targets.
          </p>
        </div>
      </div>
    );
  }

  if (dailyGoals) {
    return (
      <PlanResult
        dailyGoals={dailyGoals}
        onContinue={() => navigate('/', { replace: true })}
      />
    );
  }

  const progressPercent = (step / TOTAL_STEPS) * 100;

  return (
    <div className="min-h-screen bg-neutral-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-3xl border border-neutral-200/80 shadow-sm p-8 flex flex-col justify-between min-h-[580px]">
        <div>
          <div className="flex items-center gap-3 mb-8">
            <button
              type="button"
              onClick={handleBack}
              disabled={step === 1 && needsOnboarding}
              title={step === 1 && !needsOnboarding ? 'Back to Profile' : 'Previous step'}
              className="w-10 h-10 rounded-full bg-neutral-100 flex items-center justify-center text-neutral-900 hover:bg-neutral-200 disabled:opacity-0 disabled:pointer-events-none transition cursor-pointer shrink-0"
              aria-label="Previous step"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>

            <div className="flex-1 h-1.5 bg-neutral-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-neutral-950 rounded-full transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>

            {needsOnboarding ? (
            <button
              type="button"
              onClick={logout}
              title="Log out"
              aria-label="Log out"
              className="w-10 h-10 rounded-full text-neutral-400 hover:text-neutral-900 hover:bg-neutral-100 flex items-center justify-center transition cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => navigate('/profile')}
              title="Cancel"
              aria-label="Cancel"
              className="w-10 h-10 rounded-full text-neutral-400 hover:text-neutral-900 hover:bg-neutral-100 flex items-center justify-center transition cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
              
          </div>
          {step === 1 && (
            <TextStep
              title="What's your name?"
              subtitle="We'll use this to personalize your dashboard."
              placeholder="Your name"
              value={name}
              onChange={setName}
              onEnter={handleNext}
            />
          )}

          {step === 2 && (
            <SelectionStep
              title="Choose your Gender"
              subtitle="Used to accurately calculate your basal metabolic rate."
              options={GENDER_OPTIONS}
              selectedValue={gender}
              onSelect={setGender}
            />
          )}

          {step === 3 && (
            <NumericStep
              title="How old are you?"
              subtitle="Enter your age in full years (14-100)."
              unit="years"
              value={age}
              min={14}
              max={100}
              onChange={setAge}
            />
          )}

          {step === 4 && (
            <NumericStep
              title="What's your height?"
              subtitle="Enter your height in centimeters (100-250 cm)."
              unit="cm"
              value={heightCm}
              min={100}
              max={250}
              onChange={setHeightCm}
            />
          )}

          {step === 5 && (
            <NumericStep
              title="What's your weight?"
              subtitle="Enter your current body weight in kilograms (30-300 kg)."
              unit="kg"
              value={weightKg}
              min={30}
              max={300}
              step="0.5"
              maxDecimals={1}
              onChange={setWeightKg}
            />
          )}

          {step === 6 && (
            <SelectionStep
              title="Activity level"
              subtitle="Pick the option that best matches your typical week."
              options={ACTIVITY_OPTIONS}
              selectedValue={activityMultiplier}
              onSelect={setActivityMultiplier}
              compact
            />
          )}

          {step === 7 && (
            <SelectionStep
              title="What is your goal?"
              subtitle="We'll adjust your daily calorie and protein targets accordingly."
              options={GOAL_OPTIONS}
              selectedValue={goal}
              onSelect={setGoal}
            />
          )}
        </div>

        <div className="mt-8">
          {error && (
            <div className="p-3.5 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-sm font-medium mb-3">
              {error}
            </div>
          )}

          <button
            type="button"
            disabled={!isStepValid()}
            onClick={handleNext}
            className="w-full py-4 rounded-full bg-neutral-950 text-white font-semibold text-base hover:bg-neutral-800 active:scale-[0.99] disabled:opacity-35 disabled:pointer-events-none transition cursor-pointer"
          >
            {step === TOTAL_STEPS ? 'Calculate my plan' : 'Continue'}
          </button>
        </div>
      </div>
    </div>
  );
}