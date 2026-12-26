import { useQuery } from "@tanstack/react-query";
import { getHostPerformance } from "../services/host-performance.service";

export const useHostPerformance = (agencyId: string, date: string, page = 1, limit = 10, searchTerm = '') => {
  return useQuery({
    queryKey: ['hostPerformance', agencyId, date, page, searchTerm],
    queryFn: () => getHostPerformance(agencyId, date, page, limit, searchTerm),
    enabled: !!agencyId,
    staleTime: 1000 * 60 * 2,

  });
};