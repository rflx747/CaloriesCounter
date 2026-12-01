import {
  useQuery,
  useMutation,
  useQueryClient,
  keepPreviousData,
} from '@tanstack/react-query';
import api from '../api/axios';
import type { DailyWaterResponse } from '../types/api';
import { buildConsumedAt } from '../utils/date';

export function useWater(selectedDate: string) {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ['water', selectedDate],
    queryFn: async () => {
      const response = await api.get<DailyWaterResponse>('/api/water', {
        params: { date: selectedDate },
      });
      return response.data;
    },
    placeholderData: keepPreviousData,
  });

  const addWaterMutation = useMutation({
    mutationFn: async (milliliters: number) => {
      await api.post('/api/water', {
        milliliters,
        consumedAt: buildConsumedAt(selectedDate),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['water', selectedDate] });
    },
  });

  const deleteWaterMutation = useMutation({
    mutationFn: async (id: number) => {
      await api.delete(`/api/water/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['water', selectedDate] });
    },
  });

  return {
    ...query,
    addWaterMutation,
    deleteWaterMutation,
  };
}