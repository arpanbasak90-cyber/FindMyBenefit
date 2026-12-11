import type { Request, Response } from 'express';
import type { Prisma } from '@prisma/client';
import { prisma } from '../config/prisma.js';
import { AppError, asyncHandler } from '../utils/errors.js';
import { mapOpportunityToDto } from '../utils/mappers.js';

export const listOpportunities = asyncHandler(async (req: Request, res: Response) => {
  const category = typeof req.query.category === 'string' ? req.query.category : undefined;
  const search = typeof req.query.search === 'string' ? req.query.search.trim() : undefined;
  const workMode = typeof req.query.workMode === 'string' ? req.query.workMode : undefined;
  const page = Math.max(1, Number(req.query.page ?? 1) || 1);
  const limit = Math.min(100, Math.max(1, Number(req.query.limit ?? 50) || 50));

  const where: Prisma.OpportunityWhereInput = {
    publicationStatus: 'published',
  };

  if (category && category !== 'all') {
    where.category = category;
  }
  if (workMode && workMode !== 'all') {
    where.workMode = workMode;
  }
  if (search) {
    where.OR = [
      { title: { contains: search, mode: 'insensitive' } },
      { organization: { contains: search, mode: 'insensitive' } },
      { shortDescription: { contains: search, mode: 'insensitive' } },
    ];
  }

  const [total, items] = await prisma.$transaction([
    prisma.opportunity.count({ where }),
    prisma.opportunity.findMany({
      where,
      include: { eligibilityRule: true },
      orderBy: [{ publishedOrder: 'asc' }, { createdAt: 'desc' }],
      skip: (page - 1) * limit,
      take: limit,
    }),
  ]);

  res.json({
    items: items.map(mapOpportunityToDto),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  });
});

export const getOpportunityById = asyncHandler(async (req: Request, res: Response) => {
  const id = String(req.params.id ?? '');
  const opp = await prisma.opportunity.findFirst({
    where: {
      id,
      publicationStatus: 'published',
    },
    include: { eligibilityRule: true },
  });

  if (!opp) {
    throw new AppError(404, 'Opportunity not found.', 'OPPORTUNITY_NOT_FOUND');
  }

  res.json({ item: mapOpportunityToDto(opp) });
});
