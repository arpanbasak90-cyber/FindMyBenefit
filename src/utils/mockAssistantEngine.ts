import { OPPORTUNITY_CATEGORIES, OpportunityCategory } from '@/config/taxonomy';
import type {
  AssistantRecommendedOpportunity,
  Message,
  OnboardingProfile,
  Opportunity,
} from '@/types';
import { matchesSearchQuery } from '@/utils/eligibilityEngine';
import { calculateProfileCompletion } from '@/utils/profileCompletion';

function formatTimeNow(): string {
  const d = new Date();
  return d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
}

function toRecommendationCard(
  opp: Opportunity,
  profile: OnboardingProfile
): AssistantRecommendedOpportunity {
  const catMeta = OPPORTUNITY_CATEGORIES[opp.category];
  const why =
    opp.match.matchingQualifications[0] ??
    `Relevant to ${profile.education.course || 'your'} profile.`;

  return {
    opportunityId: opp.id,
    categoryLabel: catMeta.label,
    category: opp.category,
    matchBadgeLabel:
      opp.match.scorePercent !== null
        ? `${opp.match.scorePercent}% ${opp.match.summaryHeadline}`
        : opp.match.summaryHeadline,
    title: opp.title,
    organization: opp.organization,
    whyItMatches: why,
    stipendOrBenefit: `${opp.benefitLabel}: ${opp.benefitValue}`,
    deadlineLabel: `Due: ${opp.deadlineLabel}`,
    locationLabel: opp.location,
  };
}

/**
 * Deterministic frontend mock assistant response generator.
 * Uses only evaluated demo opportunities and the user's OnboardingProfile.
 * Never claims real LLM inference or live external verification.
 */
export function generateMockAssistantReply(
  conversationId: string,
  userPrompt: string,
  opportunities: Opportunity[],
  profile: OnboardingProfile,
  attachedDocLabel?: string | null
): Message {
  const q = userPrompt.toLowerCase();
  const completion = calculateProfileCompletion(profile);

  let matched: Opportunity[] = [];
  let introText = '';
  let followUps: string[] = [
    'Generate document checklist',
    'Identify missing profile info',
    'Find remote opportunities',
    'Compare top matches',
  ];

  // Intent 1: Missing profile info
  if (q.includes('missing') || q.includes('profile info') || q.includes('complete')) {
    const missingList = completion.allMissingItems.map((m) => m.label);
    introText =
      missingList.length === 0
        ? `Your profile is ${completion.percentage}% complete across all 5 sections. All required and optional criteria are currently filled for illustrative matching.`
        : `Your profile is currently ${completion.percentage}% complete. Items that can unlock higher-confidence matches: ${missingList.slice(0, 3).join('; ')}. (Financial details remain optional and private.)`;
    matched = [...opportunities]
      .sort((a, b) => (b.match.scorePercent ?? -1) - (a.match.scorePercent ?? -1))
      .slice(0, 2);
    followUps = [
      'Find scholarships based on my profile.',
      'Find paid internships for B.Tech students.',
      'Recommend next steps',
    ];
  }
  // Intent 2: Document checklist
  else if (q.includes('document') || q.includes('checklist') || attachedDocLabel) {
    const docMatches = opportunities.filter((o) =>
      q.includes('scholarship') ? o.category === OpportunityCategory.SCHOLARSHIP : true
    );
    const target = docMatches[0] ?? opportunities[0];
    introText = attachedDocLabel
      ? `Mock checklist guidance (using sample reference label "${attachedDocLabel}" — no document OCR is active): For "${target.title}", prepare: ${target.mandatoryDocuments.join(', ')}.`
      : `For "${target.title}" (${target.organization}), keep these mandatory documents ready: ${target.mandatoryDocuments.join(', ')}. Optional items: ${target.optionalDocuments.join(', ') || 'None listed'}.`;
    matched = [target];
    followUps = [
      'Am I eligible for government schemes?',
      'Identify missing profile info',
      'Recommend next steps',
    ];
  }
  // Intent 3: Compare top matches
  else if (q.includes('compare')) {
    matched = [...opportunities]
      .sort((a, b) => (b.match.scorePercent ?? -1) - (a.match.scorePercent ?? -1))
      .slice(0, 2);
    if (matched.length >= 2) {
      introText = `Illustrative comparison: "${matched[0].title}" offers ${matched[0].benefitValue} (Deadline: ${matched[0].deadlineLabel}, ${matched[0].match.summaryHeadline}), whereas "${matched[1].title}" offers ${matched[1].benefitValue} (Deadline: ${matched[1].deadlineLabel}, ${matched[1].match.summaryHeadline}).`;
    } else {
      introText = 'Here is the closest matching opportunity from our illustrative catalog.';
    }
  }
  // Intent 4: Category or keyword search
  else {
    const byCategory = opportunities.filter((o) => {
      if (q.includes('scholarship')) return o.category === OpportunityCategory.SCHOLARSHIP;
      if (q.includes('internship') || q.includes('intern'))
        return o.category === OpportunityCategory.INTERNSHIP;
      if (q.includes('government') || q.includes('scheme'))
        return o.category === OpportunityCategory.GOVERNMENT_SCHEME;
      if (q.includes('skill') || q.includes('fellowship'))
        return o.category === OpportunityCategory.SKILL_DEVELOPMENT;
      if (q.includes('job') || q.includes('trainee'))
        return o.category === OpportunityCategory.JOB;
      if (q.includes('education') || q.includes('laptop') || q.includes('fee'))
        return o.category === OpportunityCategory.EDUCATION_BENEFIT;
      if (q.includes('remote')) return o.location.toLowerCase().includes('remote');
      return false;
    });

    const byKeyword = opportunities.filter((o) => matchesSearchQuery(o, userPrompt));
    const combined = byCategory.length > 0 ? byCategory : byKeyword;
    matched = (combined.length > 0 ? combined : opportunities)
      .sort((a, b) => (b.match.scorePercent ?? -1) - (a.match.scorePercent ?? -1))
      .slice(0, 2);

    const eduLabel = profile.education.course
      ? `${profile.education.course} ${profile.education.branch}`.trim()
      : 'student';
    introText = `Illustrative guidance based on your ${eduLabel} profile (${profile.personal.state || 'India'}): I found ${matched.length} relevant sample ${matched.length === 1 ? 'listing' : 'listings'} matching "${userPrompt.trim()}".`;
  }

  return {
    id: `msg-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    conversationId,
    sender: 'assistant',
    content: introText,
    createdAt: formatTimeNow(),
    isAiGeneratedLabel: true,
    recommendedOpportunities: matched.map((opp) => toRecommendationCard(opp, profile)),
    followUpPrompts: followUps,
    sourceCitation: {
      organizations:
        matched.map((m) => m.organization).join(', ') || 'Illustrative Seed Catalog',
      lastVerified: 'Illustrative prototype data (not live external API)',
      disclaimer:
        'Responses are generated deterministically from sample demo data for prototype guidance only. Always verify official rules on the provider website.',
    },
  };
}
