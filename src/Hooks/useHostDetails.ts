
import { useQuery } from "@tanstack/react-query";
import type { HostApplication } from "../types/hostTypes";
import type { UserDetails } from "../types/UserDetails";
import api from "../services/api.service";

export interface HostDetailsData {
    application: HostApplication | null;
    user: UserDetails | null;
}


export const useHostDetails = (userId: string) => {
    return useQuery<HostDetailsData | null>({
        queryKey: ["hostDetails", userId],
        enabled: !!userId,
        queryFn: async () => {
            try {
                const { data } = await api.get("/host/agency/details", {
                    params: { userId },
                });
                return data.data;
            } catch (error) {
                console.error("Error fetching host details:", error);
                throw error;
            }
        },
        staleTime: 1000 * 60 * 5,
        refetchOnWindowFocus: false,
    });
};
