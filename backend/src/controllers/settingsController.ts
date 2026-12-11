import type { Request, Response } from 'express';
import { prisma } from '../config/prisma.js';
import { AppError, asyncHandler } from '../utils/errors.js';
import { mapSettingsToDto } from '../utils/mappers.js';
import { settingsSchema } from '../validators/workspaceValidators.js';

export const getSettings = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AppError(401, 'Authentication required.', 'UNAUTHORIZED');
  }

  const pref = await prisma.userNotificationPreference.findUnique({
    where: { userId: req.user.id },
  });

  res.json({ settings: mapSettingsToDto(pref) });
});

export const updateSettings = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AppError(401, 'Authentication required.', 'UNAUTHORIZED');
  }
  const input = settingsSchema.parse(req.body);

  const saved = await prisma.userNotificationPreference.upsert({
    where: { userId: req.user.id },
    create: {
      userId: req.user.id,
      ...input,
    },
    update: input,
  });

  res.json({ settings: mapSettingsToDto(saved) });
});
