import { Timestamp } from "firebase/firestore";

export interface HostApplication {
  country: string | undefined;
  gender: string | null | undefined;
  agencyCode: string;
  hostName: string;
  email: string;
  hostType: "Video" | "Audio" | string;
  idNumber: string;
  location: string;
  locationFlag: string;
  selfieUrl: string;
  status: "pending" | "approved" | "rejected" | string;
  submittedAt: Timestamp;
  userId: string;
  id: string;
  name: string;
  user?: {
    id: string;
    fullName?: string;
    email?: string;
    photoURL?: string;
    uid?: string;
    displayId?: string;
    displayName?: string;
    photoUrl?: string;
    country?: string;
    countryFlagEmoji?: string;
    gender?: string;
    bio?: string;
    balance?: number;
    followerCount?: number;
    followingCount?: number;
    totalReceived?: number;
    totalSent?: number;
  } | null;
  deviceId?: string;
  updatedAt?: Timestamp;
}

export interface PaginationMeta {
  currentPage: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;

}

export interface GetHostsResponse {
  hostApp: HostApplication[];
  meta: PaginationMeta;
}
