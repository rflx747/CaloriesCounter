import {
  Mars,
  Venus,
  TrendingDown,
  Minus,
  TrendingUp,
  type LucideIcon,
} from 'lucide-react';
import type { Gender, GoalType } from '../../types/api';

export interface SelectOption<T> {
  value: T;
  title: string;
  description?: string;
  icon?: LucideIcon;
}

export const TOTAL_STEPS = 6;

export const GENDER_OPTIONS: SelectOption<Gender>[] = [
  { value: 'M', title: 'Male', icon: Mars },
  { value: 'F', title: 'Female', icon: Venus },
];

export const ACTIVITY_OPTIONS: SelectOption<number>[] = [
  {
    value: 1.2,
    title: 'Sedentary',
    description: 'Little or no exercise, mostly desk work',
  },
  {
    value: 1.375,
    title: 'Lightly active',
    description: 'Light workouts or sports 1-3 days a week',
  },
  {
    value: 1.55,
    title: 'Moderately active',
    description: 'Moderate exercise 3-5 days a week',
  },
  {
    value: 1.725,
    title: 'Very active',
    description: 'Hard training or sports 6-7 days a week',
  },
  {
    value: 1.9,
    title: 'Extra active',
    description: 'Intense daily training or physical job',
  },
];

export const GOAL_OPTIONS: SelectOption<GoalType>[] = [
  {
    value: 'cut',
    title: 'Lose weight',
    description: 'Calorie deficit to reduce body fat steadily',
    icon: TrendingDown,
  },
  {
    value: 'maintain',
    title: 'Maintain weight',
    description: 'Keep your current weight and stay balanced',
    icon: Minus,
  },
  {
    value: 'bulk',
    title: 'Gain weight',
    description: 'Calorie surplus to build strength and muscle',
    icon: TrendingUp,
  },
];