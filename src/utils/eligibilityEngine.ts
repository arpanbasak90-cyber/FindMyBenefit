import type {
  CriterionAssessment,
  EligibilityBreakdown,
  MatchResult,
  OnboardingProfile,
  Opportunity,
} from '@/types';
import { EligibilityStatus } from '@/config/taxonomy';

function parseIncomeRangeUpperBound(incomeRange?: string): number | null {
  if (!incomeRange) return null;
  if (incomeRange.includes('Below ₹2,50,000')) return 250000;
  if (incomeRange.includes('₹2,50,000 – ₹5,00,000')) return 500000;
  if (incomeRange.includes('₹5,00,000 – ₹8,00,000')) return 800000;
  if (incomeRange.includes('Above ₹8,00,000')) return 1200000;
  return null;
}

function calculateAgeFromDob(dob: string): number | null {
  if (!dob) return null;
  const birth = new Date(dob);
  if (Number.isNaN(birth.getTime())) return null;
  const ref = new Date('2026-12-10');
  let age = ref.getFullYear() - birth.getFullYear();
  const m = ref.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && ref.getDate() < birth.getDate())) {
    age--;
  }
  return age >= 0 ? age : null;
}

function normalizeText(value: string): string {
  return value.toLowerCase().trim();
}

/**
 * Deterministic, transparent frontend eligibility evaluator.
 * Evaluates only rules explicitly present in opportunity.eligibilityRules
 * against the user's current OnboardingProfile. Never fabricates official decisions.
 */
export function evaluateOpportunityEligibility(
  opportunity: Opportunity,
  profile: OnboardingProfile
): MatchResult {
  const rules = opportunity.eligibilityRules;

  if (rules.criteriaUnpublished) {
    return {
      scorePercent: null,
      status: EligibilityStatus.UNKNOWN,
      summaryHeadline: 'Eligibility Unknown',
      summaryDescription:
        'Official cutoff criteria are not yet published in the source listing. Check the official portal before applying.',
      matchingQualifications: [
        profile.personal.city
          ? `Location preference includes ${profile.personal.city}`
          : 'Profile education track recorded',
      ],
      missingRequirements: ['Official eligibility cutoffs are unpublished by the issuing organization.'],
      documentsToPrepare: opportunity.mandatoryDocuments,
      recommendedNextSteps: [
        `Visit ${opportunity.sourceLabel} to confirm batch and cutoff rules before ${opportunity.deadlineLabel}.`,
      ],
      breakdown: [
        {
          id: 'unpublished',
          requirement: 'Official Cutoff Criteria',
          userProfileValue: `${profile.education.course || 'Degree'} (${profile.education.scoreValue || 'Score N/A'})`,
          assessment: 'not-available',
          explanation:
            'Cutoff rules are not disclosed in the published summary; check official website FAQ.',
        },
      ],
    };
  }

  const breakdown: EligibilityBreakdown[] = [];
  const matchingQualifications: string[] = [];
  const missingRequirements: string[] = [];

  // 1. Education Level & Course/Branch
  if (rules.educationLevels?.length || rules.coursesOrBranches?.length) {
    const userLevel = profile.education.educationLevel.trim();
    const userCourseBranch = `${profile.education.course} ${profile.education.branch}`.trim();
    const hasEdu = Boolean(userLevel || userCourseBranch);

    let assessment: CriterionAssessment = 'matched';
    let explanation = 'Your academic degree and discipline align with the listed program criteria.';

    if (!hasEdu) {
      assessment = 'missing-info';
      explanation = 'Add your education level and degree in your profile to verify this rule.';
      missingRequirements.push('Education level and degree/branch are missing from your profile.');
    } else {
      const levelMatches =
        !rules.educationLevels?.length ||
        rules.educationLevels.some((lvl) =>
          normalizeText(userLevel).includes(normalizeText(lvl)) ||
          normalizeText(lvl).includes(normalizeText(userLevel))
        );
      const courseMatches =
        !rules.coursesOrBranches?.length ||
        rules.coursesOrBranches.some((kw) =>
          normalizeText(userCourseBranch).includes(normalizeText(kw))
        );

      if (!levelMatches || !courseMatches) {
        assessment = 'not-met';
        explanation = `Listed program targets ${[...(rules.educationLevels ?? []), ...(rules.coursesOrBranches ?? [])].join(' / ')}.`;
        missingRequirements.push(
          `Reported degree (${userCourseBranch || userLevel}) may fall outside target discipline.`
        );
      } else {
        matchingQualifications.push(
          `${profile.education.course || userLevel}${profile.education.branch ? ` in ${profile.education.branch}` : ''} aligns with program criteria.`
        );
      }
    }

    breakdown.push({
      id: 'req-education',
      requirement: opportunity.eligibilityCriteriaSummary.education,
      userProfileValue: userCourseBranch
        ? `${profile.education.course} ${profile.education.branch}`.trim()
        : userLevel || 'Not provided',
      assessment,
      explanation,
    });
  }

  // 2. Current Student vs Graduate Check
  if (rules.requiresCurrentStudent) {
    const isStudent = profile.education.academicStatus === 'current_student';
    breakdown.push({
      id: 'req-student-status',
      requirement: 'Currently Enrolled Student',
      userProfileValue: isStudent ? 'Current Student' : 'Graduate / Alumni',
      assessment: isStudent ? 'matched' : 'not-met',
      explanation: isStudent
        ? 'Active student enrollment status matches requirement.'
        : 'Program specifies currently enrolled students.',
    });
    if (isStudent) {
      matchingQualifications.push(
        `Current student (${profile.education.academicOrGraduationYear})`
      );
    } else {
      missingRequirements.push('Requires active student enrollment.');
    }
  }

  // 3. Academic Score (CGPA / Percentage)
  if (rules.minCgpa !== undefined || rules.minPercentage !== undefined) {
    const raw = profile.education.scoreValue.trim().replace('%', '');
    const numeric = Number(raw);
    const hasScore = raw.length > 0 && !Number.isNaN(numeric);
    const displayScore = hasScore
      ? `${raw} ${profile.education.scoreScale === 'cgpa' ? 'CGPA' : '%'}`
      : 'Not provided';

    let assessment: CriterionAssessment = 'matched';
    let explanation = '';

    if (!hasScore) {
      assessment = 'missing-info';
      explanation = 'Add your CGPA or percentage in Education Details to check merit cutoffs.';
      missingRequirements.push('Academic marks/CGPA not provided.');
    } else {
      const equivCgpa = profile.education.scoreScale === 'cgpa' ? numeric : numeric / 10;
      const equivPct = profile.education.scoreScale === 'percentage' ? numeric : numeric * 10;
      const meetsCgpa = rules.minCgpa === undefined || equivCgpa >= rules.minCgpa;
      const meetsPct = rules.minPercentage === undefined || equivPct >= rules.minPercentage;

      if (meetsCgpa && meetsPct) {
        assessment = 'matched';
        explanation = `Your reported ${displayScore} meets the minimum academic threshold.`;
        matchingQualifications.push(`Academic standing (${displayScore}) meets cutoff.`);
      } else {
        assessment = 'not-met';
        explanation = `Your reported ${displayScore} appears below the listed minimum (${rules.minCgpa ? `${rules.minCgpa} CGPA` : `${rules.minPercentage}%`}).`;
        missingRequirements.push('Academic score is below listed threshold.');
      }
    }

    breakdown.push({
      id: 'req-score',
      requirement:
        rules.minCgpa && rules.minPercentage
          ? `Minimum ${rules.minCgpa} CGPA or ${rules.minPercentage}%`
          : rules.minCgpa
            ? `Minimum ${rules.minCgpa} CGPA`
            : `Minimum ${rules.minPercentage}% Marks`,
      userProfileValue: displayScore,
      assessment,
      explanation,
    });
  }

  // 4. Family Income Bracket (sensitive — never print raw income string in public places, only match evaluation)
  if (rules.maxAnnualIncomeInr !== undefined) {
    const upperBound = parseIncomeRangeUpperBound(profile.financial.annualFamilyIncomeRange);
    let assessment: CriterionAssessment = 'missing-info';
    let explanation =
      'Add your optional annual family income range in Financial Background to confirm this criterion.';
    let userDisplay = 'Not provided';

    if (upperBound !== null) {
      userDisplay = 'Provided (kept private)';
      if (upperBound <= rules.maxAnnualIncomeInr) {
        assessment = 'matched';
        explanation =
          'Your selected household income bracket falls within the listed threshold (official income certificate still required on portal).';
        matchingQualifications.push('Household income bracket meets need-based threshold.');
      } else {
        assessment = 'not-met';
        explanation = `Selected income bracket exceeds the ₹${rules.maxAnnualIncomeInr.toLocaleString('en-IN')} / yr limit.`;
        missingRequirements.push('Household income bracket exceeds listed ceiling.');
      }
    } else {
      missingRequirements.push('Optional annual family income range is unset in your profile.');
    }

    breakdown.push({
      id: 'req-income',
      requirement: `Family Income ≤ ₹${rules.maxAnnualIncomeInr.toLocaleString('en-IN')} / yr`,
      userProfileValue: userDisplay,
      assessment,
      explanation,
    });
  }

  // 5. Location / Domicile
  if (rules.requiredStates !== undefined) {
    const userState = profile.personal.state.trim();
    const isStateSpecific = rules.requiredStates.length > 0;
    let assessment: CriterionAssessment = 'needs-verification';
    let explanation =
      'Pan-India eligibility matches, though official portal requires valid ID/domicile proof.';

    if (!userState) {
      assessment = 'missing-info';
      explanation = 'Select your state/UT in Personal Information to confirm domicile rules.';
      missingRequirements.push('State / UT domicile is not set.');
    } else if (isStateSpecific) {
      const matchesState = rules.requiredStates.some(
        (s) => normalizeText(s) === normalizeText(userState)
      );
      if (matchesState) {
        assessment = 'needs-verification';
        explanation = `${userState} residence matches; official portal requires a valid domicile certificate.`;
        matchingQualifications.push(`${userState} domicile matches state rule.`);
      } else {
        assessment = 'not-met';
        explanation = `This program requires domicile in ${rules.requiredStates.join(', ')}.`;
        missingRequirements.push(`Requires domicile in ${rules.requiredStates.join(', ')}.`);
      }
    } else {
      matchingQualifications.push('Indian state/UT residency matches Pan-India scope.');
    }

    breakdown.push({
      id: 'req-location',
      requirement: isStateSpecific
        ? `${rules.requiredStates.join(' / ')} Domicile`
        : 'Indian Citizen / Domicile',
      userProfileValue: userState || 'Not provided',
      assessment,
      explanation,
    });
  }

  // 6. Required Skills
  if (rules.requiredSkills?.length) {
    const userSkills = [
      ...profile.skills.technical,
      ...profile.skills.nonTechnical,
      ...profile.skills.custom,
    ].map(normalizeText);
    const matchedSkills = rules.requiredSkills.filter((req) =>
      userSkills.some((us) => us.includes(normalizeText(req)) || normalizeText(req).includes(us))
    );
    const ratio = matchedSkills.length / rules.requiredSkills.length;

    let assessment: CriterionAssessment = 'matched';
    let explanation = `Your profile includes ${matchedSkills.join(', ')}.`;

    if (userSkills.length === 0) {
      assessment = 'missing-info';
      explanation = 'Add skills in Skills & Interests to evaluate technical fit.';
      missingRequirements.push('No skills added to profile.');
    } else if (ratio >= 0.5) {
      assessment = 'matched';
      matchingQualifications.push(`Skills align (${matchedSkills.join(', ')}).`);
    } else {
      assessment = 'needs-verification';
      explanation = `Recommended skills: ${rules.requiredSkills.join(', ')}. Consider highlighting related coursework.`;
      missingRequirements.push(
        `Missing preferred skills: ${rules.requiredSkills.filter((s) => !matchedSkills.includes(s)).join(', ')}.`
      );
    }

    breakdown.push({
      id: 'req-skills',
      requirement: `Skills: ${rules.requiredSkills.join(', ')}`,
      userProfileValue:
        matchedSkills.length > 0 ? matchedSkills.join(', ') : 'None of listed skills matched',
      assessment,
      explanation,
    });
  }

  // 7. Age Limit (only if defined; if null -> explicitly Not Available)
  if ('maxAge' in rules) {
    const age = calculateAgeFromDob(profile.personal.dateOfBirth);
    if (rules.maxAge === null || rules.maxAge === undefined) {
      breakdown.push({
        id: 'req-age',
        requirement: 'Maximum Age Limit',
        userProfileValue: age !== null ? `${age} years` : 'Not provided',
        assessment: 'not-available',
        explanation:
          'Age cap is not specified in the published summary; check official FAQ before applying.',
      });
    } else if (age === null) {
      breakdown.push({
        id: 'req-age',
        requirement: `Age ≤ ${rules.maxAge} years`,
        userProfileValue: 'DOB not provided',
        assessment: 'missing-info',
        explanation: 'Add your Date of Birth in Personal Information to verify age limit.',
      });
      missingRequirements.push('Date of birth missing for age limit check.');
    } else {
      const ok = age <= rules.maxAge;
      breakdown.push({
        id: 'req-age',
        requirement: `Age ≤ ${rules.maxAge} years`,
        userProfileValue: `${age} years`,
        assessment: ok ? 'matched' : 'not-met',
        explanation: ok
          ? `Age (${age}) is within the ${rules.maxAge}-year ceiling.`
          : `Age (${age}) exceeds the ${rules.maxAge}-year ceiling.`,
      });
      if (!ok) missingRequirements.push(`Exceeds maximum age of ${rules.maxAge} years.`);
    }
  }

  // Compute aggregate status & deterministic score
  const hasNotMet = breakdown.some((b) => b.assessment === 'not-met');
  const hasMissingInfo = breakdown.some((b) => b.assessment === 'missing-info');
  const matchedCount = breakdown.filter((b) => b.assessment === 'matched').length;
  const needsVerifCount = breakdown.filter((b) => b.assessment === 'needs-verification').length;
  const evaluableCount = breakdown.filter((b) => b.assessment !== 'not-available').length || 1;

  const rawScore = Math.round(((matchedCount + needsVerifCount * 0.75) / evaluableCount) * 100);
  const scorePercent = Math.min(98, Math.max(35, rawScore));

  let status: EligibilityStatus;
  let summaryHeadline: string;
  let summaryDescription: string;

  if (hasNotMet) {
    status = EligibilityStatus.NOT_ELIGIBLE;
    summaryHeadline = 'Likely Not Eligible';
    summaryDescription =
      'Available profile details appear inconsistent with one or more listed requirements. Check official rules for exceptions before applying.';
  } else if (hasMissingInfo) {
    status = EligibilityStatus.PRELIMINARY;
    summaryHeadline = 'More Information Needed';
    summaryDescription =
      'Your core profile details match, but one or more required details (such as optional income range or marks) are missing from your profile.';
  } else {
    status = EligibilityStatus.CONFIRMED;
    summaryHeadline = 'Likely Eligible';
    summaryDescription =
      'Available information appears to satisfy the listed requirements, though final verification always happens on the official portal.';
  }

  const recommendedNextSteps: string[] = [];
  if (hasMissingInfo) {
    recommendedNextSteps.push('Complete missing profile attributes to confirm full eligibility.');
  }
  if (!hasNotMet) {
    recommendedNextSteps.push(
      `Verify official guidelines and apply before ${opportunity.deadlineLabel}.`
    );
  } else {
    recommendedNextSteps.push('Review official eligibility exceptions or explore similar programs.');
  }

  return {
    scorePercent,
    status,
    summaryHeadline,
    summaryDescription,
    matchingQualifications:
      matchingQualifications.length > 0
        ? matchingQualifications
        : ['Profile basics captured; review breakdown below.'],
    missingRequirements,
    documentsToPrepare: opportunity.mandatoryDocuments,
    recommendedNextSteps,
    breakdown,
  };
}

/**
 * Deterministic relevance filter for search queries ("Search with AI" / top bar search).
 */
export function matchesSearchQuery(opportunity: Opportunity, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  const tokens = q.split(/\s+/).filter(Boolean);
  const haystack = [
    opportunity.title,
    opportunity.organization,
    opportunity.shortDescription,
    opportunity.category,
    opportunity.location,
    opportunity.workMode,
    ...opportunity.skillsTags,
    ...opportunity.fieldsOfStudy,
    ...opportunity.educationLevels,
  ]
    .join(' ')
    .toLowerCase();

  return tokens.every((t) => haystack.includes(t));
}
