import { useEffect, useRef, useState, type SyntheticEvent } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import type { UpdateGoalsRequest } from '../types/api';
import {
  calculateMacroSummary,
  DEFAULT_MACRO_RATIOS,
  distributeMacros,
  getMacroRatios,
  type MacroRatios,
} from '../utils/macros';

export function useProfileForm() {
  const { profile, refreshProfile } = useAuth();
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

  const macroRatiosRef = useRef<MacroRatios>(DEFAULT_MACRO_RATIOS);

  useEffect(() => {
    if (!profile) return;
    setName(profile.name ?? '');
    setCalories(String(Math.round(profile.dailyCaloriesGoal)));
    setProtein(String(Math.round(profile.dailyProteinGoal)));
    setCarbs(String(Math.round(profile.dailyCarbsGoal)));
    setFat(String(Math.round(profile.dailyFatGoal)));
    setWater(String(profile.dailyWaterGoal));
    macroRatiosRef.current = getMacroRatios(
      profile.dailyProteinGoal,
      profile.dailyCarbsGoal,
      profile.dailyFatGoal
    );
  }, [profile]);

  const numCalories = Number(calories);
  const numProtein = Number(protein);
  const numCarbs = Number(carbs);
  const numFat = Number(fat);
  const numWater = Number(water);

  const macroSummary = calculateMacroSummary(numProtein, numCarbs, numFat);

  const hasChanges = profile
    ? name.trim() !== (profile.name ?? '').trim() ||
      numCalories !== Math.round(profile.dailyCaloriesGoal) ||
      numProtein !== Math.round(profile.dailyProteinGoal) ||
      numCarbs !== Math.round(profile.dailyCarbsGoal) ||
      numFat !== Math.round(profile.dailyFatGoal) ||
      numWater !== profile.dailyWaterGoal
    : false;

  const handleNameChange = (value: string) => {
    setName(value);
    setSaved(false);
  };

  const handleWaterChange = (rawValue: string) => {
    const digits = rawValue.replace(/\D/g, '');
    if (!digits) {
      setWater('');
      setSaved(false);
      return;
    }

    const normalized = digits.replace(/^0+/, '') || '0';
    if (Number(normalized) > 20000) return;

    setWater(normalized);
    setSaved(false);
  };

  const handleCaloriesChange = (rawValue: string) => {
    const digits = rawValue.replace(/\D/g, '');
    if (!digits) {
      setCalories('');
      setProtein('');
      setCarbs('');
      setFat('');
      setSaved(false);
      return;
    }

    const normalized = digits.replace(/^0+/, '') || '0';
    const targetKcal = Number(normalized);
    if (targetKcal > 10000) return;

    const next = distributeMacros(targetKcal, macroRatiosRef.current);
    setCalories(normalized);
    setProtein(String(next.protein));
    setCarbs(String(next.carbs));
    setFat(String(next.fat));
    setSaved(false);
  };

  const handleMacroChange = (
    field: 'protein' | 'carbs' | 'fat',
    rawValue: string,
    max: number
  ) => {
    const digits = rawValue.replace(/\D/g, '');
    const nextValue = digits ? digits.replace(/^0+/, '') || '0' : '';
    if (nextValue && Number(nextValue) > max) return;

    const nextProteinStr = field === 'protein' ? nextValue : protein;
    const nextCarbsStr = field === 'carbs' ? nextValue : carbs;
    const nextFatStr = field === 'fat' ? nextValue : fat;

    if (field === 'protein') setProtein(nextValue);
    if (field === 'carbs') setCarbs(nextValue);
    if (field === 'fat') setFat(nextValue);

    if (!nextProteinStr && !nextCarbsStr && !nextFatStr) {
      setCalories('');
      setSaved(false);
      return;
    }

    const p = Number(nextProteinStr) || 0;
    const c = Number(nextCarbsStr) || 0;
    const f = Number(nextFatStr) || 0;
    const nextTotal = Math.round(p * 4 + c * 4 + f * 9);

    if (nextTotal > 0 && nextProteinStr !== '' && nextCarbsStr !== '' && nextFatStr !== '') {
      macroRatiosRef.current = getMacroRatios(p, c, f);
    }

    setCalories(String(nextTotal));
    setSaved(false);
  };

  const syncCaloriesToMacros = () => {
    setCalories(String(macroSummary.macroCalories));
    setSaved(false);
  };

  const handleSubmit = async (e: SyntheticEvent<HTMLFormElement>) => {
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

    if (!Number.isInteger(numWater) || numWater < 250 || numWater > 20000) {
      setError('Daily water goal must be between 250 and 20,000 ml.');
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
      queryClient.invalidateQueries({ queryKey: ['water'] });
      setSaved(true);
    } catch (err) {
      if (err instanceof AxiosError) {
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

  return {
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
  };
}