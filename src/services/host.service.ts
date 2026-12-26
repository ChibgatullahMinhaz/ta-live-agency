import type { HostApplication } from "../types/hostTypes";

import api from "./api.service";

export interface ApiResponse {
  success: boolean;
  message: string;
  data: {
    hostApp: HostApplication[];
  };
  meta: {
    currentPage: number;
    pageSize: number;
    totalItems: number;
    totalPages: number;
  };
}

//?? api service 
export const getHostsByAgencyCode = async ({
  agencyId,
  status,
  page,
  limit
}: {
  page: number;
  limit: number;
  agencyId: string;
  status: string;
}) => {
  try {

    const response = await api.get<ApiResponse>("/host/by/agency", {
      params: {
        page,
        limit,
        agencyId,
        status
      }
    });

    return {
      hostApp: response.data.data.hostApp,
      meta: response.data.meta
    };
  } catch (error: unknown) {
    const err = error as { response?: { data?: unknown }; message?: string };
    throw err.response?.data || err.message;
  }
};



