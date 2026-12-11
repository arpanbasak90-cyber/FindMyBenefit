import type { Request, Response } from 'express';
import { prisma } from '../config/prisma.js';
import { AppError, asyncHandler } from '../utils/errors.js';
import { mapSavedOpportunityToDto } from '../utils/mappers.js';
import { saveOpportunityBodySchema } from '../validators/workspaceValidators.js';

export const listSavedOpportunities = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AppError(401, 'Authentication required.', 'UNAUTHORIZED');
  }

  const rows = await prisma.savedOpportunity.findMany({
    where: { userId: req.user.id },
    include: { opportunity: true },
    orderBy: { createdAt: 'desc' },
  });

  res.json({
    items: rows.map(mapSavedOpportunityToDto),
  });
});

export const saveOpportunity = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AppError(401, 'Authentication required.', 'UNAUTHORIZED');
  }
  const opportunityId = String(req.params.opportunityId ?? '');
  const body = saveOpportunityBodySchema.parse(req.body ?? {});

  const opp = await prisma.opportunity.findFirst({
    where: { id: opportunityId, publicationStatus: 'published' },
  });
  if (!opp) {
    throw new AppError(404, 'Opportunity not found.', 'OPPORTUNITY_NOT_FOUND');
  }

  const row = await prisma.savedOpportunity.upsert({
    where: {
      userId_opportunityId: {
        userId: req.user.id,
        opportunityId,
      },
    },
    create: {
      userId: req.user.id,
      opportunityId,
      reminderDateLabel: body.reminderDateLabel ?? null,
    },
    update: {
      ...(body.reminderDateLabel !== undefined
        ? { reminderDateLabel: body.reminderDateLabel }
        : {}),
    },
    include: { opportunity: true },
  });

  res.status(201).json({ item: mapSavedOpportunityToDto(row) });
});

export const removeSavedOpportunity = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AppError(401, 'Authentication required.', 'UNAUTHORIZED');
  }
  const opportunityId = String(req.params.opportunityId ?? '');

  await prisma.savedOpportunity.deleteMany({
    where: {
      userId: req.user.id,
      opportunityId,
    },
  });

  res.json({ success: true });
});
