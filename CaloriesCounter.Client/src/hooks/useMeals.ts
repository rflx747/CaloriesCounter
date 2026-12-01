import {
  useQuery,
  useMutation,
  useQueryClient,
  keepPreviousData,
} from '@tanstack/react-query';
import api from '../api/axios';
import type {
  CopyMealsRequest,
  CreateMealRequest,
  DailyMealsResponse,
  MealTypeName,
  MealTypeValue,
} from '../types/api';
import { buildConsumedAt } from '../utils/date';

const MEAL_TYPE_TO_VALUE: Record<MealTypeName, MealTypeValue> = {
  Breakfast: 0,
  Lunch: 1,
  Dinner: 2,
  Snack: 3,
};

export interface CopyMealsInput {
  fromDate: string;
  mealType: MealTypeName | null;
}

export interface CreateMealInput {
  productId: number;
  grams: number;
  mealType: MealTypeName;
}

export interface UpdateMealInput {
  id: number;
  productId: number;
  grams: number;
  mealType: MealTypeName;
}

export function useMeals(selectedDate: string) {
  const queryClient = useQueryClient();
  const queryKey = ['meals', selectedDate] as const;

  const query = useQuery({
    queryKey,
    queryFn: async () => {
      const response = await api.get<DailyMealsResponse>('/api/meals', {
        params: { date: selectedDate },
      });
      return response.data;
    },
    placeholderData: keepPreviousData,
  });

  const createMutation = useMutation({
    mutationFn: async ({ productId, grams, mealType }: CreateMealInput) => {
      const payload: CreateMealRequest = {
        productId,
        grams,
        mealType: MEAL_TYPE_TO_VALUE[mealType],
        consumedAt: buildConsumedAt(selectedDate),
      };
      const response = await api.post('/api/meals', payload);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['meals'] });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, productId, grams, mealType }: UpdateMealInput) => {
      const payload: CreateMealRequest = {
        productId,
        grams,
        mealType: MEAL_TYPE_TO_VALUE[mealType],
      };
      const response = await api.put(`/api/meals/${id}`, payload);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['meals'] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (mealId: number) => {
      await api.delete(`/api/meals/${mealId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey });
    },
  });

  const copyMutation = useMutation({
    mutationFn: async ({ fromDate, mealType }: CopyMealsInput) => {
      const payload: CopyMealsRequest = {
        fromDate,
        toDate: selectedDate,
        mealType: mealType !== null ? MEAL_TYPE_TO_VALUE[mealType] : null,
      };
      const response = await api.post('/api/meals/copy', payload);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey });
    },
  });

  return {
    data: query.data,
    isLoading: query.isLoading,
    isFetching: query.isFetching,
    error: query.error,
    refetch: query.refetch,
    createMeal: createMutation.mutateAsync,
    isCreatingMeal: createMutation.isPending,
    updateMeal: updateMutation.mutateAsync,
    isUpdatingMeal: updateMutation.isPending,
    deleteMeal: deleteMutation.mutateAsync,
    deletingId: deleteMutation.isPending ? deleteMutation.variables : null,
    copyMeals: copyMutation.mutateAsync,
    isCopying: copyMutation.isPending,
  };
}