import api from "./api.service";

export const getSalaryReport = async (params: {
    agencyId: string;
    date: string;
    searchTerm: string;
    page: number;
    limit: number;
}) => {
    const res = await api.get('/agency/salary-report', { params });
    return res.data;
};