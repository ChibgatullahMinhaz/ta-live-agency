import api from "./api.service";

export const getHostPerformance = async (
  agencyId: string,
  date: string,
  page: number,
  limit: number,
  searchTerm: string,
) => {
  const response = await api.get(
    `/agency/host-report/${agencyId}/performance`,
    { params: { date, page, limit, searchTerm } },
  );

  return response.data;
};