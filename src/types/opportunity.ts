import {
  EligibilityStatus,
  OpportunityCategory,
  PublicationStatus,
  VerificationStatus,
  WorkMode,
} from '@/config/taxonomy';

export type CriterionAssessment =
  | 'matched'
  | 'missing-info'
  | 'needs-verification'
  | 'not-available'
  | 'not-met';

export interface EligibilityBreakdown {
  id: string;
  requirement: string;
  userProfileValue: string;
  assessment: CriterionAssessment;
  explanation: string;
}

export interface EligibilityRules {
  criteriaUnpublished?: boolean;
  educationLevels?: string[];
  coursesOrBranches?: string[];
  minCgpa?: number;
  minPercentage?: number;
  maxAnnualIncomeInr?: number;
  requiredStates?: string[];
  maxAge?: number | null;
  requiredSkills?: string[];
  requiresCurrentStudent?: boolean;
}

export interface MatchResult {
  scorePercent: number | null;
  status: EligibilityStatus;
  summaryHeadline: string;
  summaryDescription: string;
  matchingQualifications: string[];
  missingRequirements: string[];
  documentsToPrepare: string[];
  recommendedNextSteps: string[];
  breakdown: EligibilityBreakdown[];
}

export interface Opportunity {
  id: string;
  title: string;
  organization: string;
  organizationDescription: string;
  category: OpportunityCategory;
  shortDescription: string;
  fullDescription: string;
  benefitLabel: string;
  benefitValue: string;
  benefitsList: string[];
  isPaid: boolean;
  monthlyStipendInr?: number;
  annualBenefitInr?: number;
  educationLevels: string[];
  fieldsOfStudy: string[];
  skillsTags: string[];
  deadlineDate: string;
  deadlineLabel: string;
  isClosingSoon?: boolean;
  isRolling?: boolean;
  opensDate?: string;
  publishedOrder: number;
  location: string;
  workMode: WorkMode;
  availabilityNote: string;
  sourceLabel: string;
  officialUrl: string;
  sourceUrl: string;
  publicationStatus: PublicationStatus;
  verificationStatus: VerificationStatus;
  updatedAt: string;
  eligibilityRules: EligibilityRules;
  eligibilityCriteriaSummary: {
    education: string;
    academic: string;
    income: string;
    locationAndAge: string;
  };
  mandatoryDocuments: string[];
  optionalDocuments: string[];
  applicationSteps: { step: number; title: string; description: string }[];
  match: MatchResult;
}
