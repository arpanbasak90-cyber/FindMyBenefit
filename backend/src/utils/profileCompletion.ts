export interface ProfileInputLike {
  personal?: {
    fullName?: string;
    dateOfBirth?: string;
    state?: string;
    city?: string;
  } | null;
  education?: {
    educationLevel?: string;
    institution?: string;
    course?: string;
    branch?: string;
    scoreValue?: string;
  } | null;
  financial?: {
    annualFamilyIncomeRange?: string | null;
    socialCategory?: string | null;
    financialAidInterests?: string[];
  } | null;
  skills?: Array<{ name: string }> | { technical: string[]; nonTechnical: string[]; custom: string[] } | null;
  preferences?: {
    opportunityTypes?: string[];
    workModes?: string[];
    preferredLocations?: string;
  } | null;
}

export function computeProfileCompletionPercent(input: ProfileInputLike): number {
  const p = input.personal;
  const e = input.education;
  const f = input.financial;
  const pref = input.preferences;

  const personalReady = Boolean(
    p?.fullName?.trim() && p?.dateOfBirth?.trim() && p?.state?.trim() && p?.city?.trim()
  );
  const educationReady = Boolean(
    e?.educationLevel?.trim() &&
      e?.institution?.trim() &&
      e?.course?.trim() &&
      e?.branch?.trim() &&
      e?.scoreValue?.trim()
  );
  const financialReady = Boolean(
    f?.annualFamilyIncomeRange?.trim() ||
      f?.socialCategory?.trim() ||
      (f?.financialAidInterests?.length ?? 0) > 0
  );

  let skillsCount = 0;
  if (Array.isArray(input.skills)) {
    skillsCount = input.skills.length;
  } else if (input.skills) {
    skillsCount =
      (input.skills.technical?.length ?? 0) +
      (input.skills.nonTechnical?.length ?? 0) +
      (input.skills.custom?.length ?? 0);
  }
  const skillsReady = skillsCount > 0;

  const preferencesReady = Boolean(
    (pref?.opportunityTypes?.length ?? 0) > 0 &&
      (pref?.workModes?.length ?? 0) > 0 &&
      pref?.preferredLocations?.trim()
  );

  const completed = [personalReady, educationReady, financialReady, skillsReady, preferencesReady].filter(
    Boolean
  ).length;
  return Math.round((completed / 5) * 100);
}
