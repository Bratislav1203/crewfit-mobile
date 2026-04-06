export type AuthStatus =
  | 'loading'
  | 'authenticated'
  | 'unauthenticated';

export interface User {
  id: string;
  email: string;
  username?: string;
  crewId?: string | null;
}

export interface AuthState {
  status: AuthStatus;
  user: User | null;
  accessToken: string | null;
}

export interface LoginRequest {
  email: string;
  password: string;
  deviceId?: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  username?: string;
  deviceId?: string;
}

export interface AuthResponse {
  accessToken: string;
  user: User;
}

export interface LogoutRequest {
  deviceId: string;
}
