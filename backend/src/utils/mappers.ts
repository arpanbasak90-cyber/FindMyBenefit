import type {
  AdminAuditLog,
  ApplicationChecklistItem,
  ApplicationNote,
  CareerPreference,
  Education,
  EligibilityRule,
  FinancialBackground,
  Opportunity,
  SavedOpportunity,
  TrackedApplication,
  UserNotificationPreference,
  UserProfile,
  UserSkill,
} from '@prisma/client';
import { formatShortDate, formatTimeAgoLabel } from './dates.js';

export interface PublicUserDto {
  id: string;
  fullName: string;
  displayName: string;
  initials: string;
  email: string;
  role: 'user' | 'admin';
  isDemo: boolean;
  onboardingCompleted: boolean;
  profileCompletionPercent: number;
  registeredAt: string;
  lastActiveLabel: string;
  accountStatus: 'active' | 'pending';
}

export function mapUserToDto(user: {
  id: string;
  fullName: string;
  displayName: string;
  initials: string;
  email: string;
  role: 'USER' | 'ADMIN';
  isDemo: boolean;
  onboardingCompleted: boolean;
  profileCompletionPercent: number;
  accountStatus: 'ACTIVE' | 'PENDING';
  createdAt: Date;
  lastActiveAt: Date;
}): PublicUserDto {
  return {
    id: user.id,
    fullName: user.fullName,
    displayName: user.displayName,
    initials: user.initials,
    email: user.email,
    role: user.role === 'ADMIN' ? 'admin' : 'user',
    isDemo: user.isDemo,
    onboardingCompleted: user.onboardingCompleted,
    profileCompletionPercent: user.profileCompletionPercent,
    registeredAt: formatShortDate(user.createdAt),
    lastActiveLabel: formatTimeAgoLabel(user.lastActiveAt),
    accountStatus: user.accountStatus === 'PENDING' ? 'pending' : 'active',
  };
}

export function mapFullProfileToDto(record: {
  fullName: string;
  profile: UserProfile | null;
  education: Education | null;
  financialBackground: FinancialBackground | null;
  skills: UserSkill[];
  careerPreference: CareerPreference | null;
}) {
  const technical: string[] = [];
  const nonTechnical: string[] = [];
  const custom: string[] = [];

  for (const skill of record.skills) {
    if (skill.kind === 'TECHNICAL') technical.push(skill.name);
    else if (skill.kind === 'NON_TECHNICAL') nonTechnical.push(skill.name);
    else custom.push(skill.name);
  }

  return {
    personal: {
      userType: (record.profile?.userType as 'student' | 'graduate' | 'job_seeker') ?? 'student',
      fullName: record.profile?.fullName || record.fullName,
      dateOfBirth: record.profile?.dateOfBirth ?? '',
      state: record.profile?.state ?? 'Maharashtra',
      city: record.profile?.city ?? '',
      phone: record.profile?.phone ?? '',
      gender: record.profile?.gender ?? '',
    },
    education: {
      academicStatus:
        (record.education?.academicStatus as 'current_student' | 'graduate_alumni') ??
        'current_student',
      educationLevel: record.education?.educationLevel ?? "Undergraduate (Bachelor's)",
      institution: record.education?.institution ?? '',
      course: record.education?.course ?? '',
      branch: record.education?.branch ?? '',
      academicOrGraduationYear:
        record.education?.academicOrGraduationYear ?? '3rd Year (Expected 2027)',
      scoreScale: (record.education?.scoreScale as 'cgpa' | 'percentage') ?? 'cgpa',
      scoreValue: record.education?.scoreValue ?? '',
    },
    // Restricted to authenticated owner /api/profile ONLY; never serialized in public/admin routes
    financial: {
      annualFamilyIncomeRange: record.financialBackground?.annualFamilyIncomeRange ?? '',
      socialCategory: record.financialBackground?.socialCategory ?? '',
      financialAidInterests: record.financialBackground?.financialAidInterests ?? [],
    },
    skills: {
      technical,
      nonTechnical,
      custom,
    },
    preferences: {
      opportunityTypes: record.careerPreference?.opportunityTypes ?? [],
      workModes: record.careerPreference?.workModes ?? [],
      preferredLocations: record.careerPreference?.preferredLocations ?? '',
      minimumStipendOrSalary: record.careerPreference?.minimumStipendOrSalary ?? '',
      careerGoals: record.careerPreference?.careerGoals ?? '',
    },
  };
}

export type OpportunityWithRule = Opportunity & {
  eligibilityRule: EligibilityRule | null;
};

export function mapOpportunityToDto(opp: OpportunityWithRule) {
  const rule = opp.eligibilityRule;
  return {
    id: opp.id,
    title: opp.title,
    organization: opp.organization,
    organizationDescription: opp.organizationDescription,
    category: opp.category,
    shortDescription: opp.shortDescription,
    fullDescription: opp.fullDescription,
    benefitLabel: opp.benefitLabel,
    benefitValue: opp.benefitValue,
    benefitsList: opp.benefitsList,
    isPaid: opp.isPaid,
    monthlyStipendInr: opp.monthlyStipendInr ?? undefined,
    annualBenefitInr: opp.annualBenefitInr ?? undefined,
    educationLevels: opp.educationLevels,
    fieldsOfStudy: opp.fieldsOfStudy,
    skillsTags: opp.skillsTags,
    deadlineDate: opp.deadlineDate,
    deadlineLabel: opp.deadlineLabel,
    isClosingSoon: opp.isClosingSoon,
    isRolling: opp.isRolling,
    opensDate: opp.opensDate ?? undefined,
    publishedOrder: opp.publishedOrder,
    location: opp.location,
    workMode: opp.workMode,
    availabilityNote: opp.availabilityNote,
    sourceLabel: opp.sourceLabel,
    officialUrl: opp.officialUrl,
    sourceUrl: opp.sourceUrl,
    publicationStatus: opp.publicationStatus,
    verificationStatus: opp.verificationStatus,
    isDemoRecord: opp.isDemoRecord,
    updatedAt: opp.updatedLabel,
    eligibilityRules: {
      criteriaUnpublished: rule?.criteriaUnpublished ?? false,
      educationLevels: rule?.educationLevels ?? [],
      coursesOrBranches: rule?.coursesOrBranches ?? [],
      minCgpa: rule?.minCgpa ?? undefined,
      minPercentage: rule?.minPercentage ?? undefined,
      maxAnnualIncomeInr: rule?.maxAnnualIncomeInr ?? undefined,
      requiredStates: rule?.requiredStates ?? [],
      maxAge: rule?.maxAge ?? null,
      requiredSkills: rule?.requiredSkills ?? [],
      requiresCurrentStudent: rule?.requiresCurrentStudent ?? false,
    },
    eligibilityCriteriaSummary: {
      education: opp.criteriaSummaryEducation,
      academic: opp.criteriaSummaryAcademic,
      income: opp.criteriaSummaryIncome,
      locationAndAge: opp.criteriaSummaryLocationAndAge,
    },
    mandatoryDocuments: opp.mandatoryDocuments,
    optionalDocuments: opp.optionalDocuments,
    applicationSteps: Array.isArray(opp.applicationSteps) ? opp.applicationSteps : [],
  };
}

export function mapAdminOpportunityToDto(opp: OpportunityWithRule) {
  return {
    id: opp.id,
    title: opp.title,
    organization: opp.organization,
    category: opp.category,
    benefitValue: opp.benefitValue,
    officialUrl: opp.officialUrl,
    sourceUrl: opp.sourceUrl,
    publicationStatus: opp.publicationStatus,
    verificationStatus: opp.verificationStatus,
    deadlineDate: opp.deadlineDate,
    deadlineLabel: opp.deadlineLabel,
    updatedAt: opp.updatedLabel,
    eligibilityNotes: `${opp.criteriaSummaryEducation} ${opp.criteriaSummaryAcademic}`.trim(),
    reliabilityNote: opp.reliabilityNote,
    correctionNote: opp.correctionNote ?? undefined,
    isDemoRecord: opp.isDemoRecord,
    workMode: opp.workMode,
    location: opp.location,
    shortDescription: opp.shortDescription,
  };
}

export function mapSavedOpportunityToDto(
  row: SavedOpportunity & { opportunity: Opportunity }
) {
  return {
    id: row.id,
    opportunityId: row.opportunityId,
    title: row.opportunity.title,
    organization: row.opportunity.organization,
    category: row.opportunity.category,
    matchStatus: 'preliminary',
    benefitLabel: row.opportunity.benefitLabel,
    benefitValue: row.opportunity.benefitValue,
    deadlineLabel: row.opportunity.deadlineLabel,
    location: row.opportunity.location,
    savedAtLabel: formatShortDate(row.createdAt),
    isUrgentDeadline: row.opportunity.isClosingSoon,
    reminderDateLabel: row.reminderDateLabel ?? undefined,
  };
}

export function mapTrackedApplicationToDto(
  row: TrackedApplication & {
    opportunity: Opportunity;
    checklistItems: ApplicationChecklistItem[];
    notes: ApplicationNote[];
  }
) {
  return {
    id: row.id,
    opportunityId: row.opportunityId,
    opportunityTitle: row.opportunity.title,
    organization: row.opportunity.organization,
    appliedDateLabel: row.appliedDateLabel,
    savedDateLabel: row.savedDateLabel,
    status: row.status,
    nextAction: row.nextAction,
    deadlineDateLabel: row.opportunity.deadlineLabel,
    reminderDateLabel: row.reminderDateLabel ?? undefined,
    isUrgentDeadline: row.opportunity.isClosingSoon,
    officialApplicationUrl: row.opportunity.officialUrl,
    checklist: row.checklistItems
      .sort((a, b) => a.sortOrder - b.sortOrder)
      .map((item) => ({
        id: item.id,
        label: item.label,
        completed: item.completed,
      })),
    notes: row.notes
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .map((n) => ({
        id: n.id,
        content: n.content,
        createdAt: formatShortDate(n.createdAt),
      })),
  };
}

export function mapSettingsToDto(pref: UserNotificationPreference | null) {
  return {
    emailDeadlineAlerts: pref?.emailDeadlineAlerts ?? true,
    smsDeadlineAlerts: pref?.smsDeadlineAlerts ?? false,
    weeklyDigest: pref?.weeklyDigest ?? true,
    closingSoonAlerts: pref?.closingSoonAlerts ?? true,
    newScholarshipAlerts: pref?.newScholarshipAlerts ?? true,
    newInternshipAlerts: pref?.newInternshipAlerts ?? true,
    reminderLeadDays: (pref?.reminderLeadDays as '1' | '3' | '7') ?? '3',
    useFinancialForMatching: pref?.useFinancialForMatching ?? true,
    maskSensitiveSummaries: pref?.maskSensitiveSummaries ?? true,
    showDemoLabels: pref?.showDemoLabels ?? true,
  };
}

export function mapAuditLogToDto(log: AdminAuditLog) {
  const timePart = log.createdAt.toLocaleTimeString('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
  const datePart = log.createdAt.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
  });
  return {
    id: log.id,
    action: log.action,
    entityType: log.entityType,
    entityId: log.entityId,
    timestamp: `${datePart} ${timePart}`,
    summary: log.summary,
  };
}
