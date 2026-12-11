import { z } from 'zod';

export const APPLICATION_STATUS_VALUES = [
  'interested',
  'preparing-documents',
  'ready-to-apply',
  'applied',
  'under-review',
  'shortlisted',
  'selected',
  'rejected',
  'withdrawn',
] as const;

export const createApplicationSchema = z.object({
  opportunityId: z.string().trim().min(1).max(120),
  status: z.enum(APPLICATION_STATUS_VALUES).optional().default('preparing-documents'),
  reminderDateLabel: z.string().trim().max(100).optional(),
});

export const updateApplicationSchema = z.object({
  status: z.enum(APPLICATION_STATUS_VALUES).optional(),
  reminderDateLabel: z.string().trim().max(100).nullable().optional(),
  checklist: z
    .array(
      z.object({
        id: z.string().trim().optional(),
        label: z.string().trim().min(1).max(200),
        completed: z.boolean(),
      })
    )
    .optional(),
  toggleChecklistItemId: z.string().trim().optional(),
  addNote: z.string().trim().min(1).max(1000).optional(),
  deleteNoteId: z.string().trim().optional(),
});

export const saveOpportunityBodySchema = z.object({
  reminderDateLabel: z.string().trim().max(100).nullable().optional(),
});

export const settingsSchema = z.object({
  emailDeadlineAlerts: z.boolean(),
  smsDeadlineAlerts: z.boolean(),
  weeklyDigest: z.boolean(),
  closingSoonAlerts: z.boolean(),
  newScholarshipAlerts: z.boolean(),
  newInternshipAlerts: z.boolean(),
  reminderLeadDays: z.enum(['1', '3', '7']),
  useFinancialForMatching: z.boolean(),
  maskSensitiveSummaries: z.boolean(),
  showDemoLabels: z.boolean(),
});
