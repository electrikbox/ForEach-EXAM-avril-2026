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
  hasLoggedOut: boolean;
  setAuth: (user: AuthUser) => void;
  logout: () => void;
}

export interface ProtectedRouteProps {
  roles?: Role[];
}

export interface Session {
  id: number;
  title: string;
  description?: string;
  dateTime: string;
  duration: number;
  maxParticipants: number;
  currentParticipants: number;
  coachId: number;
  createdAt: string;
  coach: {
    id: number;
    specialty: string;
    appUser: { firstName: string; lastName: string };
  };
}

export interface CreateSessionRequest {
  title: string;
  description?: string;
  dateTime: string;
  duration: number;
  maxParticipants: number;
}

export interface Reservation {
  id: number;
  appUserId: number;
  sessionId: number;
  status: "CONFIRMED" | "CANCELLED";
  createdAt: string;
  session: Session;
}

export interface Participant {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  totalPages: number;
}

export type FilterStatus = "ALL" | "CONFIRMED" | "CANCELLED";

export interface ConfirmDialogProps {
  open: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  title: string;
  description: string;
  confirmLabel?: string;
  isPending?: boolean;
}

export interface SessionFormProps {
  onClose: () => void;
  session?: Session;
}

export interface LogoProps {
  fontSize?: number;
  accent?: string;
}

export interface SessionDetailModalProps {
  session: Session;
  onClose: () => void;
}

export interface SessionCardProps {
  session: Session;
  reservations?: Reservation[];
  onDetail: (session: Session) => void;
}

