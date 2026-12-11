import type { NextFunction, Request, Response } from 'express';
import { AUTH_COOKIE_NAME } from '../config/env.js';
import { prisma } from '../config/prisma.js';
import { AppError } from '../utils/errors.js';
import { verifyAuthToken } from '../utils/jwt.js';

export interface AuthenticatedUser {
  id: string;
  email: string;
  role: 'USER' | 'ADMIN';
  fullName: string;
  displayName: string;
  initials: string;
  isDemo: boolean;
  onboardingCompleted: boolean;
  profileCompletionPercent: number;
  accountStatus: 'ACTIVE' | 'PENDING';
  createdAt: Date;
  lastActiveAt: Date;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthenticatedUser;
    }
  }
}

export async function requireAuth(req: Request, _res: Response, next: NextFunction) {
  const token = req.cookies?.[AUTH_COOKIE_NAME];
  if (!token || typeof token !== 'string') {
    next(new AppError(401, 'Authentication required.', 'UNAUTHORIZED'));
    return;
  }

  let payload;
  try {
    payload = verifyAuthToken(token);
  } catch {
    next(new AppError(401, 'Invalid or expired session.', 'UNAUTHORIZED'));
    return;
  }

  const user = await prisma.user.findUnique({
    where: { id: payload.sub },
    select: {
      id: true,
      email: true,
      role: true,
      fullName: true,
      displayName: true,
      initials: true,
      isDemo: true,
      onboardingCompleted: true,
      profileCompletionPercent: true,
      accountStatus: true,
      createdAt: true,
      lastActiveAt: true,
    },
  });

  if (!user) {
    next(new AppError(401, 'User account not found.', 'UNAUTHORIZED'));
    return;
  }

  req.user = user;
  next();
}

export function requireRole(...roles: Array<'USER' | 'ADMIN'>) {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) {
      next(new AppError(401, 'Authentication required.', 'UNAUTHORIZED'));
      return;
    }
    if (!roles.includes(req.user.role)) {
      next(new AppError(403, 'Insufficient permissions for this resource.', 'FORBIDDEN'));
      return;
    }
    next();
  };
}
