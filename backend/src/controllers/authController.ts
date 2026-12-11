import bcrypt from 'bcryptjs';
import type { Request, Response } from 'express';
import { prisma } from '../config/prisma.js';
import { deriveDisplayName, deriveInitials } from '../utils/dates.js';
import { AppError, asyncHandler } from '../utils/errors.js';
import {
  getAuthCookieOptions,
  getClearAuthCookieOptions,
  signAuthToken,
} from '../utils/jwt.js';
import { mapUserToDto } from '../utils/mappers.js';
import {
  changePasswordSchema,
  loginSchema,
  registerSchema,
} from '../validators/authValidators.js';

const BCRYPT_ROUNDS = 10;

export const register = asyncHandler(async (req: Request, res: Response) => {
  const input = registerSchema.parse(req.body);
  const existing = await prisma.user.findUnique({ where: { email: input.email } });
  if (existing) {
    throw new AppError(409, 'An account with this email already exists.', 'EMAIL_IN_USE');
  }

  const passwordHash = await bcrypt.hash(input.password, BCRYPT_ROUNDS);
  const displayName = deriveDisplayName(input.fullName);
  const initials = deriveInitials(input.fullName);

  // Public registration ALWAYS enforces role = USER (never accepts role from client)
  const user = await prisma.$transaction(async (tx) => {
    const created = await tx.user.create({
      data: {
        email: input.email,
        passwordHash,
        fullName: input.fullName,
        displayName,
        initials,
        role: 'USER',
        isDemo: false,
        onboardingCompleted: false,
        profileCompletionPercent: 0,
        accountStatus: 'ACTIVE',
      },
    });

    await tx.userProfile.create({
      data: {
        userId: created.id,
        fullName: input.fullName,
        userType: 'student',
        state: 'Maharashtra',
      },
    });
    await tx.education.create({
      data: { userId: created.id },
    });
    await tx.financialBackground.create({
      data: { userId: created.id },
    });
    await tx.careerPreference.create({
      data: { userId: created.id },
    });
    await tx.userNotificationPreference.create({
      data: { userId: created.id },
    });

    return created;
  });

  const token = signAuthToken({ sub: user.id, role: user.role }, true);
  res.cookie('fmb_session', token, getAuthCookieOptions(true));
  res.status(201).json({ user: mapUserToDto(user) });
});

export const login = asyncHandler(async (req: Request, res: Response) => {
  const input = loginSchema.parse(req.body);
  const user = await prisma.user.findUnique({
    where: { email: input.email },
  });

  if (!user) {
    throw new AppError(401, 'Invalid email or password.', 'INVALID_CREDENTIALS');
  }

  const matches = await bcrypt.compare(input.password, user.passwordHash);
  if (!matches) {
    throw new AppError(401, 'Invalid email or password.', 'INVALID_CREDENTIALS');
  }

  const updated = await prisma.user.update({
    where: { id: user.id },
    data: { lastActiveAt: new Date() },
  });

  const rememberMe = Boolean(input.rememberMe);
  const token = signAuthToken({ sub: updated.id, role: updated.role }, rememberMe);
  res.cookie('fmb_session', token, getAuthCookieOptions(rememberMe));
  res.json({ user: mapUserToDto(updated) });
});

export const logout = asyncHandler(async (_req: Request, res: Response) => {
  res.clearCookie('fmb_session', getClearAuthCookieOptions());
  res.json({ success: true });
});

export const getCurrentUser = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AppError(401, 'Authentication required.', 'UNAUTHORIZED');
  }
  res.setHeader('Cache-Control', 'no-store');
  res.json({ user: mapUserToDto(req.user) });
});

export const changePassword = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AppError(401, 'Authentication required.', 'UNAUTHORIZED');
  }
  const input = changePasswordSchema.parse(req.body);
  const user = await prisma.user.findUnique({ where: { id: req.user.id } });
  if (!user) {
    throw new AppError(404, 'User not found.', 'NOT_FOUND');
  }
  const valid = await bcrypt.compare(input.currentPassword, user.passwordHash);
  if (!valid) {
    throw new AppError(400, 'Current password is incorrect.', 'INVALID_CURRENT_PASSWORD');
  }
  const nextHash = await bcrypt.hash(input.newPassword, BCRYPT_ROUNDS);
  await prisma.user.update({
    where: { id: user.id },
    data: { passwordHash: nextHash },
  });
  res.json({ success: true, message: 'Password updated successfully.' });
});
