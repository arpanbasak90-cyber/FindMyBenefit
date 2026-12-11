import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ApplicationStatusSelector,
  DeadlineCard,
  DocumentChecklist,
  EligibilityBadge,
  OpportunityStats,
  getApplicationStatusMeta,
  type DeadlineUrgency,
} from '@/components/domain';
import { AppShell } from '@/components/layout';
import { Badge, Card, EmptyState, LinkButton, MaterialIcon } from '@/components/ui';
import {
  ApplicationStatus,
  OPPORTUNITY_CATEGORIES,
  OPPORTUNITY_CATEGORY_LIST,
  OpportunityCategory,
} from '@/config/taxonomy';
import { useUserWorkspace } from '@/context/UserWorkspaceContext';

type ActiveTab = 'saved' | 'applications';

export function MyOpportunitiesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const {
    opportunities,
    savedOpportunities,
    trackedApplications,
    workspaceError,
    removeSavedOpportunity,
    addToTracker,
    updateApplicationStatus,
    toggleApplicationChecklistItem,
    addApplicationNote,
    deleteApplicationNote,
    removeApplication,
    toggleDeadlineReminder,
    deadlineReminders,
    isTracked,
  } = useUserWorkspace();

  const initialTab = searchParams.get('tab') === 'applications' ? 'applications' : 'saved';
  const [activeTab, setActiveTab] = useState<ActiveTab>(initialTab);
  const [savedSearch, setSavedSearch] = useState('');
  const [savedCategory, setSavedCategory] = useState<'all' | OpportunityCategory>('all');
  const [selectedAppId, setSelectedAppId] = useState<string>(
    trackedApplications[0]?.id ?? ''
  );
  const [noteInput, setNoteInput] = useState('');
  const [addOppId, setAddOppId] = useState<string>('');

  useEffect(() => {
    const paramTab = searchParams.get('tab');
    if (paramTab === 'applications' || paramTab === 'saved') {
      setActiveTab(paramTab);
    }
  }, [searchParams]);

  useEffect(() => {
    if (
      trackedApplications.length > 0 &&
      !trackedApplications.some((a) => a.id === selectedAppId)
    ) {
      setSelectedAppId(trackedApplications[0].id);
    }
  }, [trackedApplications, selectedAppId]);

  function switchTab(tab: ActiveTab) {
    setActiveTab(tab);
    setSearchParams({ tab }, { replace: true });
  }

  // Filtered saved opportunities
  const filteredSaved = useMemo(() => {
    const q = savedSearch.trim().toLowerCase();
    return savedOpportunities.filter((item) => {
      if (savedCategory !== 'all' && item.category !== savedCategory) return false;
      if (q) {
        const hay = `${item.title} ${item.organization}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [savedOpportunities, savedCategory, savedSearch]);

  // Live KPI metrics
  const kpis = useMemo(() => {
    const inProgress = trackedApplications.filter(
      (a) =>
        a.status !== ApplicationStatus.REJECTED &&
        a.status !== ApplicationStatus.WITHDRAWN &&
        a.status !== ApplicationStatus.SELECTED
    ).length;

    const completed = trackedApplications.filter(
      (a) =>
        a.status === ApplicationStatus.APPLIED ||
        a.status === ApplicationStatus.UNDER_REVIEW ||
        a.status === ApplicationStatus.SHORTLISTED ||
        a.status === ApplicationStatus.SELECTED
    ).length;

    const approaching = opportunities.filter((o) => {
      const diff =
        (new Date(o.deadlineDate).getTime() - new Date('2026-12-10').getTime()) /
        (1000 * 60 * 60 * 24);
      return diff >= 0 && diff <= 14;
    }).length;

    return [
      {
        label: 'Total Saved',
        value: savedOpportunities.length,
        sublabel: 'Bookmarked',
        sublabelTone: 'primary' as const,
      },
      {
        label: 'Applications In Progress',
        value: inProgress,
        sublabel: 'Active stages',
        sublabelTone: 'muted' as const,
      },
      {
        label: 'Deadlines Approaching',
        value: approaching,
        sublabel: 'Next 14 days',
        valueTone: 'warning' as const,
        sublabelTone: 'warning' as const,
      },
      {
        label: 'Applications Completed',
        value: completed,
        sublabel: 'Submitted',
        valueTone: 'success' as const,
        sublabelTone: 'success' as const,
      },
    ];
  }, [savedOpportunities, trackedApplications, opportunities]);

  // Stage summary counts for Tab 2
  const stageCounts = useMemo(
    () => ({
      preparing: trackedApplications.filter(
        (a) =>
          a.status === ApplicationStatus.INTERESTED ||
          a.status === ApplicationStatus.PREPARING_DOCUMENTS ||
          a.status === ApplicationStatus.READY_TO_APPLY
      ).length,
      underReview: trackedApplications.filter(
        (a) =>
          a.status === ApplicationStatus.APPLIED ||
          a.status === ApplicationStatus.UNDER_REVIEW
      ).length,
      shortlisted: trackedApplications.filter(
        (a) =>
          a.status === ApplicationStatus.SHORTLISTED ||
          a.status === ApplicationStatus.SELECTED
      ).length,
      closed: trackedApplications.filter(
        (a) =>
          a.status === ApplicationStatus.REJECTED ||
          a.status === ApplicationStatus.WITHDRAWN
      ).length,
    }),
    [trackedApplications]
  );

  // Upcoming deadlines rail computed from tracked & saved opportunities
  const deadlineItems = useMemo(() => {
    const refToday = new Date('2026-12-10').getTime();
    const relevantIds = new Set([
      ...trackedApplications.map((a) => a.opportunityId),
      ...savedOpportunities.map((s) => s.opportunityId),
    ]);

    return opportunities
      .filter((o) => relevantIds.has(o.id) && !o.isRolling)
      .sort((a, b) => a.deadlineDate.localeCompare(b.deadlineDate))
      .map((opp) => {
        const diffDays = Math.round(
          (new Date(opp.deadlineDate).getTime() - refToday) / (1000 * 60 * 60 * 24)
        );
        let urgency: DeadlineUrgency = 'upcoming';
        let badgeText = `${diffDays} days left`;
        let urgencyLabel = 'Upcoming';
        if (diffDays < 0) {
          urgency = 'overdue';
          badgeText = `Overdue • ${Math.abs(diffDays)}d ago`;
          urgencyLabel = 'High Priority';
        } else if (diffDays <= 7) {
          urgency = 'approaching';
          badgeText = `${diffDays} days left`;
          urgencyLabel = 'Approaching';
        } else if (diffDays > 25) {
          urgency = 'planned';
          urgencyLabel = 'Planned';
        }
        return {
          opportunityId: opp.id,
          title: opp.title,
          badgeText,
          urgencyLabel,
          dueText: `Due: ${opp.deadlineLabel}`,
          urgency,
        };
      });
  }, [opportunities, trackedApplications, savedOpportunities]);

  const selectedApp = trackedApplications.find((a) => a.id === selectedAppId) ?? null;
  const untrackableOpportunities = opportunities.filter((o) => !isTracked(o.id));

  async function handleTrackFromSaved(oppId: string) {
    const opp = opportunities.find((o) => o.id === oppId);
    if (!opp) return;
    const created = await addToTracker(opp);
    setSelectedAppId(created.id);
    switchTab('applications');
  }

  async function handleAddQuickApplication() {
    if (!addOppId) return;
    const opp = opportunities.find((o) => o.id === addOppId);
    if (!opp) return;
    const created = await addToTracker(opp);
    setSelectedAppId(created.id);
    setAddOppId('');
  }

  function handleAddNote(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedApp || !noteInput.trim()) return;
    addApplicationNote(selectedApp.id, noteInput);
    setNoteInput('');
  }

  return (
    <AppShell searchPlaceholder="Search saved opportunities or applications...">
      {/* Page Header & Summary KPIs */}
      <Card padding="lg" className="p-gutter-md sm:p-gutter-lg flex flex-col gap-gutter-lg">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm">
          <div className="min-w-0">
            <h1 className="font-headline text-headline-md sm:text-headline-lg text-brand-navy">
              My Opportunities
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Keep your favourite opportunities organized and stay on top of every application.
            </p>
          </div>
          <span className="self-start sm:self-auto px-3 py-1 rounded-full bg-primary-95/70 border border-primary-90 font-label text-label-sm text-brand-navy shrink-0">
            Persisted Locally (Illustrative Demo)
          </span>
        </div>

        <OpportunityStats stats={kpis} ariaLabel="Saved and tracked summary statistics" />

        {workspaceError && (
          <div
            role="alert"
            className="p-3 rounded-DEFAULT bg-light-error-container text-light-on-error-container font-body text-body-sm"
          >
            {workspaceError}
          </div>
        )}

        {/* Primary Navigation Tabs */}
        <div className="flex items-center justify-between flex-wrap gap-gutter-sm border-t border-light-outline-variant pt-gutter-md">
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="My Opportunities sections">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'saved'}
              onClick={() => switchTab('saved')}
              className={`px-3 sm:px-4 py-2 rounded-DEFAULT font-label text-label-sm sm:text-label-md transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-violet ${
                activeTab === 'saved'
                  ? 'bg-brand-navy text-brand-white'
                  : 'bg-light-surface-container-low text-brand-navy border border-light-outline-variant hover:border-brand-violet'
              }`}
            >
              Saved Opportunities ({savedOpportunities.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'applications'}
              onClick={() => switchTab('applications')}
              className={`px-3 sm:px-4 py-2 rounded-DEFAULT font-label text-label-sm sm:text-label-md transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-violet ${
                activeTab === 'applications'
                  ? 'bg-brand-navy text-brand-white'
                  : 'bg-light-surface-container-low text-brand-navy border border-light-outline-variant hover:border-brand-violet'
              }`}
            >
              My Applications ({trackedApplications.length})
            </button>
          </div>

          <Link
            to="/discover"
            className="font-label text-label-sm text-light-primary hover:underline"
          >
            + Browse More Opportunities
          </Link>
        </div>
      </Card>

      {/* Main Workspace + Right Deadlines Rail */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-gutter-lg items-start">
        {/* Left 8 Columns: Active Tab Panel */}
        <div className="xl:col-span-8 flex flex-col gap-gutter-lg min-w-0">
          {activeTab === 'saved' ? (
            <section role="tabpanel" className="flex flex-col gap-gutter-md">
              {/* Search & Category Filters */}
              <Card padding="md" className="flex flex-col gap-gutter-sm">
                <div className="relative flex-1">
                  <MaterialIcon
                    name="search"
                    className="text-title-md text-light-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  />
                  <input
                    type="search"
                    value={savedSearch}
                    onChange={(e) => setSavedSearch(e.target.value)}
                    aria-label="Filter saved opportunities"
                    placeholder="Search saved by title or organization..."
                    className="w-full rounded-DEFAULT border border-light-outline-variant bg-light-surface pl-10 pr-4 py-2 font-body text-body-sm text-brand-navy focus:border-brand-violet focus-visible:ring-2 focus-visible:ring-brand-violet focus:outline-none"
                  />
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setSavedCategory('all')}
                    className={`px-3 py-1.5 rounded-full font-label text-label-sm ${
                      savedCategory === 'all'
                        ? 'bg-light-primary text-light-on-primary'
                        : 'bg-light-surface-container-low border border-light-outline-variant text-brand-navy hover:border-brand-violet'
                    }`}
                  >
                    All
                  </button>
                  {OPPORTUNITY_CATEGORY_LIST.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setSavedCategory(cat.id)}
                      className={`px-3 py-1.5 rounded-full font-label text-label-sm ${
                        savedCategory === cat.id
                          ? 'bg-light-primary text-light-on-primary'
                          : 'bg-light-surface-container-low border border-light-outline-variant text-brand-navy hover:border-brand-violet'
                      }`}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>
              </Card>

              {/* Saved Cards Grid or Empty State */}
              {filteredSaved.length === 0 ? (
                <EmptyState
                  icon="bookmark_border"
                  title={
                    savedOpportunities.length === 0
                      ? 'No saved opportunities yet'
                      : 'No saved opportunities match your search'
                  }
                  description="Bookmark scholarships, internships, and schemes while browsing so you can compare eligibility and track deadlines here."
                  actions={
                    <>
                      {savedOpportunities.length > 0 && (
                        <button
                          type="button"
                          onClick={() => {
                            setSavedSearch('');
                            setSavedCategory('all');
                          }}
                          className="px-gutter-lg py-2.5 rounded-DEFAULT bg-light-surface-container-low border border-light-outline-variant text-brand-navy hover:border-brand-violet font-label text-label-md"
                        >
                          Clear Filters
                        </button>
                      )}
                      <LinkButton to="/discover" variant="primary" size="md">
                        Discover Opportunities
                      </LinkButton>
                    </>
                  }
                />
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md items-stretch">
                  {filteredSaved.map((item) => {
                    const catLabel = OPPORTUNITY_CATEGORIES[item.category].label;
                    const alreadyTracked = isTracked(item.opportunityId);
                    return (
                      <article
                        key={item.id}
                        className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-md h-full"
                      >
                        <div className="flex flex-col gap-gutter-sm">
                          <div className="flex items-center justify-between gap-2">
                            <Badge variant="primary">{catLabel}</Badge>
                            <EligibilityBadge status={item.matchStatus} />
                          </div>
                          <div>
                            <h2 className="font-title text-title-md text-brand-navy">
                              {item.title}
                            </h2>
                            <p className="font-body text-label-sm text-light-on-surface-variant">
                              {item.organization}
                            </p>
                          </div>
                          <dl className="grid grid-cols-2 gap-2 pt-1 text-body-sm">
                            <div>
                              <dt className="font-label text-label-sm text-light-on-surface-variant">
                                {item.benefitLabel}
                              </dt>
                              <dd className="font-label text-label-md text-brand-navy tabular-nums">
                                {item.benefitValue}
                              </dd>
                            </div>
                            <div>
                              <dt className="font-label text-label-sm text-light-on-surface-variant">
                                Deadline
                              </dt>
                              <dd
                                className={`font-label text-label-md tabular-nums ${
                                  item.isUrgentDeadline ? 'text-light-warning' : 'text-brand-navy'
                                }`}
                              >
                                {item.deadlineLabel}
                              </dd>
                            </div>
                            <div>
                              <dt className="font-label text-label-sm text-light-on-surface-variant">
                                Location
                              </dt>
                              <dd className="font-body text-body-sm text-brand-navy">
                                {item.location}
                              </dd>
                            </div>
                            <div>
                              <dt className="font-label text-label-sm text-light-on-surface-variant">
                                Saved
                              </dt>
                              <dd className="font-body text-label-sm text-light-on-surface-variant tabular-nums">
                                {item.savedAtLabel}
                              </dd>
                            </div>
                          </dl>
                        </div>

                        <footer className="flex flex-wrap items-center justify-between gap-2 pt-gutter-sm border-t border-light-outline-variant">
                          <div className="flex items-center gap-2">
                            <Link
                              to={`/opportunities/${item.opportunityId}`}
                              className="px-3 py-1.5 rounded-DEFAULT bg-light-surface-container-low border border-light-outline-variant text-brand-navy hover:border-brand-violet font-label text-label-sm"
                            >
                              View Details
                            </Link>
                            <button
                              type="button"
                              onClick={() => handleTrackFromSaved(item.opportunityId)}
                              className="px-3 py-1.5 rounded-DEFAULT bg-light-primary text-light-on-primary hover:bg-primary-40 font-label text-label-sm"
                            >
                              {alreadyTracked ? 'View in Tracker' : 'Track Application'}
                            </button>
                          </div>
                          <button
                            type="button"
                            aria-label={`Remove ${item.title} from saved`}
                            onClick={() => removeSavedOpportunity(item.opportunityId)}
                            className="p-1.5 rounded-DEFAULT text-light-on-surface-variant hover:text-light-error hover:bg-light-error-container"
                          >
                            <MaterialIcon name="delete_outline" className="text-title-md" />
                          </button>
                        </footer>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          ) : (
            <section role="tabpanel" className="flex flex-col gap-gutter-lg">
              {/* Stage Summary Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-gutter-sm">
                <div className="p-3 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant">
                  <span className="font-label text-label-sm text-light-on-surface-variant block">
                    Preparing / Ready
                  </span>
                  <span className="font-headline text-headline-sm text-brand-navy tabular-nums">
                    {stageCounts.preparing}
                  </span>
                </div>
                <div className="p-3 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant">
                  <span className="font-label text-label-sm text-light-on-surface-variant block">
                    Applied / Under Review
                  </span>
                  <span className="font-headline text-headline-sm text-light-primary tabular-nums">
                    {stageCounts.underReview}
                  </span>
                </div>
                <div className="p-3 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant">
                  <span className="font-label text-label-sm text-light-on-surface-variant block">
                    Shortlisted / Selected
                  </span>
                  <span className="font-headline text-headline-sm text-light-success tabular-nums">
                    {stageCounts.shortlisted}
                  </span>
                </div>
                <div className="p-3 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant">
                  <span className="font-label text-label-sm text-light-on-surface-variant block">
                    Closed / Withdrawn
                  </span>
                  <span className="font-headline text-headline-sm text-light-on-surface-variant tabular-nums">
                    {stageCounts.closed}
                  </span>
                </div>
              </div>

              {/* Quick Add Opportunity to Tracker */}
              {untrackableOpportunities.length > 0 && (
                <Card padding="md" className="flex flex-col sm:flex-row items-stretch sm:items-center gap-gutter-sm">
                  <select
                    aria-label="Add opportunity to tracker"
                    value={addOppId}
                    onChange={(e) => setAddOppId(e.target.value)}
                    className="flex-1 rounded-DEFAULT border border-light-outline-variant bg-light-surface px-3 py-2 font-body text-body-sm text-brand-navy focus:border-brand-violet focus:outline-none"
                  >
                    <option value="">Select an opportunity to track...</option>
                    {untrackableOpportunities.map((o) => (
                      <option key={o.id} value={o.id}>
                        {o.title} — {o.deadlineLabel}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    disabled={!addOppId}
                    onClick={handleAddQuickApplication}
                    className="px-gutter-md py-2 rounded-DEFAULT bg-light-primary text-light-on-primary hover:bg-primary-40 disabled:opacity-50 font-label text-label-md shrink-0"
                  >
                    + Add to Tracker
                  </button>
                </Card>
              )}

              {trackedApplications.length === 0 ? (
                <EmptyState
                  icon="assignment"
                  title="No applications tracked yet"
                  description="Start tracking your scholarship, internship, and scheme applications to keep deadlines and documents organized."
                  actions={
                    <LinkButton to="/discover" variant="primary" size="md">
                      Discover Opportunities
                    </LinkButton>
                  }
                />
              ) : (
                <>
                  {/* Applications Table */}
                  <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl shadow-sm overflow-hidden">
                    <div className="px-gutter-md sm:px-gutter-lg py-gutter-md border-b border-light-outline-variant flex flex-wrap items-center justify-between gap-2">
                      <h2 className="font-headline text-headline-sm text-brand-navy">
                        Tracked Applications
                      </h2>
                      <span className="font-label text-label-sm text-light-on-surface-variant">
                        Click a row to inspect details
                      </span>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[680px] text-left border-collapse">
                        <thead>
                          <tr className="bg-light-surface-container-low border-b border-light-outline-variant">
                            <th className="py-3 px-4 font-label text-label-sm text-brand-navy">
                              Opportunity
                            </th>
                            <th className="py-3 px-4 font-label text-label-sm text-brand-navy">
                              Applied Date
                            </th>
                            <th className="py-3 px-4 font-label text-label-sm text-brand-navy">
                              Current Status
                            </th>
                            <th className="py-3 px-4 font-label text-label-sm text-brand-navy">
                              Next Action
                            </th>
                            <th className="py-3 px-4 font-label text-label-sm text-brand-navy">
                              Deadline
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-light-outline-variant font-body text-body-sm">
                          {trackedApplications.map((app) => {
                            const selected = app.id === selectedApp?.id;
                            return (
                              <tr
                                key={app.id}
                                onClick={() => setSelectedAppId(app.id)}
                                className={`cursor-pointer transition-colors ${
                                  selected
                                    ? 'bg-primary-95/40 hover:bg-primary-95/60'
                                    : 'bg-light-surface-container-lowest hover:bg-light-surface-container-low'
                                }`}
                              >
                                <td className="py-3 px-4">
                                  <p className="font-label text-label-md text-brand-navy">
                                    {app.opportunityTitle}
                                  </p>
                                  <p className="font-body text-label-sm text-light-on-surface-variant">
                                    {app.organization}
                                  </p>
                                </td>
                                <td className="py-3 px-4 text-light-on-surface-variant tabular-nums">
                                  {app.appliedDateLabel ?? 'Not submitted'}
                                </td>
                                <td className="py-3 px-4">
                                  <ApplicationStatusSelector
                                    ariaLabel={`Status for ${app.opportunityTitle}`}
                                    value={app.status}
                                    onChange={(next) => updateApplicationStatus(app.id, next)}
                                  />
                                </td>
                                <td className="py-3 px-4 text-brand-navy">{app.nextAction}</td>
                                <td
                                  className={`py-3 px-4 tabular-nums ${
                                    app.isUrgentDeadline
                                      ? 'font-label text-light-warning'
                                      : 'text-brand-navy'
                                  }`}
                                >
                                  {app.deadlineDateLabel}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Expanded Application Detail Panel */}
                  {selectedApp && (
                    <Card padding="lg" className="flex flex-col gap-gutter-md">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-gutter-sm border-b border-light-outline-variant">
                        <div>
                          <span className="font-label text-label-sm text-light-primary">
                            Expanded Application View
                          </span>
                          <h3 className="font-headline text-headline-sm text-brand-navy">
                            {selectedApp.opportunityTitle}
                          </h3>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`px-3 py-1 rounded-full font-label text-label-sm ${
                              getApplicationStatusMeta(selectedApp.status).badgeClass
                            }`}
                          >
                            {getApplicationStatusMeta(selectedApp.status).label}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              toggleDeadlineReminder(
                                selectedApp.opportunityId,
                                selectedApp.deadlineDateLabel
                              )
                            }
                            className="px-3 py-1.5 rounded-DEFAULT bg-light-surface-container-low border border-light-outline-variant text-brand-navy hover:border-brand-violet font-label text-label-sm"
                          >
                            {deadlineReminders[selectedApp.opportunityId]
                              ? 'Reminder Set ✓'
                              : 'Set Reminder'}
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
                        <div className="flex flex-col gap-gutter-sm">
                          <h4 className="font-label text-label-md text-brand-navy">
                            Important Dates &amp; Follow-Up
                          </h4>
                          <ul className="flex flex-col gap-1 font-body text-body-sm text-light-on-surface-variant tabular-nums">
                            <li>• Saved: {selectedApp.savedDateLabel}</li>
                            <li>
                              • Applied: {selectedApp.appliedDateLabel ?? 'Not submitted yet'}
                            </li>
                            <li>
                              • Application Deadline:{' '}
                              <strong
                                className={
                                  selectedApp.isUrgentDeadline
                                    ? 'text-light-warning'
                                    : 'text-brand-navy'
                                }
                              >
                                {selectedApp.deadlineDateLabel}
                              </strong>
                            </li>
                            <li>
                              • Reminder:{' '}
                              {deadlineReminders[selectedApp.opportunityId] ??
                                selectedApp.reminderDateLabel ??
                                'None set'}
                            </li>
                          </ul>

                          <h4 className="font-label text-label-md text-brand-navy pt-2">
                            Required Documents Checklist
                          </h4>
                          <DocumentChecklist
                            items={selectedApp.checklist}
                            onToggle={(itemId) =>
                              toggleApplicationChecklistItem(selectedApp.id, itemId)
                            }
                          />
                        </div>

                        <div className="flex flex-col gap-gutter-sm">
                          <h4 className="font-label text-label-md text-brand-navy">
                            Personal Notes
                          </h4>
                          <div className="flex flex-col gap-2">
                            {selectedApp.notes.length === 0 ? (
                              <p className="font-body text-body-sm text-light-on-surface-variant">
                                No personal notes added yet.
                              </p>
                            ) : (
                              selectedApp.notes.map((note) => (
                                <div
                                  key={note.id}
                                  className="p-2.5 rounded-DEFAULT bg-light-surface-container-low border border-light-outline-variant flex items-start justify-between gap-2"
                                >
                                  <div>
                                    <p className="font-body text-body-sm text-brand-navy">
                                      {note.content}
                                    </p>
                                    <span className="font-mono text-mono-sm text-light-on-surface-variant">
                                      {note.createdAt}
                                    </span>
                                  </div>
                                  <button
                                    type="button"
                                    aria-label="Delete note"
                                    onClick={() => deleteApplicationNote(selectedApp.id, note.id)}
                                    className="text-light-on-surface-variant hover:text-light-error p-1"
                                  >
                                    <MaterialIcon name="close" className="text-label-md" />
                                  </button>
                                </div>
                              ))
                            )}
                          </div>
                          <form onSubmit={handleAddNote} className="flex gap-2">
                            <input
                              type="text"
                              value={noteInput}
                              onChange={(e) => setNoteInput(e.target.value)}
                              aria-label="Add a personal note or reminder"
                              placeholder="Add a personal note or reminder..."
                              className="flex-1 rounded-DEFAULT border border-light-outline-variant bg-light-surface px-3 py-2 font-body text-body-sm text-brand-navy focus:border-brand-violet focus-visible:ring-2 focus-visible:ring-brand-violet focus:outline-none"
                            />
                            <button
                              type="submit"
                              className="px-3 py-2 rounded-DEFAULT bg-light-surface-container-low border border-light-outline-variant text-brand-navy hover:border-brand-violet font-label text-label-sm"
                            >
                              Add Note
                            </button>
                          </form>
                          <Link
                            to={`/opportunities/${selectedApp.opportunityId}`}
                            className="inline-flex items-center gap-1.5 font-label text-label-sm text-light-primary hover:underline pt-1"
                          >
                            <span>View Opportunity Details &amp; Official Notice</span>
                            <MaterialIcon name="arrow_forward" className="text-label-sm" />
                          </Link>
                          <div className="pt-2">
                            <button
                              type="button"
                              onClick={() => {
                                void removeApplication(selectedApp.id);
                                setSelectedAppId('');
                              }}
                              className="inline-flex items-center gap-1.5 font-label text-label-sm text-light-error hover:underline"
                            >
                              <MaterialIcon name="delete_outline" className="text-label-sm" />
                              <span>Remove from Tracker</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    </Card>
                  )}
                </>
              )}
            </section>
          )}
        </div>

        {/* Right 4 Columns: Upcoming Deadlines Panel */}
        <aside className="xl:col-span-4 flex flex-col gap-gutter-lg">
          <Card padding="lg" className="flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-headline text-headline-sm text-brand-navy">
                  Upcoming Deadlines
                </h2>
                <p className="font-body text-label-sm text-light-on-surface-variant">
                  Saved &amp; tracked dates
                </p>
              </div>
              <MaterialIcon
                name="notifications_active"
                className="text-title-md text-light-on-surface-variant"
              />
            </div>

            {deadlineItems.length === 0 ? (
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Save or track an opportunity to see upcoming deadlines here.
              </p>
            ) : (
              <div className="flex flex-col gap-gutter-sm">
                {deadlineItems.map((item) => (
                  <DeadlineCard key={item.opportunityId} {...item} />
                ))}
              </div>
            )}
          </Card>
        </aside>
      </div>
    </AppShell>
  );
}
