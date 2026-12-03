export interface MacroRatios {
  protein: number;
  carbs: number;
  fat: number;
}

export const DEFAULT_MACRO_RATIOS: MacroRatios = {
  protein: 0.3,
  carbs: 0.45,
  fat: 0.25,
};

export function getMacroRatios(protein: number, carbs: number, fat: number): MacroRatios {
  const total = protein * 4 + carbs * 4 + fat * 9;
  if (!Number.isFinite(total) || total <= 0) {
    return DEFAULT_MACRO_RATIOS;
  }
  return {
    protein: (protein * 4) / total,
    carbs: (carbs * 4) / total,
    fat: (fat * 9) / total,
  };
}

export function distributeMacros(targetKcal: number, ratios: MacroRatios) {
  if (targetKcal <= 0) {
    return { protein: 0, carbs: 0, fat: 0 };
  }

  if (ratios.carbs > 0) {
    const protein = Math.round((targetKcal * ratios.protein) / 4);
    const fat = Math.round((targetKcal * ratios.fat) / 9);
    const remaining = Math.max(0, targetKcal - protein * 4 - fat * 9);
    const carbs = Math.round(remaining / 4);
    return { protein, carbs, fat };
  }

  if (ratios.protein > 0) {
    const fat = Math.round((targetKcal * ratios.fat) / 9);
    const remaining = Math.max(0, targetKcal - fat * 9);
    const protein = Math.round(remaining / 4);
    return { protein, carbs: 0, fat };
  }

  return {
    protein: 0,
    carbs: 0,
    fat: Math.round(targetKcal / 9),
  };
}

export function calculateMacroSummary(protein: number, carbs: number, fat: number) {
  const isValid =
    Number.isFinite(protein) && Number.isFinite(carbs) && Number.isFinite(fat);
  const macroCalories = isValid
    ? Math.round(protein * 4 + carbs * 4 + fat * 9)
    : 0;

  if (macroCalories <= 0) {
    return { macroCalories: 0, proteinPct: 0, carbsPct: 0, fatPct: 0 };
  }

  const proteinPct = Math.round(((protein * 4) / macroCalories) * 100);
  const fatPct = Math.round(((fat * 9) / macroCalories) * 100);
  const carbsPct = Math.max(0, 100 - proteinPct - fatPct);

  return { macroCalories, proteinPct, carbsPct, fatPct };
}