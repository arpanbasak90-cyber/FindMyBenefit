/**
 * Centralized Opportunity Category Taxonomy & Status Enums.
 * Reconciles inconsistencies found across the 14 Stitch HTML exports.
 */

export enum OpportunityCategory {
  SCHOLARSHIP = 'scholarship',
  INTERNSHIP = 'internship',
  GOVERNMENT_SCHEME = 'government-scheme',
  JOB = 'job',
  SKILL_DEVELOPMENT = 'skill-development',
  EDUCATION_BENEFIT = 'education-benefit',
}

export interface CategoryMeta {
  id: OpportunityCategory;
  label: string;
  shortLabel: string;
  icon: string;
  tagline: string;
  description: string;
}

export const OPPORTUNITY_CATEGORIES: Record<OpportunityCategory, CategoryMeta> = {
  [OpportunityCategory.SCHOLARSHIP]: {
    id: OpportunityCategory.SCHOLARSHIP,
    label: 'Scholarships',
    shortLabel: 'Scholarships',
    icon: 'school',
    tagline: 'Tuition & Stipend Support',
    description:
      'Merit-based, need-based, and corporate foundation grants for undergraduate, postgraduate, and research students.',
  },
  [OpportunityCategory.INTERNSHIP]: {
    id: OpportunityCategory.INTERNSHIP,
    label: 'Paid Internships',
    shortLabel: 'Internships',
    icon: 'work',
    tagline: 'Remote & On-Site Roles',
    description:
      'Stipend-backed roles across engineering, design, finance, and policy at startups, labs, and enterprises.',
  },
  [OpportunityCategory.GOVERNMENT_SCHEME]: {
    id: OpportunityCategory.GOVERNMENT_SCHEME,
    label: 'Government Schemes',
    shortLabel: 'Government Schemes',
    icon: 'account_balance',
    tagline: 'Central & State Programs',
    description:
      'Public welfare, youth entrepreneurship, and state-level financial assistance programs explained clearly.',
  },
  [OpportunityCategory.JOB]: {
    id: OpportunityCategory.JOB,
    label: 'Job Opportunities',
    shortLabel: 'Jobs',
    icon: 'trending_up',
    tagline: 'Graduate & Early Career',
    description:
      'Fresh graduate openings, trainee cohorts, and early-career roles matched directly to your skill set.',
  },
  [OpportunityCategory.SKILL_DEVELOPMENT]: {
    id: OpportunityCategory.SKILL_DEVELOPMENT,
    label: 'Skill Development Programs',
    shortLabel: 'Skill Development',
    icon: 'psychology',
    tagline: 'Certified Training Tracks',
    description:
      'Funded bootcamps, digital literacy fellowships, and certified vocational tracks to boost employability.',
  },
  [OpportunityCategory.EDUCATION_BENEFIT]: {
    id: OpportunityCategory.EDUCATION_BENEFIT,
    label: 'Education Benefits',
    shortLabel: 'Education Benefits',
    icon: 'menu_book',
    tagline: 'Fee Waivers & Student Aid',
    description:
      'Exam fee waivers, laptop subsidies, hostel support, and interest-subsidized student aid programs.',
  },
};

export const OPPORTUNITY_CATEGORY_LIST: CategoryMeta[] = Object.values(OPPORTUNITY_CATEGORIES);

export enum EligibilityStatus {
  CONFIRMED = 'confirmed',
  PRELIMINARY = 'preliminary',
  UNKNOWN = 'unknown',
  NOT_ELIGIBLE = 'not-eligible',
}

export const ELIGIBILITY_STATUS_META: Record<
  EligibilityStatus,
  { label: string; badgeVariant: 'success' | 'primary' | 'neutral' | 'error'; dotClass: string }
> = {
  [EligibilityStatus.CONFIRMED]: {
    label: 'Confirmed Eligibility',
    badgeVariant: 'success',
    dotClass: 'bg-light-success',
  },
  [EligibilityStatus.PRELIMINARY]: {
    label: 'Preliminary Match',
    badgeVariant: 'primary',
    dotClass: 'bg-light-primary',
  },
  [EligibilityStatus.UNKNOWN]: {
    label: 'Eligibility Unknown',
    badgeVariant: 'neutral',
    dotClass: 'bg-light-outline',
  },
  [EligibilityStatus.NOT_ELIGIBLE]: {
    label: 'Likely Not Eligible',
    badgeVariant: 'error',
    dotClass: 'bg-light-error',
  },
};

export enum ApplicationStatus {
  INTERESTED = 'interested',
  PREPARING_DOCUMENTS = 'preparing-documents',
  READY_TO_APPLY = 'ready-to-apply',
  APPLIED = 'applied',
  UNDER_REVIEW = 'under-review',
  SHORTLISTED = 'shortlisted',
  SELECTED = 'selected',
  REJECTED = 'rejected',
  WITHDRAWN = 'withdrawn',
}

export const APPLICATION_STATUS_OPTIONS: { value: ApplicationStatus; label: string }[] = [
  { value: ApplicationStatus.INTERESTED, label: 'Interested' },
  { value: ApplicationStatus.PREPARING_DOCUMENTS, label: 'Preparing Documents' },
  { value: ApplicationStatus.READY_TO_APPLY, label: 'Ready to Apply' },
  { value: ApplicationStatus.APPLIED, label: 'Applied' },
  { value: ApplicationStatus.UNDER_REVIEW, label: 'Under Review' },
  { value: ApplicationStatus.SHORTLISTED, label: 'Shortlisted' },
  { value: ApplicationStatus.SELECTED, label: 'Selected' },
  { value: ApplicationStatus.REJECTED, label: 'Rejected' },
  { value: ApplicationStatus.WITHDRAWN, label: 'Withdrawn' },
];

export enum PublicationStatus {
  DRAFT = 'draft',
  PENDING_REVIEW = 'pending-review',
  PUBLISHED = 'published',
  EXPIRED = 'expired',
  REJECTED = 'rejected',
}

export enum VerificationStatus {
  UNVERIFIED = 'unverified',
  PENDING_REVIEW = 'pending-review',
  VERIFIED = 'verified',
  REJECTED = 'rejected',
}

export enum WorkMode {
  REMOTE = 'remote',
  HYBRID = 'hybrid',
  ONSITE = 'on-site',
  ONLINE = 'online',
}
