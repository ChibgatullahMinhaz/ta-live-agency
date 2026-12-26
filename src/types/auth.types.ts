export interface IUser {
  uid: string;
  name: string;
  agencyId: string;
  role: 'agency' | 'agency-seller' | 'admin';
  email: string;
  id?: string;
  displayName?: string;
}

export interface IAuthResponse {
  user: IUser;
  accessToken: string;
}

export interface IAuthContext {
  user: IUser | null;
  isAuthenticated: boolean;
  loading: boolean;
  setAuth: (userData: IUser, token: string) => void;
  logout: () => Promise<void>;
  token: string | null;
}