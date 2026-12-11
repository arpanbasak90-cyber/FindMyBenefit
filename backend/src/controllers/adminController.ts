import type { Request, Response } from 'express';
import type { Prisma } from '@prisma/client';
import { prisma } from '../config/prisma.js';
import { formatAdminShortDate, slugifyId } from '../utils/dates.js';
import { AppError, asyncHandler } from '../utils/errors.js';
import {
  mapAdminOpportunityToDto,
  mapAuditLogToDto,
  mapUserToDto,
} from '../utils/mappers.js';
import {
  adminOpportunitiesQuerySchema,
  adminOpportunityMutationSchema,
  adminOpportunityPatchSchema,
  adminUsersQuerySchema,
} from '../validators/adminValidators.js';

function extractHostname(url: string): string {
  try {
    return new URL(url).hostname;
  } catch {
    return url;
  }
}

export const getAdminOverview = asyncHandler(async (_req: Request, res: Response) => {
  const [
    totalUsers,
    activeUsers,
    opportunities,
    trackedApplications,
    savedOpportunitiesCount,
  ] = await prisma.$transaction([
    prisma.user.count(),
    prisma.user.count({ where: { accountStatus: 'ACTIVE' } }),
    prisma.opportunity.findMany({
      select: {
        id: true,
        category: true,
        publicationStatus: true,
        verificationStatus: true,
        deadlineDate: true,
      },
    }),
    prisma.trackedApplication.count(),
    prisma.savedOpportunity.count(),
  ]);

  const now = new Date();
  const publishedCount = opportunities.filter((o) => o.publicationStatus === 'published').length;
  const pendingVerification = opportunities.filter(
    (o) => o.verificationStatus === 'pending-review' || o.verificationStatus === 'unverified'
  ).length;
  const draftOrPendingReview = opportunities.filter(
    (o) => o.publicationStatus === 'draft' || o.publicationStatus === 'pending-review'
  ).length;
  const expiringWithin7Days = opportunities.filter((o) => {
    if (o.publicationStatus === 'expired' || o.publicationStatus === 'rejected') return false;
    const target = new Date(o.deadlineDate);
    if (Number.isNaN(target.getTime())) return false;
    const diffDays = (target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24);
    return diffDays >= 0 && diffDays <= 7;
  }).length;

  const totalOpps = opportunities.length || 1;
  const scholarships = opportunities.filter((o) => o.category === 'scholarship').length;
  const internships = opportunities.filter((o) => o.category === 'internship').length;
  const schemesAndSkills = opportunities.filter(
    (o) =>
      o.category === 'government-scheme' ||
      o.category === 'skill-development' ||
      o.category === 'education-benefit'
  ).length;

  res.json({
    overview: {
      totalUsers,
      activeUsers,
      totalOpportunities: opportunities.length,
      publishedOpportunities: publishedCount,
      pendingVerification,
      draftOrPendingReview,
      expiringWithin7Days,
      trackedApplications,
      savedOpportunitiesCount,
      categoryBreakdown: {
        scholarships,
        scholarshipsPct: Math.round((scholarships / totalOpps) * 100),
        internships,
        internshipsPct: Math.round((internships / totalOpps) * 100),
        schemesAndSkills,
        schemesPct: Math.round((schemesAndSkills / totalOpps) * 100),
      },
    },
  });
});

export const listAdminOpportunities = asyncHandler(async (req: Request, res: Response) => {
  const query = adminOpportunitiesQuerySchema.parse(req.query);
  const where: Prisma.OpportunityWhereInput = {};

  if (query.category !== 'all') where.category = query.category;
  if (query.publicationStatus !== 'all') where.publicationStatus = query.publicationStatus;
  if (query.verificationStatus !== 'all') where.verificationStatus = query.verificationStatus;
  if (query.search) {
    where.OR = [
      { title: { contains: query.search, mode: 'insensitive' } },
      { organization: { contains: query.search, mode: 'insensitive' } },
      { sourceUrl: { contains: query.search, mode: 'insensitive' } },
    ];
  }

  let orderBy: Prisma.OpportunityOrderByWithRelationInput = { updatedAt: 'desc' };
  if (query.sortBy === 'title') orderBy = { title: 'asc' };
  else if (query.sortBy === 'deadline') orderBy = { deadlineDate: 'asc' };

  const [total, items] = await prisma.$transaction([
    prisma.opportunity.count({ where }),
    prisma.opportunity.findMany({
      where,
      include: { eligibilityRule: true },
      orderBy,
      skip: (query.page - 1) * query.limit,
      take: query.limit,
    }),
  ]);

  res.json({
    items: items.map(mapAdminOpportunityToDto),
    pagination: {
      page: query.page,
      limit: query.limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / query.limit)),
    },
  });
});

export const createAdminOpportunity = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AppError(401, 'Authentication required.', 'UNAUTHORIZED');
  }
  const input = adminOpportunityMutationSchema.parse(req.body);
  const id = slugifyId(input.title);
  const parsedDeadline = new Date(input.deadlineDate);
  const deadlineLabel =
    input.deadlineLabel?.trim() ||
    (Number.isNaN(parsedDeadline.getTime())
      ? input.deadlineDate
      : parsedDeadline.toLocaleDateString('en-GB', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        }));

  // Admin creation starts Unverified unless verified explicitly later by human review
  const publicationStatus =
    input.publicationStatus === 'draft' || input.publicationStatus === 'pending-review'
      ? input.publicationStatus
      : 'pending-review';
  const verificationStatus = 'unverified';
  const sourceUrl = input.sourceUrl?.trim() || extractHostname(input.officialUrl);

  const created = await prisma.$transaction(async (tx) => {
    const opp = await tx.opportunity.create({
      data: {
        id,
        title: input.title,
        organization: input.organization,
        organizationDescription:
          input.organizationDescription ||
          'Admin-created listing entry awaiting verification against official portal.',
        category: input.category,
        shortDescription: input.shortDescription || input.eligibilityNotes || input.title,
        fullDescription: input.fullDescription || input.eligibilityNotes || input.title,
        benefitLabel: input.benefitLabel,
        benefitValue: input.benefitValue,
        benefitsList: input.benefitsList ?? [input.benefitValue],
        isPaid: input.isPaid,
        monthlyStipendInr: input.monthlyStipendInr ?? null,
        annualBenefitInr: input.annualBenefitInr ?? null,
        educationLevels: input.educationLevels ?? [],
        fieldsOfStudy: input.fieldsOfStudy ?? [],
        skillsTags: input.skillsTags ?? [],
        deadlineDate: input.deadlineDate,
        deadlineLabel,
        isClosingSoon: Boolean(input.isClosingSoon),
        isRolling: Boolean(input.isRolling),
        location: input.location,
        workMode: input.workMode,
        availabilityNote: input.availabilityNote || `${input.location} • ${input.workMode}`,
        sourceLabel: input.sourceLabel,
        officialUrl: input.officialUrl,
        sourceUrl,
        publicationStatus,
        verificationStatus,
        isDemoRecord: true,
        updatedLabel: formatAdminShortDate(),
        reliabilityNote: input.reliabilityNote || 'Created by Admin; awaiting source check',
        criteriaSummaryEducation: input.eligibilityNotes || 'Check official website for details.',
        criteriaSummaryAcademic: 'Refer to official portal criteria.',
        criteriaSummaryIncome: 'Not specified in draft.',
        criteriaSummaryLocationAndAge: input.location,
        mandatoryDocuments: input.mandatoryDocuments ?? ['Official portal registration proof'],
        optionalDocuments: input.optionalDocuments ?? [],
        applicationSteps: [
          {
            step: 1,
            title: 'Verify guidelines on official portal',
            description: 'Confirm latest dates and cutoffs directly with the issuing organization.',
          },
        ],
        eligibilityRule: {
          create: {
            criteriaUnpublished: false,
            educationLevels: input.educationLevels ?? [],
          },
        },
      },
      include: { eligibilityRule: true },
    });

    await tx.adminAuditLog.create({
      data: {
        actorUserId: req.user!.id,
        action: 'CREATE_OPPORTUNITY',
        entityType: 'Opportunity',
        entityId: opp.id,
        summary: `${req.user!.displayName} created "${opp.title}" (${publicationStatus})`,
      },
    });

    return opp;
  });

  res.status(201).json({ item: mapAdminOpportunityToDto(created) });
});

export const updateAdminOpportunity = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AppError(401, 'Authentication required.', 'UNAUTHORIZED');
  }
  const id = String(req.params.id ?? '');
  const input = adminOpportunityPatchSchema.parse(req.body);

  const existing = await prisma.opportunity.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError(404, 'Opportunity not found.', 'OPPORTUNITY_NOT_FOUND');
  }

  let deadlineLabel = input.deadlineLabel;
  if (input.deadlineDate && !deadlineLabel) {
    const parsed = new Date(input.deadlineDate);
    deadlineLabel = Number.isNaN(parsed.getTime())
      ? input.deadlineDate
      : parsed.toLocaleDateString('en-GB', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        });
  }

  const updated = await prisma.$transaction(async (tx) => {
    const opp = await tx.opportunity.update({
      where: { id },
      data: {
        ...(input.title ? { title: input.title } : {}),
        ...(input.organization ? { organization: input.organization } : {}),
        ...(input.category ? { category: input.category } : {}),
        ...(input.benefitValue ? { benefitValue: input.benefitValue } : {}),
        ...(input.deadlineDate ? { deadlineDate: input.deadlineDate } : {}),
        ...(deadlineLabel ? { deadlineLabel } : {}),
        ...(input.officialUrl
          ? {
              officialUrl: input.officialUrl,
              sourceUrl: input.sourceUrl?.trim() || extractHostname(input.officialUrl),
            }
          : {}),
        ...(input.eligibilityNotes ? { criteriaSummaryEducation: input.eligibilityNotes } : {}),
        ...(input.publicationStatus ? { publicationStatus: input.publicationStatus } : {}),
        ...(input.verificationStatus ? { verificationStatus: input.verificationStatus } : {}),
        ...(input.reliabilityNote ? { reliabilityNote: input.reliabilityNote } : {}),
        ...(input.correctionNote !== undefined ? { correctionNote: input.correctionNote } : {}),
        updatedLabel: formatAdminShortDate(),
      },
      include: { eligibilityRule: true },
    });

    await tx.adminAuditLog.create({
      data: {
        actorUserId: req.user!.id,
        action: 'UPDATE_OPPORTUNITY',
        entityType: 'Opportunity',
        entityId: opp.id,
        summary: `${req.user!.displayName} updated "${opp.title}" (${opp.publicationStatus} / ${opp.verificationStatus})`,
      },
    });

    return opp;
  });

  res.json({ item: mapAdminOpportunityToDto(updated) });
});

export const deleteAdminOpportunity = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AppError(401, 'Authentication required.', 'UNAUTHORIZED');
  }
  const id = String(req.params.id ?? '');

  const existing = await prisma.opportunity.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError(404, 'Opportunity not found.', 'OPPORTUNITY_NOT_FOUND');
  }

  await prisma.$transaction(async (tx) => {
    await tx.opportunity.delete({ where: { id } });
    await tx.adminAuditLog.create({
      data: {
        actorUserId: req.user!.id,
        action: 'DELETE_OPPORTUNITY',
        entityType: 'Opportunity',
        entityId: id,
        summary: `${req.user!.displayName} deleted opportunity "${existing.title}"`,
      },
    });
  });

  res.json({ success: true });
});

export const listAdminUsers = asyncHandler(async (req: Request, res: Response) => {
  const query = adminUsersQuerySchema.parse(req.query);
  const where: Prisma.UserWhereInput = {};

  if (query.status !== 'all') where.accountStatus = query.status;
  if (query.search) {
    where.OR = [
      { id: { contains: query.search, mode: 'insensitive' } },
      { fullName: { contains: query.search, mode: 'insensitive' } },
      { email: { contains: query.search, mode: 'insensitive' } },
    ];
  }

  // Strictly select safe metadata only — NEVER passwordHash or FinancialBackground
  const [total, users] = await prisma.$transaction([
    prisma.user.count({ where }),
    prisma.user.findMany({
      where,
      select: {
        id: true,
        fullName: true,
        displayName: true,
        initials: true,
        email: true,
        role: true,
        isDemo: true,
        onboardingCompleted: true,
        profileCompletionPercent: true,
        accountStatus: true,
        createdAt: true,
        lastActiveAt: true,
      },
      orderBy: { createdAt: 'desc' },
      skip: (query.page - 1) * query.limit,
      take: query.limit,
    }),
  ]);

  res.json({
    items: users.map(mapUserToDto),
    pagination: {
      page: query.page,
      limit: query.limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / query.limit)),
    },
  });
});

export const listAuditLogs = asyncHandler(async (req: Request, res: Response) => {
  const limit = Math.min(100, Math.max(1, Number(req.query.limit ?? 30) || 30));
  const logs = await prisma.adminAuditLog.findMany({
    orderBy: { createdAt: 'desc' },
    take: limit,
  });

  res.json({ items: logs.map(mapAuditLogToDto) });
});
