export type Role = "ADMIN" | "COACH" | "CLIENT";

export interface User {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  role: { id?: number; name: Role };
  coachId?: number;
  createdAt: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
}

export interface LoginResponse {
  token: string;
  user: AuthUser;
}

export interface AuthUser {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  role: Role;
  coachId?: number;
}

export interface AuthState {
  user: AuthUser | null;
  isAuthenticated: boolean;
  setAuth: (user: AuthUser) => void;
  logout: () => void;
}

export interface ProtectedRouteProps {
  roles?: Role[];
}

