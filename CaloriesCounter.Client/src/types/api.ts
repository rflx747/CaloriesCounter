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