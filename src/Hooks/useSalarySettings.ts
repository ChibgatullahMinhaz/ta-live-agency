import { useQuery } from '@tanstack/react-query';
import api from '../services/api.service';

const useSalarySettings = () => {
  return useQuery({
    queryKey: ['salarySettings', 'latestDay'],
    queryFn: async () => {
      const response = await api.get("/agency/latest-day-settings");

      return response.data?.data ?? 0;
    },
    staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 15,
    refetchOnWindowFocus: false,
    retry: 2,
  });
};

export default useSalarySettings;