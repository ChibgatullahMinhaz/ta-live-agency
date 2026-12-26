import { useQuery } from "@tanstack/react-query";
import api from "../services/api.service";
import { useAuth } from "../provider/useAuth";

export type TimestampLike =
  | { _seconds?: number; toDate?: () => Date }
  | string
  | Date;

export type AddOnItem = {
  id: string;
  name: string;
  imageUrl: string;
  expiresAt: TimestampLike;
  originalCategory?: string;
};

export type UserData = {
  uid: string;
  email: string;
  displayId?: string;
  displayName?: string;
  photoUrl?: string;
  balance?: number;
  diamonds?: number;
  bio?: string;
  country?: string;
  countryFlagEmoji?: string;
  dob?: TimestampLike;
  lastLogin?: TimestampLike;
  followerCount?: number;
  followingCount?: number;
  gender?: string;
  todaysRevenue?: number;
  winHistory?: number[];
  agencyId?: string;
  day: number;
  time: number;
  activeAddOns?: {
    Frame?: AddOnItem;
    Entry?: AddOnItem;
    VIP?: AddOnItem;
    Level?: AddOnItem;
    Tags?: AddOnItem;
    [key: string]: AddOnItem | undefined;
  };
};

export type AgencyData = {
  uid: string;
  name: string;
  email: string;
  agencyId: string;
  role: string;
  balance?: number;
  logoUrl?: string;
  createdAt?: TimestampLike;
};

interface CombinedProfileResponse {
  userProfile: UserData | null;
  agencyProfile: AgencyData | null;
}

export const useCombinedProfile = () => {
  const { user: authUser } = useAuth();
  const email = authUser?.email;

  return useQuery<CombinedProfileResponse | null>({
    queryKey: ["combinedProfile", email],
    enabled: !!email,
    queryFn: async () => {
      try {
        const { data } = await api.get("/agency/profile", {
          params: { email },
        });
        return data.data;
      } catch (error) {
        console.error("Error fetching combined profile:", error);
        throw error;
      }
    },
    staleTime: 1000 * 60 * 10,
    gcTime: 1000 * 60 * 30,
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    retry: 2,
  });
};