import type { OnboardingProfile } from '@/types';

export interface SectionCompletionStatus {
  step: number;
  id: 'personal' | 'education' | 'financial' | 'skills' | 'preferences';
  title: string;
  editPath: string;
  isComplete: boolean;
  hasOptionalGaps: boolean;
  summary: string;
  missingItems: string[];
}

export interface ProfileCompletionReport {
  percentage: number;
  completedSectionsCount: number;
  totalSections: number;
  sections: SectionCompletionStatus[];
  allMissingItems: { label: string; editPath: string; isOptional: boolean }[];
}

export function calculateProfileCompletion(profile: OnboardingProfile): ProfileCompletionReport {
  const { personal, education, financial, skills, preferences } = profile;

  let points = 0;
  const maxPoints = 100;

  // 1. Personal (20 pts)
  const personalMissing: string[] = [];
  const personalReqComplete =
    Boolean(personal.userType) &&
    personal.fullName.trim().length > 0 &&
    personal.dateOfBirth.trim().length > 0 &&
    personal.state.trim().length > 0 &&
    personal.city.trim().length > 0;
  if (personalReqComplete) points += 16;
  else personalMissing.push('Required personal details (Name, DOB, State, City)');
  if (personal.phone?.trim()) points += 2;
  else personalMissing.push('Phone number for SMS alerts (Optional)');
  if (personal.gender?.trim()) points += 2;
  else personalMissing.push('Gender for targeted scholarships (Optional)');

  // 2. Education (20 pts)
  const eduMissing: string[] = [];
  const eduReqComplete =
    Boolean(education.academicStatus) &&
    education.educationLevel.trim().length > 0 &&
    education.institution.trim().length > 0 &&
    education.course.trim().length > 0 &&
    education.branch.trim().length > 0 &&
    education.academicOrGraduationYear.trim().length > 0 &&
    education.scoreValue.trim().length > 0;
  if (eduReqComplete) points += 20;
  else eduMissing.push('Academic degree, institution, year, and marks/CGPA');

  // 3. Financial (20 pts — all optional, never expose raw values in summaries)
  const finMissing: string[] = [];
  if (financial.annualFamilyIncomeRange?.trim()) points += 10;
  else finMissing.push('Annual family income range (Optional)');
  if (financial.socialCategory?.trim()) points += 5;
  else finMissing.push('Social / income category (Optional)');
  if (financial.financialAidInterests.length > 0) points += 5;
  else finMissing.push('Financial aid interests (Optional)');

  // 4. Skills (20 pts)
  const skillsMissing: string[] = [];
  const totalSkills = skills.technical.length + skills.nonTechnical.length + skills.custom.length;
  if (totalSkills >= 3) points += 20;
  else if (totalSkills > 0) {
    points += 12;
    skillsMissing.push('Add at least 3 skills for stronger internship matching');
  } else {
    skillsMissing.push('Select at least 1 technical or professional skill');
  }

  // 5. Preferences (20 pts)
  const prefMissing: string[] = [];
  const prefCoreComplete =
    preferences.opportunityTypes.length > 0 &&
    preferences.workModes.length > 0 &&
    preferences.preferredLocations.trim().length > 0;
  if (prefCoreComplete) points += 15;
  else prefMissing.push('Opportunity types, work mode, and preferred cities');
  if (preferences.minimumStipendOrSalary?.trim()) points += 3;
  else prefMissing.push('Minimum stipend / salary preference (Optional)');
  if (preferences.careerGoals?.trim()) points += 2;
  else prefMissing.push('Career goals summary (Optional)');

  const allSkillsList = [...skills.technical, ...skills.nonTechnical, ...skills.custom];
  const skillsSummary =
    allSkillsList.length > 0
      ? allSkillsList.length > 4
        ? `${allSkillsList.slice(0, 4).join(', ')} +${allSkillsList.length - 4}`
        : allSkillsList.join(', ')
      : 'No skills selected yet';

  const sections: SectionCompletionStatus[] = [
    {
      step: 1,
      id: 'personal',
      title: 'Personal Information',
      editPath: '/onboarding/personal',
      isComplete: personalReqComplete,
      hasOptionalGaps: personalMissing.length > 0,
      summary: personalReqComplete
        ? `${personal.fullName} • ${personal.city}, ${personal.state}`
        : 'Incomplete personal details',
      missingItems: personalMissing,
    },
    {
      step: 2,
      id: 'education',
      title: 'Education Details',
      editPath: '/onboarding/education',
      isComplete: eduReqComplete,
      hasOptionalGaps: eduMissing.length > 0,
      summary: eduReqComplete
        ? `${education.course} ${education.branch ? education.branch.split(' ')[0] : ''} • ${education.scoreValue} ${education.scoreScale === 'cgpa' ? 'CGPA' : '%'}`
        : 'Incomplete education details',
      missingItems: eduMissing,
    },
    {
      step: 3,
      id: 'financial',
      title: 'Financial Background',
      editPath: '/onboarding/financial',
      isComplete: Boolean(financial.annualFamilyIncomeRange?.trim()),
      hasOptionalGaps: finMissing.length > 0,
      summary: financial.annualFamilyIncomeRange?.trim()
        ? 'Optional income bracket saved (kept private)'
        : 'Optional income range not specified',
      missingItems: finMissing,
    },
    {
      step: 4,
      id: 'skills',
      title: 'Skills & Interests',
      editPath: '/onboarding/skills',
      isComplete: totalSkills > 0,
      hasOptionalGaps: skillsMissing.length > 0,
      summary: skillsSummary,
      missingItems: skillsMissing,
    },
    {
      step: 5,
      id: 'preferences',
      title: 'Career Preferences',
      editPath: '/onboarding/preferences',
      isComplete: prefCoreComplete,
      hasOptionalGaps: prefMissing.length > 0,
      summary:
        preferences.opportunityTypes.length > 0
          ? `${preferences.opportunityTypes.slice(0, 3).join(', ')}${preferences.opportunityTypes.length > 3 ? ` +${preferences.opportunityTypes.length - 3}` : ''}`
          : 'No preferences selected yet',
      missingItems: prefMissing,
    },
  ];

  const allMissingItems = sections.flatMap((sec) =>
    sec.missingItems.map((item) => ({
      label: `${sec.title}: ${item}`,
      editPath: sec.editPath,
      isOptional: item.includes('(Optional)'),
    }))
  );

  return {
    percentage: Math.min(maxPoints, Math.max(0, points)),
    completedSectionsCount: sections.filter((s) => s.isComplete).length,
    totalSections: sections.length,
    sections,
    allMissingItems,
  };
}
