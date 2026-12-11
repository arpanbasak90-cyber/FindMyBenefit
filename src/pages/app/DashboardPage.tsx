import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CategoryTabs,
  OpportunityCard,
  OpportunityStats,
} from '@/components/domain';
import { AppShell } from '@/components/layout';
import { Badge, Card, LinkButton, MaterialIcon, ProgressBar } from '@/components/ui';
import { ApplicationStatus, EligibilityStatus, OpportunityCategory } from '@/config/taxonomy';
import { useAuth } from '@/context/AuthContext';
import { useOnboarding } from '@/context/OnboardingContext';
import { useUserWorkspace } from '@/context/UserWorkspaceContext';
import { matchesSearchQuery } from '@/utils/eligibilityEngine';
import { calculateProfileCompletion } from '@/utils/profileCompletion';

export function DashboardPage() {
  const { user } = useAuth();
  const { profile } = useOnboarding();
  const { opportunities, savedOpportunities, trackedApplications, isSaved, toggleSaveOpportunity } =
    useUserWorkspace();

  const [selectedCategory, setSelectedCategory] = useState<'all' | OpportunityCategory>('all');
  const [aiQuery, setAiQuery] = useState('');
  const [submittedAiQuery, setSubmittedAiQuery] = useState<string | null>(null);

  const completion = useMemo(() => calculateProfileCompletion(profile), [profile]);

  // Live category counts
  const countsByCategory = useMemo(() => {
    const counts = {
      [OpportunityCategory.SCHOLARSHIP]: 0,
      [OpportunityCategory.INTERNSHIP]: 0,
      [OpportunityCategory.GOVERNMENT_SCHEME]: 0,
      [OpportunityCategory.JOB]: 0,
      [OpportunityCategory.SKILL_DEVELOPMENT]: 0,
      [OpportunityCategory.EDUCATION_BENEFIT]: 0,
    };
    opportunities.forEach((opp) => {
      counts[opp.category] = (counts[opp.category] ?? 0) + 1;
    });
    return counts;
  }, [opportunities]);

  // Ranked matches filtered by selected quick pill
  const displayedOpportunities = useMemo(() => {
    const list =
      selectedCategory === 'all'
        ? opportunities
        : opportunities.filter((o) => o.category === selectedCategory);
    return [...list]
      .sort((a, b) => (b.match.scorePercent ?? -1) - (a.match.scorePercent ?? -1))
      .slice(0, 4);
  }, [opportunities, selectedCategory]);

  // Live KPI metrics from centralized workspace state
  const kpiStats = useMemo(() => {
    const submittedCount = trackedApplications.filter(
      (a) =>
        a.status === ApplicationStatus.APPLIED ||
        a.status === ApplicationStatus.UNDER_REVIEW ||
        a.status === ApplicationStatus.SHORTLISTED ||
        a.status === ApplicationStatus.SELECTED
    ).length;

    const underReviewCount = trackedApplications.filter(
      (a) => a.status === ApplicationStatus.UNDER_REVIEW
    ).length;

    const upcoming30Days = opportunities.filter((o) => {
      const diff =
        (new Date(o.deadlineDate).getTime() - new Date('2026-12-10').getTime()) /
        (1000 * 60 * 60 * 24);
      return diff >= 0 && diff <= 30;
    }).length;

    return [
      {
        label: 'Applications Submitted',
        value: submittedCount,
        sublabel: `${trackedApplications.length} tracked total`,
        sublabelTone: 'success' as const,
      },
      {
        label: 'Under Review',
        value: underReviewCount,
        sublabel: 'Active status',
        sublabelTone: 'primary' as const,
      },
      {
        label: 'Upcoming Deadlines',
        value: upcoming30Days,
        sublabel: 'Next 30 days',
        sublabelTone: 'warning' as const,
      },
      {
        label: 'Saved Opportunities',
        value: savedOpportunities.length,
        sublabel: 'Bookmarked',
        sublabelTone: 'muted' as const,
      },
    ];
  }, [trackedApplications, opportunities, savedOpportunities]);

  // Upcoming deadlines timeline (sorted chronologically)
  const upcomingTimeline = useMemo(
    () =>
      [...opportunities]
        .filter((o) => !o.isRolling)
        .sort((a, b) => a.deadlineDate.localeCompare(b.deadlineDate))
        .slice(0, 3),
    [opportunities]
  );

  // Deterministic inline AI query response
  const aiMatchedList = useMemo(() => {
    if (!submittedAiQuery) return [];
    const matched = opportunities.filter((o) => matchesSearchQuery(o, submittedAiQuery));
    return (matched.length > 0 ? matched : opportunities).slice(0, 3);
  }, [submittedAiQuery, opportunities]);

  const firstMissingStep =
    completion.sections.find((s) => !s.isComplete)?.editPath ??
    completion.sections.find((s) => s.hasOptionalGaps)?.editPath ??
    '/onboarding/financial';

  return (
    <AppShell>
      {/* Welcome & Illustrative Data Notice */}
      <div className="flex flex-col gap-gutter-md">
        <div
          role="note"
          aria-label="Illustrative demo data notice"
          className="rounded-lg bg-primary-95/80 border border-primary-90 px-gutter-md py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
        >
          <div className="flex items-start sm:items-center gap-2.5 min-w-0">
            <MaterialIcon
              name="info"
              className="text-title-md text-light-primary shrink-0 mt-0.5 sm:mt-0"
            />
            <p className="font-body text-body-sm text-brand-navy leading-snug">
              <span className="font-label font-semibold">Demo Preview Mode:</span> Opportunities,
              sample organisations, stipends, and deadlines shown here are illustrative demo records.
              Always verify official portals before applying.
            </p>
          </div>
          <Link
            to="/discover"
            className="font-label text-label-sm text-light-primary hover:underline shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-violet rounded-DEFAULT px-1"
          >
            Browse Catalog →
          </Link>
        </div>

        <Card
          padding="lg"
          className="p-gutter-md sm:p-gutter-lg flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md"
        >
          <div className="flex flex-col gap-1.5 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-headline text-headline-md sm:text-headline-lg text-brand-navy">
                Good morning, {user?.displayName ?? 'Aarav'}!
              </h1>
              <Badge variant="neutral">
                Illustrative Sample Data
              </Badge>
            </div>
            <p className="font-body text-body-md text-light-on-surface-variant leading-relaxed">
              Let&apos;s discover opportunities that match your{' '}
              {profile.education.course || 'student'} profile
              {profile.personal.city ? ` in ${profile.personal.city}` : ''}.
            </p>
          </div>

          <LinkButton to="/discover" variant="primary" size="lg" className="w-full sm:w-auto shrink-0">
            <MaterialIcon name="explore" className="text-title-md" />
            <span>Explore Opportunities</span>
          </LinkButton>
        </Card>
      </div>

      {/* Main Grid: Center Workspace + Right Insights */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-gutter-lg items-start">
        {/* Left / Center Main Column */}
        <div className="xl:col-span-8 flex flex-col gap-gutter-lg min-w-0">
          {/* Application Overview KPI Strip */}
          <OpportunityStats stats={kpiStats} />

          {/* AI Personalized Matches */}
          <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-gutter-md sm:p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
            <div className="flex flex-col sm:flex-row sm:items-start lg:items-center justify-between gap-gutter-sm">
              <div className="flex items-start sm:items-center gap-2.5 min-w-0">
                <span className="w-8 h-8 rounded-DEFAULT bg-primary-95 text-light-primary flex items-center justify-center shrink-0 mt-0.5 sm:mt-0">
                  <MaterialIcon name="auto_awesome" filled className="text-title-md" />
                </span>
                <div className="min-w-0">
                  <h2 className="font-headline text-headline-md text-brand-navy">
                    Opportunities selected for you
                  </h2>
                  <p className="font-body text-body-sm text-light-on-surface-variant leading-snug">
                    Ranked by deterministic eligibility rules against your saved profile. Sample
                    listings only.
                  </p>
                </div>
              </div>
              <Link
                to="/discover"
                className="font-label text-label-md text-light-primary hover:underline shrink-0 self-start sm:self-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-violet rounded-DEFAULT px-1"
              >
                View all ({opportunities.length}) →
              </Link>
            </div>

            {/* Eligibility Confidence Legend */}
            <div className="flex flex-wrap items-center gap-x-gutter-md gap-y-1.5 px-3 py-2 rounded-DEFAULT bg-light-surface-container-low border border-light-outline-variant text-label-sm">
              <span className="inline-flex items-center gap-1.5 font-label text-label-sm text-brand-navy">
                <span className="w-2.5 h-2.5 rounded-full bg-light-success shrink-0" />
                <span>Confirmed Eligibility</span>
              </span>
              <span className="inline-flex items-center gap-1.5 font-label text-label-sm text-brand-navy">
                <span className="w-2.5 h-2.5 rounded-full bg-light-primary shrink-0" />
                <span>Preliminary Match (verify missing info)</span>
              </span>
              <span className="inline-flex items-center gap-1.5 font-label text-label-sm text-light-on-surface-variant">
                <span className="w-2.5 h-2.5 rounded-full bg-light-outline shrink-0" />
                <span>Unlisted / Unknown Info</span>
              </span>
            </div>

            {/* Quick Category Pills */}
            <CategoryTabs
              variant="pills"
              activeCategory={selectedCategory}
              onSelect={setSelectedCategory}
              countsByCategory={countsByCategory}
              totalCount={opportunities.length}
            />

            {/* Opportunity Cards Grid */}
            {displayedOpportunities.length === 0 ? (
              <div className="p-gutter-lg rounded-lg bg-light-surface-container-low border border-light-outline-variant text-center">
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  No opportunities in this category yet.{' '}
                  <button
                    type="button"
                    onClick={() => setSelectedCategory('all')}
                    className="font-label text-light-primary hover:underline"
                  >
                    Show all
                  </button>
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md lg:gap-5 items-stretch">
                {displayedOpportunities.map((opp) => (
                  <OpportunityCard
                    key={opp.id}
                    variant="dashboard"
                    opportunity={opp}
                    saved={isSaved(opp.id)}
                    onToggleSave={toggleSaveOpportunity}
                  />
                ))}
              </div>
            )}
          </section>

          {/* AI Assistant Widget */}
          <section className="bg-brand-navy text-brand-white rounded-xl p-gutter-md sm:p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
            <div className="flex items-start gap-gutter-sm">
              <span className="w-10 h-10 rounded-DEFAULT bg-secondary-20 text-primary-80 flex items-center justify-center shrink-0">
                <MaterialIcon name="auto_awesome" filled className="text-title-md" />
              </span>
              <div className="min-w-0">
                <h2 className="font-headline text-headline-sm text-brand-white">
                  Need help finding the right opportunity?
                </h2>
                <p className="font-body text-body-sm text-secondary-90 leading-relaxed">
                  Search our illustrative catalog by skill, degree, or category, or jump to the
                  full assistant.
                </p>
              </div>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                const q = aiQuery.trim();
                if (!q) return;
                setSubmittedAiQuery(q);
              }}
              className="flex flex-col sm:flex-row gap-gutter-sm"
            >
              <input
                type="text"
                value={aiQuery}
                onChange={(e) => setAiQuery(e.target.value)}
                aria-label="Ask FindMyBenefit AI"
                placeholder="Ask anything about scholarships, internships or jobs..."
                className="flex-1 min-w-0 rounded-DEFAULT border border-secondary-30 bg-secondary-10 px-gutter-md py-2.5 font-body text-body-md text-brand-white placeholder:text-secondary-90 focus:border-primary-80 focus:ring-2 focus:ring-primary-80 focus:outline-none"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 px-gutter-lg py-2.5 rounded-DEFAULT bg-brand-white text-brand-navy hover:bg-primary-95 font-label text-label-lg transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-80 shrink-0"
              >
                <MaterialIcon name="auto_awesome" className="text-title-md text-light-primary" />
                <span>Ask FindMyBenefit AI</span>
              </button>
            </form>

            {submittedAiQuery && (
              <div className="rounded-lg bg-secondary-20 border border-secondary-30 p-gutter-md flex flex-col gap-2">
                <p className="font-body text-body-sm text-secondary-90">
                  Prototype match summary for &ldquo;{submittedAiQuery}&rdquo; based on your{' '}
                  {profile.education.course || 'student'} profile ({profile.personal.state}):
                </p>
                <ul className="flex flex-col gap-1.5">
                  {aiMatchedList.map((item) => (
                    <li
                      key={item.id}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-2 text-body-sm"
                    >
                      <Link
                        to={`/opportunities/${item.id}`}
                        className="font-label text-primary-80 hover:underline min-w-0 break-words"
                      >
                        {item.title}
                      </Link>
                      <span className="font-mono text-mono-sm text-secondary-90 shrink-0">
                        {item.match.summaryHeadline}
                      </span>
                    </li>
                  ))}
                </ul>
                <div className="pt-1 flex justify-end">
                  <Link
                    to="/assistant"
                    className="font-label text-label-sm text-primary-80 hover:underline"
                  >
                    Open AI Assistant →
                  </Link>
                </div>
              </div>
            )}
          </section>
        </div>

        {/* Right-Side Insights Column */}
        <aside className="xl:col-span-4 flex flex-col gap-gutter-lg min-w-0">
          {/* Profile Completion Card */}
          <Card padding="lg" className="p-gutter-md sm:p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-headline text-headline-sm text-brand-navy">
                Profile Completion
              </h2>
              <Badge variant={completion.percentage === 100 ? 'success' : 'primary'} mono>
                {completion.percentage}%
              </Badge>
            </div>

            <ProgressBar
              value={completion.percentage}
              tone={completion.percentage === 100 ? 'success' : 'primary'}
              label="Profile completion"
            />

            <p className="font-body text-body-sm text-light-on-surface-variant">
              {completion.percentage === 100
                ? 'Your profile is 100% complete for all preliminary & confirmed checks.'
                : 'Complete the remaining items to turn preliminary matches into confirmed eligibility.'}
            </p>

            <ul className="flex flex-col gap-2 text-body-sm">
              {completion.sections
                .filter((s) => s.id !== 'financial')
                .map((sec) => (
                  <li
                    key={sec.id}
                    className={`flex items-center gap-2 ${
                      sec.isComplete
                        ? 'text-light-on-surface-variant'
                        : 'text-brand-navy font-medium'
                    }`}
                  >
                    <MaterialIcon
                      name={sec.isComplete ? 'check_circle' : 'radio_button_unchecked'}
                      className={`text-label-md ${
                        sec.isComplete ? 'text-light-success' : 'text-light-primary'
                      }`}
                    />
                    <span>{sec.title}</span>
                  </li>
                ))}
              {!profile.financial.annualFamilyIncomeRange && (
                <li className="flex items-center gap-2 text-brand-navy font-medium">
                  <MaterialIcon
                    name="radio_button_unchecked"
                    className="text-label-md text-light-primary"
                  />
                  <span>Add optional family income range</span>
                </li>
              )}
              {!profile.preferences.minimumStipendOrSalary && (
                <li className="flex items-center gap-2 text-brand-navy font-medium">
                  <MaterialIcon
                    name="radio_button_unchecked"
                    className="text-label-md text-light-primary"
                  />
                  <span>Confirm preferred stipend range</span>
                </li>
              )}
            </ul>

            <Link
              to={firstMissingStep}
              className="w-full inline-flex items-center justify-center gap-2 px-gutter-md py-2.5 rounded-DEFAULT bg-light-surface-container-low text-brand-navy border border-light-outline-variant hover:border-brand-violet hover:bg-primary-95 font-label text-label-md transition-colors duration-state-change"
            >
              <span>Complete Profile</span>
              <MaterialIcon name="arrow_forward" className="text-label-md" />
            </Link>
          </Card>

          {/* Upcoming Deadlines Timeline */}
          <Card padding="lg" className="p-gutter-md sm:p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-headline-sm text-brand-navy">
                Upcoming Deadlines
              </h2>
              <Link
                to="/my-opportunities"
                aria-label="Open application tracker"
                className="text-light-on-surface-variant hover:text-brand-navy"
              >
                <MaterialIcon name="event" className="text-title-md" />
              </Link>
            </div>

            <ol className="flex flex-col gap-gutter-md border-l-2 border-light-outline-variant pl-gutter-md ml-2">
              {upcomingTimeline.map((opp) => {
                const dotColor = opp.isClosingSoon
                  ? 'bg-light-warning'
                  : opp.match.status === EligibilityStatus.CONFIRMED
                    ? 'bg-light-success'
                    : 'bg-light-primary';
                const statusTag = opp.isClosingSoon
                  ? 'Closing Soon'
                  : opp.match.status === EligibilityStatus.CONFIRMED
                    ? 'Eligible'
                    : 'Preliminary';
                return (
                  <li key={opp.id} className="relative flex flex-col gap-0.5 min-w-0">
                    <span
                      className={`absolute -left-[21px] top-1 w-2.5 h-2.5 rounded-full ${dotColor}`}
                    />
                    <span
                      className={`font-mono text-mono-sm tabular-nums ${
                        opp.isClosingSoon ? 'text-light-warning' : 'text-light-on-surface-variant'
                      }`}
                    >
                      {opp.deadlineLabel} • {statusTag}
                    </span>
                    <Link
                      to={`/opportunities/${opp.id}`}
                      className="font-label text-label-md text-brand-navy hover:text-light-primary break-words"
                    >
                      {opp.title}
                    </Link>
                    <span className="font-body text-label-sm text-light-on-surface-variant">
                      {opp.organization}
                    </span>
                  </li>
                );
              })}
            </ol>
          </Card>

          {/* Personalized Insights */}
          <Card padding="lg" className="p-gutter-md sm:p-gutter-lg flex flex-col gap-gutter-md">
            <h2 className="font-headline text-headline-sm text-brand-navy">
              Personalized Insights
            </h2>

            <div className="flex flex-col gap-gutter-sm">
              <div className="p-3 rounded-lg bg-light-surface-container-low border border-light-outline-variant flex items-start gap-2.5">
                <MaterialIcon
                  name="trending_up"
                  className="text-title-md text-light-primary shrink-0 mt-0.5"
                />
                <div>
                  <p className="font-label text-label-md text-brand-navy">Skill alignment</p>
                  <p className="font-body text-label-sm text-light-on-surface-variant">
                    Your {profile.skills.technical.slice(0, 3).join(', ') || 'selected'} skills
                    match {opportunities.filter((o) => o.category === OpportunityCategory.INTERNSHIP).length}{' '}
                    illustrative internship tracks.
                  </p>
                </div>
              </div>

              <div className="p-3 rounded-lg bg-light-surface-container-low border border-light-outline-variant flex items-start gap-2.5">
                <MaterialIcon
                  name="new_releases"
                  className="text-title-md text-light-success shrink-0 mt-0.5"
                />
                <div>
                  <p className="font-label text-label-md text-brand-navy">
                    Confirmed eligibility matches
                  </p>
                  <p className="font-body text-label-sm text-light-on-surface-variant">
                    {
                      opportunities.filter(
                        (o) => o.match.status === EligibilityStatus.CONFIRMED
                      ).length
                    }{' '}
                    illustrative listings currently satisfy your core profile rules.
                  </p>
                </div>
              </div>

              <div className="p-3 rounded-lg bg-light-surface-container-low border border-light-outline-variant flex items-start gap-2.5">
                <MaterialIcon
                  name="tips_and_updates"
                  className="text-title-md text-light-primary shrink-0 mt-0.5"
                />
                <div>
                  <p className="font-label text-label-md text-brand-navy">Profile suggestion</p>
                  <p className="font-body text-label-sm text-light-on-surface-variant">
                    {profile.financial.annualFamilyIncomeRange
                      ? 'Optional income bracket saved—need-based scholarships are evaluated.'
                      : 'Set your optional family income bracket to unlock need-based state and foundation grants.'}
                  </p>
                </div>
              </div>
            </div>
          </Card>
        </aside>
      </div>
    </AppShell>
  );
}
