import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  DisclaimerBanner,
  DocumentChecklist,
  EligibilityBreakdown,
} from '@/components/domain';
import { AppShell } from '@/components/layout';
import { Badge, Card, EmptyState, LinkButton, MaterialIcon } from '@/components/ui';
import { EligibilityStatus, OPPORTUNITY_CATEGORIES } from '@/config/taxonomy';
import { useOnboarding } from '@/context/OnboardingContext';
import { useUserWorkspace } from '@/context/UserWorkspaceContext';
import { evaluateOpportunityEligibility } from '@/utils/eligibilityEngine';
import { calculateProfileCompletion } from '@/utils/profileCompletion';

type PreviewOverride = 'live' | 'likely' | 'more-info' | 'not-eligible';
type DetailSection = 'sec-overview' | 'sec-eligibility' | 'sec-documents' | 'application-process';

const STATUS_STYLE_MAP: Record<
  EligibilityStatus,
  { card: string; icon: string; iconColor: string; badgeText: string; descColor: string }
> = {
  [EligibilityStatus.CONFIRMED]: {
    card: 'border-light-success bg-light-success-container',
    icon: 'check_circle',
    iconColor: 'text-light-on-success-container',
    badgeText: 'text-light-on-success-container',
    descColor: 'text-light-on-success-container',
  },
  [EligibilityStatus.PRELIMINARY]: {
    card: 'border-brand-violet bg-primary-95',
    icon: 'info',
    iconColor: 'text-light-primary',
    badgeText: 'text-brand-navy',
    descColor: 'text-brand-navy',
  },
  [EligibilityStatus.NOT_ELIGIBLE]: {
    card: 'border-light-error bg-light-error-container',
    icon: 'cancel',
    iconColor: 'text-light-on-error-container',
    badgeText: 'text-light-on-error-container',
    descColor: 'text-light-on-error-container',
  },
  [EligibilityStatus.UNKNOWN]: {
    card: 'border-light-outline-variant bg-light-surface-container-low',
    icon: 'help_outline',
    iconColor: 'text-light-on-surface-variant',
    badgeText: 'text-brand-navy',
    descColor: 'text-light-on-surface-variant',
  },
};

function computeAgeDisplay(dob: string): string {
  if (!dob) return 'Not provided';
  const b = new Date(dob);
  if (Number.isNaN(b.getTime())) return 'Not provided';
  const ref = new Date('2026-12-10');
  let age = ref.getFullYear() - b.getFullYear();
  const m = ref.getMonth() - b.getMonth();
  if (m < 0 || (m === 0 && ref.getDate() < b.getDate())) age--;
  return `${age} years`;
}

export function OpportunityDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { profile } = useOnboarding();
  const {
    opportunities,
    isSaved,
    isTracked,
    toggleSaveOpportunity,
    addToTracker,
    getDetailChecklist,
    toggleDetailChecklistItem,
    deadlineReminders,
    toggleDeadlineReminder,
  } = useUserWorkspace();

  const [previewMode, setPreviewMode] = useState<PreviewOverride>('live');
  const [lastCheckedNote, setLastCheckedNote] = useState<string | null>(null);
  const [copiedShare, setCopiedShare] = useState(false);
  const [activeSection, setActiveSection] = useState<DetailSection>('sec-overview');

  const opportunity = opportunities.find((o) => o.id === id);
  const completion = useMemo(() => calculateProfileCompletion(profile), [profile]);

  const liveMatch = useMemo(() => {
    if (!opportunity) return null;
    return evaluateOpportunityEligibility(opportunity, profile);
  }, [opportunity, profile]);

  if (!opportunity || !liveMatch) {
    return (
      <AppShell>
        <EmptyState
          icon="search_off"
          title="Opportunity not found"
          description="We could not find an illustrative listing matching this ID in the catalog."
          actions={
            <LinkButton to="/discover" variant="primary" size="md">
              Back to Discover Opportunities
            </LinkButton>
          }
        />
      </AppShell>
    );
  }

  const catMeta = OPPORTUNITY_CATEGORIES[opportunity.category];
  const saved = isSaved(opportunity.id);
  const tracked = isTracked(opportunity.id);
  const checklist = getDetailChecklist(opportunity);
  const reminderSet = deadlineReminders[opportunity.id];

  // Determine displayed assessment banner (live computed vs preview state)
  let displayedStatus = liveMatch.status;
  let displayedHeadline = liveMatch.summaryHeadline;
  let displayedDesc = liveMatch.summaryDescription;

  if (previewMode === 'likely') {
    displayedStatus = EligibilityStatus.CONFIRMED;
    displayedHeadline = 'Likely Eligible';
    displayedDesc =
      'Available information appears to satisfy the listed requirements, but final verification is still needed on the official portal.';
  } else if (previewMode === 'more-info') {
    displayedStatus = EligibilityStatus.PRELIMINARY;
    displayedHeadline = 'More Information Needed';
    displayedDesc =
      'Your core academic and residency details match, but one or more required details (such as annual family income range) are missing from your profile.';
  } else if (previewMode === 'not-eligible') {
    displayedStatus = EligibilityStatus.NOT_ELIGIBLE;
    displayedHeadline = 'Likely Not Eligible';
    displayedDesc =
      'Available information appears inconsistent with one or more listed requirements. Check official rules for exceptions before applying.';
  }

  const statusStyles = STATUS_STYLE_MAP[displayedStatus];

  function handleRunCheck() {
    setPreviewMode('live');
    setLastCheckedNote(
      `Evaluated deterministically against your current profile (${completion.percentage}% complete).`
    );
  }

  async function handleShare() {
    const shareUrl = window.location.href;
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(shareUrl);
      }
    } catch {
      // Clipboard may be restricted in non-HTTPS contexts
    }
    setCopiedShare(true);
    setTimeout(() => setCopiedShare(false), 2000);
  }

  async function handleTrackClick() {
    if (tracked) {
      navigate('/my-opportunities?tab=applications');
    } else {
      try {
        await addToTracker(opportunity!);
      } catch {
        // Error surfaced in workspaceError
      }
    }
  }

  function scrollToSection(sec: DetailSection) {
    setActiveSection(sec);
    document.getElementById(sec)?.scrollIntoView({ behavior: 'smooth' });
  }

  return (
    <AppShell>
      {/* Breadcrumb Back Link */}
      <div className="flex items-center justify-between gap-gutter-sm">
        <Link
          to="/discover"
          className="inline-flex items-center gap-1.5 font-label text-label-md text-light-on-surface-variant hover:text-brand-navy"
        >
          <MaterialIcon name="arrow_back" className="text-title-md" />
          <span>Back to Discover Opportunities</span>
        </Link>
        <span className="px-2.5 py-1 rounded-full bg-light-surface-container-low border border-light-outline-variant font-label text-label-sm text-light-on-surface-variant">
          Illustrative Sample Listing
        </span>
      </div>

      {/* Opportunity Overview Header Card */}
      <Card padding="lg" className="flex flex-col gap-gutter-lg">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-gutter-lg">
          <div className="flex items-start gap-gutter-md">
            <div className="w-14 h-14 rounded-lg bg-primary-95 border border-primary-90 text-light-primary flex items-center justify-center shrink-0">
              <MaterialIcon name={catMeta.icon} className="text-headline-md" />
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="primary">{catMeta.label}</Badge>
                <span className="font-body text-label-sm text-light-on-surface-variant">
                  {opportunity.organization}
                </span>
              </div>
              <h1 className="font-headline text-headline-lg text-brand-navy text-balance">
                {opportunity.title}
              </h1>
              <div className="flex flex-wrap items-center gap-x-gutter-lg gap-y-1.5 pt-1 font-body text-body-sm text-light-on-surface-variant">
                <span className="inline-flex items-center gap-1.5">
                  <MaterialIcon name="location_on" className="text-label-md text-brand-navy" />
                  <span>{opportunity.location}</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <MaterialIcon name="payments" className="text-label-md text-brand-navy" />
                  <span className="font-label text-brand-navy tabular-nums">
                    {opportunity.benefitValue}
                  </span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <MaterialIcon name="event" className="text-label-md text-light-warning" />
                  <span className="font-label text-brand-navy tabular-nums">
                    Deadline: {opportunity.deadlineLabel}
                  </span>
                </span>
                <a
                  href="#official-source"
                  className="inline-flex items-center gap-1 text-light-primary hover:underline"
                >
                  <MaterialIcon name="open_in_new" className="text-label-md" />
                  <span>{opportunity.sourceLabel}</span>
                </a>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-gutter-sm shrink-0">
            <button
              type="button"
              onClick={() => toggleSaveOpportunity(opportunity)}
              className={`inline-flex items-center justify-center gap-1.5 px-gutter-md py-2.5 rounded-DEFAULT border font-label text-label-md transition-colors duration-state-change ${
                saved
                  ? 'border-brand-violet text-light-primary bg-primary-95'
                  : 'border-light-outline-variant bg-light-surface-container-lowest text-brand-navy hover:border-brand-violet hover:bg-primary-95'
              }`}
            >
              <MaterialIcon
                name={saved ? 'bookmark' : 'bookmark_border'}
                filled={saved}
                className="text-title-md"
              />
              <span>{saved ? 'Saved' : 'Save'}</span>
            </button>

            <button
              type="button"
              onClick={handleShare}
              aria-label="Share opportunity"
              className="inline-flex items-center justify-center gap-1.5 px-gutter-md py-2.5 rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-lowest text-brand-navy hover:border-brand-violet hover:bg-primary-95 font-label text-label-md transition-colors duration-state-change"
            >
              <MaterialIcon name={copiedShare ? 'check' : 'share'} className="text-title-md" />
              <span>{copiedShare ? 'Link Copied' : 'Share'}</span>
            </button>

            <button
              type="button"
              onClick={handleTrackClick}
              className="inline-flex items-center justify-center gap-1.5 px-gutter-md py-2.5 rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-lowest text-brand-navy hover:border-brand-violet hover:bg-primary-95 font-label text-label-md transition-colors duration-state-change"
            >
              <MaterialIcon
                name={tracked ? 'assignment_turned_in' : 'add_task'}
                className="text-title-md text-light-primary"
              />
              <span>{tracked ? 'In Tracker' : 'Track Application'}</span>
            </button>

            <a
              href="#application-process"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('application-process');
              }}
              className="inline-flex items-center justify-center gap-2 px-gutter-lg py-2.5 rounded-DEFAULT bg-light-primary text-light-on-primary hover:bg-primary-40 active:bg-primary-30 font-label text-label-lg transition-colors duration-state-change shadow-sm"
            >
              <span>Apply on Official Website</span>
              <MaterialIcon name="open_in_new" className="text-title-md" />
            </a>
          </div>
        </div>

        {/* Safety & Verification Notice */}
        <div id="official-source">
          <DisclaimerBanner
            title="Independent Guidance Notice"
            description={`FindMyBenefit is not affiliated with ${opportunity.organization} and does not make official eligibility decisions. Always verify final requirements, dates, and terms on the official website (${opportunity.sourceUrl}) before applying.`}
          />
        </div>
      </Card>

      {/* AI Eligibility Checker Panel (Violet-Accented) */}
      <section
        id="ai-checker"
        className="bg-light-surface-container-lowest border-2 border-brand-violet rounded-xl p-gutter-lg shadow-sm flex flex-col gap-gutter-lg"
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-gutter-md">
          <div className="flex items-start gap-gutter-sm">
            <span className="w-10 h-10 rounded-DEFAULT bg-light-primary text-light-on-primary flex items-center justify-center shrink-0">
              <MaterialIcon name="auto_awesome" filled className="text-title-md" />
            </span>
            <div>
              <h2 className="font-headline text-headline-md text-brand-navy">
                Check Your Eligibility with AI
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Deterministic prototype check compares your profile against published rules to
                highlight potential matches, missing details, and verification steps—never an official
                decision.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-gutter-sm shrink-0">
            <Badge variant="primary" mono className="px-3 py-1.5">
              Profile {completion.percentage}% Complete
            </Badge>
            <button
              type="button"
              onClick={handleRunCheck}
              className="inline-flex items-center justify-center gap-2 px-gutter-lg py-2.5 rounded-DEFAULT bg-light-primary text-light-on-primary hover:bg-primary-40 font-label text-label-lg transition-colors duration-state-change shadow-sm"
            >
              <MaterialIcon name="auto_awesome" className="text-title-md" />
              <span>Check My Eligibility</span>
            </button>
          </div>
        </div>

        {lastCheckedNote && (
          <div
            role="status"
            className="px-3 py-2 rounded-DEFAULT bg-light-surface-container-low border border-primary-90 font-body text-body-sm text-brand-navy"
          >
            {lastCheckedNote}
          </div>
        )}

        {/* Profile Information Used + Status Result */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-md items-start">
          {/* Profile Attributes Evaluated (Sensitive income value never exposed) */}
          <div className="lg:col-span-5 bg-light-surface-container-low border border-light-outline-variant rounded-lg p-gutter-md flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-md text-brand-navy">
                Profile Info Used for Evaluation
              </span>
              <Link
                to="/onboarding/financial"
                className="font-label text-label-sm text-light-primary hover:underline"
              >
                Edit Profile
              </Link>
            </div>
            <ul className="flex flex-col gap-1.5 font-body text-body-sm text-brand-navy">
              <li className="flex justify-between gap-2">
                <span className="text-light-on-surface-variant">Education:</span>
                <span className="font-medium">
                  {profile.education.course || 'Not set'}{' '}
                  {profile.education.branch ? `(${profile.education.branch})` : ''}
                </span>
              </li>
              <li className="flex justify-between gap-2">
                <span className="text-light-on-surface-variant">Academic Score:</span>
                <span className="font-medium tabular-nums">
                  {profile.education.scoreValue
                    ? `${profile.education.scoreValue} ${profile.education.scoreScale === 'cgpa' ? 'CGPA' : '%'}`
                    : 'Not provided'}
                </span>
              </li>
              <li className="flex justify-between gap-2">
                <span className="text-light-on-surface-variant">State / Domicile:</span>
                <span className="font-medium">{profile.personal.state || 'Not provided'}</span>
              </li>
              <li className="flex justify-between gap-2">
                <span className="text-light-on-surface-variant">Family Income:</span>
                <span className="font-medium text-light-primary">
                  {profile.financial.annualFamilyIncomeRange
                    ? 'Provided (kept private)'
                    : 'Not specified'}
                </span>
              </li>
              <li className="flex justify-between gap-2">
                <span className="text-light-on-surface-variant">Age:</span>
                <span className="font-medium tabular-nums">
                  {computeAgeDisplay(profile.personal.dateOfBirth)}
                </span>
              </li>
            </ul>
          </div>

          {/* Assessment Status Card + State Previewer */}
          <div className="lg:col-span-7 flex flex-col gap-gutter-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-label text-label-sm text-light-on-surface-variant">
                Assessment View:
              </span>
              <div
                className="inline-flex flex-wrap gap-1.5"
                role="tablist"
                aria-label="Eligibility status preview"
              >
                {[
                  { key: 'live' as const, label: 'My Profile Result' },
                  { key: 'likely' as const, label: 'Likely Eligible' },
                  { key: 'more-info' as const, label: 'More Info Needed' },
                  { key: 'not-eligible' as const, label: 'Likely Not Eligible' },
                ].map((opt) => (
                  <button
                    key={opt.key}
                    type="button"
                    role="tab"
                    aria-selected={previewMode === opt.key}
                    onClick={() => setPreviewMode(opt.key)}
                    className={`px-2.5 py-1 rounded-full font-label text-label-sm transition-colors duration-state-change ${
                      previewMode === opt.key
                        ? 'bg-light-primary text-light-on-primary'
                        : 'bg-light-surface-container-low border border-light-outline-variant text-brand-navy hover:border-brand-violet'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div
              className={`rounded-lg border p-gutter-md flex items-start gap-gutter-sm ${statusStyles.card}`}
            >
              <MaterialIcon
                name={statusStyles.icon}
                className={`text-headline-sm shrink-0 mt-0.5 ${statusStyles.iconColor}`}
              />
              <div className="flex flex-col gap-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`font-label text-label-lg ${statusStyles.badgeText}`}>
                    {displayedHeadline}
                  </span>
                  <span className="font-mono text-mono-sm text-light-primary">
                    {previewMode === 'live' ? 'Deterministic Profile Check' : 'Simulated State'}
                  </span>
                </div>
                <p className={`font-body text-body-sm ${statusStyles.descColor}`}>{displayedDesc}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Breakdown Table & 4-Card Explanation */}
        <EligibilityBreakdown match={liveMatch} />
      </section>

      {/* Section Jump Navigation */}
      <nav
        aria-label="Opportunity detail sections"
        className="flex flex-wrap items-center gap-2 bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-2 shadow-sm"
      >
        {[
          { id: 'sec-overview' as const, label: 'Overview' },
          { id: 'sec-eligibility' as const, label: 'Eligibility Criteria' },
          { id: 'sec-documents' as const, label: 'Required Documents' },
          { id: 'application-process' as const, label: 'Application Process' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => scrollToSection(tab.id)}
            className={`px-4 py-2 rounded-DEFAULT font-label text-label-md transition-colors duration-state-change ${
              activeSection === tab.id
                ? 'bg-primary-95 text-light-primary'
                : 'text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-brand-navy'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </nav>

      {/* Structured Information Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
        {/* Left 8 Columns */}
        <div className="lg:col-span-8 flex flex-col gap-gutter-lg">
          {/* Overview */}
          <Card id="sec-overview" padding="lg" className="flex flex-col gap-gutter-md">
            <h2 className="font-headline text-headline-md text-brand-navy">Overview</h2>
            <div className="flex flex-col gap-gutter-sm">
              <h3 className="font-title text-title-md text-brand-navy">Opportunity Description</h3>
              <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                {opportunity.fullDescription}
              </p>
            </div>
            <div className="flex flex-col gap-gutter-sm">
              <h3 className="font-title text-title-md text-brand-navy">About the Organization</h3>
              <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                {opportunity.organizationDescription}
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md pt-gutter-xs">
              <div className="p-gutter-md rounded-lg bg-light-surface-container-low border border-light-outline-variant">
                <h3 className="font-label text-label-md text-brand-navy mb-1">Benefits</h3>
                <ul className="flex flex-col gap-1 font-body text-body-sm text-light-on-surface-variant">
                  {opportunity.benefitsList.map((b) => (
                    <li key={b}>• {b}</li>
                  ))}
                </ul>
              </div>
              <div className="p-gutter-md rounded-lg bg-light-surface-container-low border border-light-outline-variant">
                <h3 className="font-label text-label-md text-brand-navy mb-1">Important Dates</h3>
                <ul className="flex flex-col gap-1 font-body text-body-sm text-light-on-surface-variant tabular-nums">
                  <li>
                    • Applications Open: {opportunity.opensDate ?? 'Not available in source'}
                  </li>
                  <li>• Submission Deadline: {opportunity.deadlineLabel}</li>
                  <li>• Updated: {opportunity.updatedAt}</li>
                </ul>
              </div>
            </div>
          </Card>

          {/* Eligibility Criteria */}
          <Card id="sec-eligibility" padding="lg" className="flex flex-col gap-gutter-md">
            <h2 className="font-headline text-headline-md text-brand-navy">
              Eligibility Criteria
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
              <div className="p-gutter-md rounded-lg bg-light-surface border border-light-outline-variant">
                <span className="font-label text-label-sm text-light-primary">
                  Education Requirements
                </span>
                <p className="font-body text-body-sm text-brand-navy mt-1">
                  {opportunity.eligibilityCriteriaSummary.education}
                </p>
              </div>
              <div className="p-gutter-md rounded-lg bg-light-surface border border-light-outline-variant">
                <span className="font-label text-label-sm text-light-primary">
                  Academic Requirements
                </span>
                <p className="font-body text-body-sm text-brand-navy mt-1">
                  {opportunity.eligibilityCriteriaSummary.academic}
                </p>
              </div>
              <div className="p-gutter-md rounded-lg bg-light-surface border border-light-outline-variant">
                <span className="font-label text-label-sm text-light-primary">
                  Income Requirements
                </span>
                <p className="font-body text-body-sm text-brand-navy mt-1">
                  {opportunity.eligibilityCriteriaSummary.income}
                </p>
              </div>
              <div className="p-gutter-md rounded-lg bg-light-surface border border-light-outline-variant">
                <span className="font-label text-label-sm text-light-primary">
                  Location &amp; Age
                </span>
                <p className="font-body text-body-sm text-brand-navy mt-1">
                  {opportunity.eligibilityCriteriaSummary.locationAndAge}
                </p>
              </div>
            </div>
          </Card>

          {/* Required Documents */}
          <Card id="sec-documents" padding="lg" className="flex flex-col gap-gutter-md">
            <h2 className="font-headline text-headline-md text-brand-navy">Required Documents</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
              <div className="p-gutter-md rounded-lg bg-light-surface border border-light-outline-variant flex flex-col gap-2">
                <Badge variant="navy" className="self-start">
                  Mandatory
                </Badge>
                <ul className="flex flex-col gap-1.5 font-body text-body-sm text-brand-navy">
                  {opportunity.mandatoryDocuments.map((doc) => (
                    <li key={doc}>• {doc}</li>
                  ))}
                </ul>
              </div>
              <div className="p-gutter-md rounded-lg bg-light-surface border border-light-outline-variant flex flex-col gap-2">
                <Badge variant="primary" className="self-start">
                  Optional / If Applicable
                </Badge>
                {opportunity.optionalDocuments.length === 0 ? (
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    No optional documents listed in summary.
                  </p>
                ) : (
                  <ul className="flex flex-col gap-1.5 font-body text-body-sm text-light-on-surface-variant">
                    {opportunity.optionalDocuments.map((doc) => (
                      <li key={doc}>• {doc}</li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </Card>

          {/* Application Process */}
          <Card id="application-process" padding="lg" className="flex flex-col gap-gutter-md">
            <h2 className="font-headline text-headline-md text-brand-navy">Application Process</h2>
            <ol className="flex flex-col gap-gutter-md">
              {opportunity.applicationSteps.map((s) => (
                <li key={s.step} className="flex items-start gap-gutter-sm">
                  <span className="w-7 h-7 rounded-full bg-primary-95 text-light-primary font-mono text-mono-sm flex items-center justify-center shrink-0">
                    {s.step}
                  </span>
                  <div>
                    <p className="font-label text-label-md text-brand-navy">{s.title}</p>
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                      {s.description}
                    </p>
                  </div>
                </li>
              ))}
            </ol>

            <div className="pt-gutter-sm border-t border-light-outline-variant flex flex-wrap items-center justify-between gap-gutter-sm">
              <span className="font-body text-label-sm text-light-on-surface-variant">
                Official link (Illustrative): {opportunity.sourceUrl}
              </span>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleTrackClick}
                  className="inline-flex items-center gap-1.5 px-gutter-md py-2.5 rounded-DEFAULT bg-light-surface-container-low border border-light-outline-variant text-brand-navy hover:border-brand-violet font-label text-label-md transition-colors duration-state-change"
                >
                  <MaterialIcon
                    name={tracked ? 'assignment_turned_in' : 'add_task'}
                    className="text-label-md"
                  />
                  <span>{tracked ? 'Open in Tracker' : 'Add to Tracker'}</span>
                </button>
                <a
                  href="#official-source"
                  className="inline-flex items-center gap-2 px-gutter-lg py-2.5 rounded-DEFAULT bg-light-primary text-light-on-primary hover:bg-primary-40 font-label text-label-md transition-colors duration-state-change"
                >
                  <span>Official Source Notice</span>
                  <MaterialIcon name="open_in_new" className="text-label-md" />
                </a>
              </div>
            </div>
          </Card>
        </div>

        {/* Right 4 Columns: Quick Summary & Reminder Card */}
        <aside className="lg:col-span-4 flex flex-col gap-gutter-lg">
          <Card padding="lg" className="flex flex-col gap-gutter-md">
            <h2 className="font-headline text-headline-sm text-brand-navy">
              Application Checklist
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Track your readiness before submitting on the official website.
            </p>
            <DocumentChecklist
              items={checklist}
              onToggle={(itemId) => toggleDetailChecklistItem(opportunity, itemId)}
            />
            <button
              type="button"
              onClick={() => toggleDeadlineReminder(opportunity.id, opportunity.deadlineLabel)}
              className={`w-full py-2.5 px-gutter-md rounded-DEFAULT border font-label text-label-md transition-colors duration-state-change ${
                reminderSet
                  ? 'bg-primary-95 border-brand-violet text-light-primary'
                  : 'bg-light-surface-container-low text-brand-navy border-light-outline-variant hover:border-brand-violet hover:bg-primary-95'
              }`}
            >
              {reminderSet
                ? `Reminder Active: ${reminderSet}`
                : `Set Deadline Reminder (${opportunity.deadlineLabel})`}
            </button>
          </Card>
        </aside>
      </div>
    </AppShell>
  );
}
