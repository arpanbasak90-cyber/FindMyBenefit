import { z } from 'zod';

export const OPPORTUNITY_CATEGORIES = [
  'scholarship',
  'internship',
  'government-scheme',
  'job',
  'skill-development',
  'education-benefit',
] as const;

export const PUBLICATION_STATUSES = [
  'draft',
  'pending-review',
  'published',
  'expired',
  'rejected',
] as const;

export const VERIFICATION_STATUSES = [
  'unverified',
  'pending-review',
  'verified',
  'rejected',
] as const;

export const WORK_MODES = ['Remote', 'Hybrid', 'On-site', 'Online'] as const;

export const adminOpportunitiesQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(50),
  search: z.string().trim().optional().default(''),
  category: z.enum(['all', ...OPPORTUNITY_CATEGORIES]).optional().default('all'),
  publicationStatus: z.enum(['all', ...PUBLICATION_STATUSES]).optional().default('all'),
  verificationStatus: z.enum(['all', ...VERIFICATION_STATUSES]).optional().default('all'),
  sortBy: z.enum(['updated', 'title', 'deadline']).optional().default('updated'),
});

export const adminUsersQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(50),
  search: z.string().trim().optional().default(''),
  status: z.enum(['all', 'ACTIVE', 'PENDING']).optional().default('all'),
});

export const adminOpportunityMutationSchema = z.object({
  title: z.string().trim().min(3, 'Title is required (min 3 chars).').max(200),
  organization: z.string().trim().min(2, 'Organization name is required.').max(180),
  organizationDescription: z.string().trim().max(1000).optional(),
  category: z.enum(OPPORTUNITY_CATEGORIES),
  shortDescription: z.string().trim().max(500).optional(),
  fullDescription: z.string().trim().max(3000).optional(),
  benefitLabel: z.string().trim().max(40).optional().default('Benefit'),
  benefitValue: z.string().trim().min(1).max(100).default('Refer official portal'),
  benefitsList: z.array(z.string().trim().max(200)).max(20).optional(),
  isPaid: z.boolean().optional().default(true),
  monthlyStipendInr: z.number().int().min(0).nullable().optional(),
  annualBenefitInr: z.number().int().min(0).nullable().optional(),
  educationLevels: z.array(z.string().trim().max(100)).max(20).optional(),
  fieldsOfStudy: z.array(z.string().trim().max(100)).max(20).optional(),
  skillsTags: z.array(z.string().trim().max(60)).max(20).optional(),
  deadlineDate: z.string().trim().min(4, 'Deadline date is required.').max(32),
  deadlineLabel: z.string().trim().max(60).optional(),
  isClosingSoon: z.boolean().optional(),
  isRolling: z.boolean().optional().default(false),
  location: z.string().trim().max(120).optional().default('Pan-India • Online'),
  workMode: z.enum(WORK_MODES).optional().default('Online'),
  availabilityNote: z.string().trim().max(160).optional(),
  sourceLabel: z.string().trim().max(80).optional().default('Official Portal (Admin Draft)'),
  officialUrl: z.string().trim().url('Provide a valid URL (e.g. https://...)'),
  sourceUrl: z.string().trim().max(180).optional(),
  publicationStatus: z.enum(PUBLICATION_STATUSES).optional(),
  verificationStatus: z.enum(VERIFICATION_STATUSES).optional(),
  reliabilityNote: z.string().trim().max(250).optional(),
  correctionNote: z.string().trim().max(500).nullable().optional(),
  eligibilityNotes: z.string().trim().max(1000).optional(),
  mandatoryDocuments: z.array(z.string().trim().max(200)).max(20).optional(),
  optionalDocuments: z.array(z.string().trim().max(200)).max(20).optional(),
});

export const adminOpportunityPatchSchema = adminOpportunityMutationSchema.partial();
