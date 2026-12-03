export interface AuthRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
}

export interface UserProfile {
  id: number;
  name: string;
  email: string;
  dailyCaloriesGoal: number;
  dailyProteinGoal: number;
  dailyFatGoal: number;
  dailyCarbsGoal: number;
  dailyWaterGoal: number;
  age?: number | null;
  gender?: string | null;
  weightKg?: number | null;
  heightCm?: number | null;
  activityMultiplier?: number | null;
  goal?: string | null;
}

export type Gender = 'M' | 'F';
export type GoalType = 'cut' | 'maintain' | 'bulk';

export interface CalculateProfileRequest {
  name: string;
  age: number;
  gender: Gender;
  weightKg: number;
  heightCm: number;
  activityMultiplier: number;
  goal: GoalType;
}

export interface DailyGoals {
  water: number;
  calories: number;
  protein: number;
  fat: number;
  carbs: number;
}

export interface CalculateProfileResponse {
  message: string;
  goalApplied: string;
  dailyGoals: DailyGoals;
}

export type MealTypeName = 'Breakfast' | 'Lunch' | 'Dinner' | 'Snack';

export interface MacroTotals {
  calories: number;
  protein: number;
  fat: number;
  carbs: number;
}

export type MealTypeValue = 0 | 1 | 2 | 3;

export interface CopyMealsRequest {
  fromDate: string;
  toDate: string;
  mealType?: MealTypeValue | null;
}

export interface MealLogItem {
  id: number;
  productId: number;
  productName: string;
  grams: number;
  calories: number;
  protein: number;
  fat: number;
  carbs: number;
  mealType: MealTypeName;
  time: string;
}

export interface DailyMealsResponse {
  date: string;
  consumed: MacroTotals;
  remaining: MacroTotals;
  meals: MealLogItem[];
}

export interface WaterLogItem {
  id: number;
  milliliters: number;
  time: string;
}

export interface DailyWaterResponse {
  date: string;
  goal: number;
  consumed: number;
  remaining: number;
  logs: WaterLogItem[];
}

export interface DailyAnalytics {
  date: string;
  calories: number;
  protein: number;
  fat: number;
  carbs: number;
  waterMl: number;
}

export interface AnalyticsSummary {
  daysCalculated: number;
  daysLogged: number;
  daysOnTarget: number;
  totalCalories: number;
  totalProtein: number;
  totalFat: number;
  totalCarbs: number;
  totalWaterMl: number;
  averageDailyCalories: number;
  averageDailyProtein: number;
  averageDailyFat: number;
  averageDailyCarbs: number;
  averageDailyWaterMl: number;
  proteinPercentage: number;
  fatPercentage: number;
  carbsPercentage: number;
  caloriesGoal: number;
  proteinGoal: number;
  fatGoal: number;
  carbsGoal: number;
  waterGoalMl: number;
  dailyBreakdown: DailyAnalytics[];
}

export interface ProductItem {
  id: number;
  name: string;
  calories: number;
  protein: number;
  fat: number;
  carbs: number;
  userId: number | null;
}

export interface ProductSearchItem {
  name: string;
  calories: number;
  protein: number;
  fat: number;
  carbs: number;
}

export interface CreateProductRequest {
  name: string;
  calories: number;
  protein: number;
  fat: number;
  carbs: number;
}

export interface CreateMealRequest {
  productId: number;
  grams: number;
  mealType: number;
  consumedAt?: string;
}

export interface UpdateGoalsRequest {
  dailyCaloriesGoal: number;
  dailyProteinGoal: number;
  dailyFatGoal: number;
  dailyCarbsGoal: number;
  dailyWaterGoal: number;
  name?: string;
}