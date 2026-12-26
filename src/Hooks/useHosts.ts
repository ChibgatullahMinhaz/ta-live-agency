import { useInfiniteQuery, useQuery, type InfiniteData } from "@tanstack/react-query";
import {
  getHostsByAgencyCode,
} from "../services/host.service";
import type { GetHostsResponse } from "../types/hostTypes";


export const useHostList = (agencyCode: string, status: string, page: number, limit: number) => {
  return useQuery<GetHostsResponse, Error>({
    queryKey: [status, agencyCode, page, limit],
    queryFn: () => getHostsByAgencyCode({ agencyId: agencyCode, status, page, limit }),
    staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 10,
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    retry: 2,
  });
};

export const useInfiniteHostList = (agencyCode: string, status: string, limit = 10) => {
  return useInfiniteQuery<GetHostsResponse, Error, InfiniteData<GetHostsResponse>, readonly unknown[], number>({
    queryKey: [status, agencyCode, "infinite", limit],
    initialPageParam: 1,
    queryFn: ({ pageParam }) =>
      getHostsByAgencyCode({
        agencyId: agencyCode,
        status,
        page: pageParam,
        limit,
      }),
    getNextPageParam: (lastPage) =>
      lastPage.meta.currentPage < lastPage.meta.totalPages
        ? lastPage.meta.currentPage + 1
        : undefined,
    enabled: Boolean(agencyCode),
    staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 10,
    refetchOnWindowFocus: false,
    retry: 2,
  });
};

