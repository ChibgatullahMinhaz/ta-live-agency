import { useState } from "react";
import { useAuth } from "../provider/useAuth";
import useSalarySettings from "./useSalarySettings";
import { useHostPerformance } from "./useHostPerformance";

export type HostPerformance = {
  userId: string;
  displayName?: string;
  displayId?: string;
  email?: string;
  photoUrl?: string;
  photoURL?: string;
  avatar?: string;
  profileImage?: string;
  selfieUrl?: string;
  idNumber?: string;
  agencyCode?: string;
  hostType?: string;
  stats?: {
    days?: number;
    totalMinutes?: number;
  };
  receiving?: number;
  bonus?: number;
  totalReward?: number;
  finalTotal?: number;
  user?: {
    displayName?: string;
    photoURL?: string;
    photoUrl?: string;
    selfieUrl?: string;
    avatar?: string;
    profileImage?: string;
  } | null;
};

type PerformanceMeta = {
  totalPages: number;
  totalItems: number;
};

type HostPerformanceResponse = {
  data?: HostPerformance[] | { data?: HostPerformance[]; hosts?: HostPerformance[] };
  hosts?: HostPerformance[];
  meta?: PerformanceMeta;
};

export const useHostInfo = () => {
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const limit = 15;
  const now = new Date();
  const yearNum = now.getUTCFullYear();
  const yearMonth = `${yearNum}-${now.getUTCMonth() + 1}`;
  const monthName = now.toLocaleString("default", { month: "short", timeZone: "UTC" });
  const { data: currentDayValue = 0 } = useSalarySettings();
  const query = useHostPerformance(
    user?.agencyId as string,
    yearMonth,
    currentPage,
    limit,
    searchTerm,
  );
  const response = query.data as HostPerformanceResponse | undefined;
  const responseData = response?.data;
  const hosts: HostPerformance[] = Array.isArray(responseData)
    ? responseData
    : responseData?.data || responseData?.hosts || response?.hosts || [];
  const meta: PerformanceMeta | undefined = response?.meta;

  const updateSearch = (value: string) => {
    setSearchTerm(value);
    setCurrentPage(1);
  };

  const changePage = (newPage: number) => {
    if (meta && newPage >= 1 && newPage <= meta.totalPages) {
      setCurrentPage(newPage);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return {
    changePage,
    currentDayValue,
    currentPage,
    hosts,
    isError: query.isError,
    isFetching: query.isFetching,
    isLoading: query.isLoading,
    limit,
    meta,
    monthName,
    searchTerm,
    updateSearch,
    yearNum,
  };
};