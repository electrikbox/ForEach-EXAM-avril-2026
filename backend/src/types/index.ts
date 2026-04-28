export interface JwtPayload {
  userId: number;
  role: string;
  coachId?: number;
}

declare global {
  namespace Express {
    interface Request {
      user?: JwtPayload;
    }
  }
}
