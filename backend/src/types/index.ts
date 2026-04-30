import type { Session, AppUser, Role, Coach } from "@prisma/client";

export interface JwtPayload {
  userId: number;
  role: string;
  coachId?: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  totalPages: number;
}

export type SessionWithCount = Session & {
  _count: { reservations: number };
  coach?: { appUser: { firstName: string; lastName: string } };
};

export type AppUserWithRoleAndCoach = AppUser & { role: Role; coach: Coach | null };

declare global {
  namespace Express {
    interface Request {
      user?: JwtPayload;
    }
  }
}
