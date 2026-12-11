import type { Request, Response } from 'express';
import { prisma } from '../config/prisma.js';
import { defaultNextActionForStatus, formatShortDate } from '../utils/dates.js';
import { AppError, asyncHandler } from '../utils/errors.js';
import { mapTrackedApplicationToDto } from '../utils/mappers.js';
import {
  createApplicationSchema,
  updateApplicationSchema,
} from '../validators/workspaceValidators.js';

export const listApplications = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AppError(401, 'Authentication required.', 'UNAUTHORIZED');
  }

  const rows = await prisma.trackedApplication.findMany({
    where: { userId: req.user.id },
    include: {
      opportunity: true,
      checklistItems: true,
      notes: true,
    },
    orderBy: { updatedAt: 'desc' },
  });

  res.json({
    items: rows.map(mapTrackedApplicationToDto),
  });
});

export const createApplication = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AppError(401, 'Authentication required.', 'UNAUTHORIZED');
  }
  const input = createApplicationSchema.parse(req.body);

  const opp = await prisma.opportunity.findFirst({
    where: { id: input.opportunityId, publicationStatus: 'published' },
  });
  if (!opp) {
    throw new AppError(404, 'Opportunity not found.', 'OPPORTUNITY_NOT_FOUND');
  }

  const existing = await prisma.trackedApplication.findUnique({
    where: {
      userId_opportunityId: {
        userId: req.user.id,
        opportunityId: opp.id,
      },
    },
    include: {
      opportunity: true,
      checklistItems: true,
      notes: true,
    },
  });

  if (existing) {
    res.status(200).json({ item: mapTrackedApplicationToDto(existing) });
    return;
  }

  const savedLabel = formatShortDate(new Date());
  const appliedLabel = input.status === 'applied' ? savedLabel : null;

  const created = await prisma.trackedApplication.create({
    data: {
      userId: req.user.id,
      opportunityId: opp.id,
      status: input.status,
      appliedDateLabel: appliedLabel,
      savedDateLabel: savedLabel,
      nextAction: defaultNextActionForStatus(input.status),
      reminderDateLabel: input.reminderDateLabel ?? null,
      checklistItems: {
        create: opp.mandatoryDocuments.map((doc, idx) => ({
          label: doc,
          completed: false,
          sortOrder: idx,
        })),
      },
    },
    include: {
      opportunity: true,
      checklistItems: true,
      notes: true,
    },
  });

  res.status(201).json({ item: mapTrackedApplicationToDto(created) });
});

export const updateApplication = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AppError(401, 'Authentication required.', 'UNAUTHORIZED');
  }
  const id = String(req.params.id ?? '');
  const input = updateApplicationSchema.parse(req.body);

  const existing = await prisma.trackedApplication.findFirst({
    where: { id, userId: req.user.id },
    include: { checklistItems: true, notes: true },
  });
  if (!existing) {
    throw new AppError(404, 'Tracked application not found.', 'APPLICATION_NOT_FOUND');
  }

  const updated = await prisma.$transaction(async (tx) => {
    if (input.toggleChecklistItemId) {
      const target = existing.checklistItems.find((i) => i.id === input.toggleChecklistItemId);
      if (target) {
        await tx.applicationChecklistItem.update({
          where: { id: target.id },
          data: { completed: !target.completed },
        });
      }
    }

    if (input.checklist) {
      await tx.applicationChecklistItem.deleteMany({ where: { applicationId: id } });
      if (input.checklist.length > 0) {
        await tx.applicationChecklistItem.createMany({
          data: input.checklist.map((item, idx) => ({
            applicationId: id,
            label: item.label,
            completed: item.completed,
            sortOrder: idx,
          })),
        });
      }
    }

    if (input.addNote) {
      await tx.applicationNote.create({
        data: {
          applicationId: id,
          content: input.addNote,
        },
      });
    }

    if (input.deleteNoteId) {
      await tx.applicationNote.deleteMany({
        where: { id: input.deleteNoteId, applicationId: id },
      });
    }

    let nextAppliedDate = existing.appliedDateLabel;
    if (
      input.status &&
      !nextAppliedDate &&
      ['applied', 'under-review', 'shortlisted', 'selected'].includes(input.status)
    ) {
      nextAppliedDate = formatShortDate(new Date());
    }

    return tx.trackedApplication.update({
      where: { id },
      data: {
        ...(input.status
          ? {
              status: input.status,
              appliedDateLabel: nextAppliedDate,
              nextAction: defaultNextActionForStatus(input.status),
            }
          : {}),
        ...(input.reminderDateLabel !== undefined
          ? { reminderDateLabel: input.reminderDateLabel }
          : {}),
      },
      include: {
        opportunity: true,
        checklistItems: true,
        notes: true,
      },
    });
  });

  res.json({ item: mapTrackedApplicationToDto(updated) });
});

export const deleteApplication = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AppError(401, 'Authentication required.', 'UNAUTHORIZED');
  }
  const id = String(req.params.id ?? '');

  const deleted = await prisma.trackedApplication.deleteMany({
    where: { id, userId: req.user.id },
  });

  if (deleted.count === 0) {
    throw new AppError(404, 'Tracked application not found.', 'APPLICATION_NOT_FOUND');
  }

  res.json({ success: true });
});
