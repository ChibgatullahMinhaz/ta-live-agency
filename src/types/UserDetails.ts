
import { Timestamp } from "firebase/firestore";

export interface UserDetails {
  balance: number; 
  bio: string;
  country: string;
  countryFlagEmoji: string;
  createdAt: Timestamp;
  currentRoomId: string | null;
  displayId: string;
  displayName: string;
  dob: Timestamp | null;
  email: string;
  followerCount: number;
  followingCount: number;
  gender: 'Male' | 'Female' | 'Other' | null; 
  lastLogin: Timestamp;
  photoUrl: string;
  todaysRevenue: number;
  uid: string;
  winHistory: number[]; 
  diamonds:number;
}