import { useCallback, useEffect, useMemo, useState } from 'react';
import { KpiCard } from '@/components/domain';
import { AdminShell } from '@/components/layout';
import { Badge, Button, Card, EmptyState, MaterialIcon } from '@/components/ui';
import {
  OPPORTUNITY_CATEGORIES,
  OPPORTUNITY_CATEGORY_LIST,
  OpportunityCategory,
  PublicationStatus,
  VerificationStatus,
} from '@/config/taxonomy';
import {
  adminApi,
  type AdminAuditEntryDto,
  type AdminOpportunityDto,
  type AdminOverviewDto,
} from '@/services/api';
import type { User } from '@/types';
import {
  filterAndSortAdminOpportunities,
  type AdminOpportunityItem,
  type AdminSortField,
} from '@/utils/adminStore';

type DateRangeKey = '30d' | '7d' | '90d';

const RANGE_ANALYTICS: Record<
  DateRangeKey,
  { activeUsers: string; trackers: string; reviewedThisWeek: number; bars: number[] }
> = {
  '7d': {
    activeUsers: '194',
    trackers: '312 active trackers',
    reviewedThisWeek: 6,
    bars: [28, 36, 44, 52, 64, 72],
  },
  '30d': {
    activeUsers: '418',
    trackers: '892 active trackers',
    reviewedThisWeek: 14,
    bars: [36, 50, 58, 72, 86, 100],
  },
  '90d': {
    activeUsers: '842',
    trackers: '1,420 active trackers',
    reviewedThisWeek: 39,
    bars: [45, 58, 70, 82, 92, 100],
  },
};

const PUB_BADGE_MAP: Record<PublicationStatus, { label: string; variant: 'success' | 'warning' | 'neutral' | 'error' }> = {
  [PublicationStatus.PUBLISHED]: { label: 'Published', variant: 'success' },
  [PublicationStatus.PENDING_REVIEW]: { label: 'Pending Review', variant: 'warning' },
  [PublicationStatus.DRAFT]: { label: 'Draft', variant: 'neutral' },
  [PublicationStatus.EXPIRED]: { label: 'Expired', variant: 'neutral' },
  [PublicationStatus.REJECTED]: { label: 'Rejected', variant: 'error' },
};

const VERIF_BADGE_MAP: Record<VerificationStatus, { label: string; variant: 'success' | 'warning' | 'neutral' | 'error' }> = {
  [VerificationStatus.VERIFIED]: { label: 'Verified', variant: 'success' },
  [VerificationStatus.PENDING_REVIEW]: { label: 'Pending Review', variant: 'warning' },
  [VerificationStatus.UNVERIFIED]: { label: 'Unverified', variant: 'neutral' },
  [VerificationStatus.REJECTED]: { label: 'Rejected', variant: 'error' },
};

type ConfirmAction =
  | { kind: 'publish'; item: AdminOpportunityDto }
  | { kind: 'unpublish'; item: AdminOpportunityDto }
  | { kind: 'archive'; item: AdminOpportunityDto }
  | { kind: 'delete'; item: AdminOpportunityDto }
  | { kind: 'reject-source'; item: AdminOpportunityDto }
  | null;

interface OpportunityFormDraft {
  editingId: string | null;
  title: string;
  organization: string;
  category: OpportunityCategory;
  benefitValue: string;
  deadlineDate: string;
  officialUrl: string;
  sourceUrl: string;
  eligibilityNotes: string;
}

const EMPTY_FORM: OpportunityFormDraft = {
  editingId: null,
  title: '',
  organization: '',
  category: OpportunityCategory.SCHOLARSHIP,
  benefitValue: '',
  deadlineDate: '',
  officialUrl: '',
  sourceUrl: '',
  eligibilityNotes: '',
};

export function AdminDashboardPage() {
  const [overview, setOverview] = useState<AdminOverviewDto | null>(null);
  const [opportunities, setOpportunities] = useState<AdminOpportunityDto[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [auditLog, setAuditLog] = useState<AdminAuditEntryDto[]>([]);
  const [isLoadingAdmin, setIsLoadingAdmin] = useState(true);
  const [adminError, setAdminError] = useState<string | null>(null);
  const [isMutating, setIsMutating] = useState(false);

  const [globalSearch, setGlobalSearch] = useState('');
  const [dateRange, setDateRange] = useState<DateRangeKey>('30d');

  // Opportunity Management table controls
  const [oppCategoryFilter, setOppCategoryFilter] = useState<'all' | OpportunityCategory>('all');
  const [oppPubFilter, setOppPubFilter] = useState<'all' | PublicationStatus>('all');
  const [oppSort, setOppSort] = useState<AdminSortField>('updated');

  // User Management table controls
  const [userSearch, setUserSearch] = useState('');
  const [userStatusFilter, setUserStatusFilter] = useState<'all' | 'Active' | 'Pending'>('all');

  // Modals & forms
  const [inspectedItem, setInspectedItem] = useState<AdminOpportunityDto | null>(null);
  const [confirmAction, setConfirmAction] = useState<ConfirmAction>(null);
  const [correctionTargetId, setCorrectionTargetId] = useState<string | null>(null);
  const [correctionDraft, setCorrectionDraft] = useState('');

  const [formDraft, setFormDraft] = useState<OpportunityFormDraft>(EMPTY_FORM);
  const [formError, setFormError] = useState('');
  const [adminFeedback, setAdminFeedback] = useState<string | null>(null);

  const loadAllAdminData = useCallback(async () => {
    setIsLoadingAdmin(true);
    setAdminError(null);
    try {
      const [ovRes, oppsRes, usersRes, logsRes] = await Promise.all([
        adminApi.getOverview(),
        adminApi.listOpportunities({ limit: 100 }),
        adminApi.listUsers({ limit: 100 }),
        adminApi.listAuditLogs(),
      ]);
      setOverview(ovRes.overview);
      setOpportunities(oppsRes.items);
      setUsers(usersRes.items);
      setAuditLog(logsRes.items);
    } catch (err) {
      setAdminError(
        err instanceof Error ? err.message : 'Unable to load admin console data from backend.'
      );
    } finally {
      setIsLoadingAdmin(false);
    }
  }, []);

  useEffect(() => {
    void loadAllAdminData();
  }, [loadAllAdminData]);

  const combinedOppSearch = globalSearch.trim() || '';
  const combinedUserSearch = userSearch.trim() || globalSearch.trim();

  const filteredOpps = useMemo(
    () =>
      filterAndSortAdminOpportunities(opportunities as AdminOpportunityItem[], {
        search: combinedOppSearch,
        category: oppCategoryFilter,
        pubStatus: oppPubFilter,
        sortBy: oppSort,
      }),
    [opportunities, combinedOppSearch, oppCategoryFilter, oppPubFilter, oppSort]
  );

  const filteredUsers = useMemo(() => {
    const q = combinedUserSearch.toLowerCase();
    return users.filter((u) => {
      if (userStatusFilter === 'Active' && u.accountStatus !== 'active') return false;
      if (userStatusFilter === 'Pending' && u.accountStatus !== 'pending') return false;
      if (q) {
        const hay = `${u.id} ${u.fullName} ${u.email}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [users, combinedUserSearch, userStatusFilter]);

  const verificationQueue = useMemo(
    () =>
      opportunities.filter(
        (o) =>
          o.verificationStatus === VerificationStatus.PENDING_REVIEW ||
          o.verificationStatus === VerificationStatus.UNVERIFIED
      ),
    [opportunities]
  );

  const publishedCount =
    overview?.publishedOpportunities ??
    opportunities.filter((o) => o.publicationStatus === PublicationStatus.PUBLISHED).length;

  const expiringCount =
    overview?.expiringWithin7Days ??
    opportunities.filter((o) => {
      if (
        o.publicationStatus === PublicationStatus.EXPIRED ||
        o.publicationStatus === PublicationStatus.REJECTED
      ) {
        return false;
      }
      const diff =
        (new Date(o.deadlineDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24);
      return diff >= 0 && diff <= 7;
    }).length;

  const rangeMetrics = RANGE_ANALYTICS[dateRange];

  async function handleSaveOpportunityForm(targetStatus: PublicationStatus) {
    if (!formDraft.title.trim() || !formDraft.organization.trim() || !formDraft.deadlineDate) {
      setFormError('Title, organization name, and deadline date are required.');
      return;
    }
    const rawUrl = formDraft.sourceUrl.trim() || formDraft.officialUrl.trim() || 'https://demo-portal.org';
    const normalizedOfficialUrl = /^https?:\/\//i.test(rawUrl) ? rawUrl : `https://${rawUrl}`;
    const cleanSource = normalizedOfficialUrl.replace(/^https?:\/\//i, '').split('/')[0] || 'demo-portal.org';

    setFormError('');
    setIsMutating(true);
    try {
      if (formDraft.editingId) {
        await adminApi.updateOpportunity(formDraft.editingId, {
          title: formDraft.title.trim(),
          organization: formDraft.organization.trim(),
          category: formDraft.category,
          benefitValue: formDraft.benefitValue.trim() || 'See official portal',
          deadlineDate: formDraft.deadlineDate,
          officialUrl: normalizedOfficialUrl,
          sourceUrl: cleanSource,
          eligibilityNotes: formDraft.eligibilityNotes.trim() || 'Refer to official portal.',
          publicationStatus: targetStatus,
          verificationStatus:
            targetStatus === PublicationStatus.PENDING_REVIEW
              ? VerificationStatus.PENDING_REVIEW
              : VerificationStatus.UNVERIFIED,
        });
        setAdminFeedback(`Updated "${formDraft.title.trim()}" in PostgreSQL.`);
      } else {
        await adminApi.createOpportunity({
          title: formDraft.title.trim(),
          organization: formDraft.organization.trim(),
          category: formDraft.category,
          benefitValue: formDraft.benefitValue.trim() || 'See details',
          deadlineDate: formDraft.deadlineDate,
          officialUrl: normalizedOfficialUrl,
          sourceUrl: cleanSource,
          eligibilityNotes: formDraft.eligibilityNotes.trim() || 'Submitted via Admin Console.',
          publicationStatus: targetStatus,
        });
        setAdminFeedback(
          `Created "${formDraft.title.trim()}" as ${
            targetStatus === PublicationStatus.DRAFT ? 'Draft' : 'Pending Review'
          } (starts Unverified).`
        );
      }
      setFormDraft(EMPTY_FORM);
      await loadAllAdminData();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to save opportunity.');
    } finally {
      setIsMutating(false);
    }
  }

  function startEditItem(item: AdminOpportunityDto) {
    setFormDraft({
      editingId: item.id,
      title: item.title,
      organization: item.organization,
      category: item.category,
      benefitValue: item.benefitValue,
      deadlineDate: item.deadlineDate,
      officialUrl: item.officialUrl,
      sourceUrl: item.officialUrl,
      eligibilityNotes: item.eligibilityNotes,
    });
    setFormError('');
    document.getElementById('add-opportunity')?.scrollIntoView({ behavior: 'smooth' });
  }

  async function executeConfirmAction() {
    if (!confirmAction) return;
    const { kind, item } = confirmAction;
    setIsMutating(true);
    setAdminError(null);
    try {
      if (kind === 'publish') {
        await adminApi.updateOpportunity(item.id, {
          publicationStatus: PublicationStatus.PUBLISHED,
          verificationStatus: VerificationStatus.VERIFIED,
        });
        setAdminFeedback(`Published "${item.title}" and marked as Verified.`);
      } else if (kind === 'unpublish') {
        await adminApi.updateOpportunity(item.id, {
          publicationStatus: PublicationStatus.DRAFT,
        });
        setAdminFeedback(`Moved "${item.title}" to Draft.`);
      } else if (kind === 'archive') {
        await adminApi.updateOpportunity(item.id, {
          publicationStatus: PublicationStatus.EXPIRED,
        });
        setAdminFeedback(`Archived "${item.title}".`);
      } else if (kind === 'reject-source') {
        await adminApi.updateOpportunity(item.id, {
          publicationStatus: PublicationStatus.REJECTED,
          verificationStatus: VerificationStatus.REJECTED,
        });
        setAdminFeedback(`Rejected source for "${item.title}".`);
      } else if (kind === 'delete') {
        await adminApi.deleteOpportunity(item.id);
        setAdminFeedback(`Deleted "${item.title}".`);
      }
      setConfirmAction(null);
      await loadAllAdminData();
    } catch (err) {
      setAdminError(err instanceof Error ? err.message : 'Unable to execute admin action.');
      setConfirmAction(null);
    } finally {
      setIsMutating(false);
    }
  }

  async function handleVerifySource(item: AdminOpportunityDto) {
    setIsMutating(true);
    setAdminError(null);
    try {
      await adminApi.updateOpportunity(item.id, {
        verificationStatus: VerificationStatus.VERIFIED,
        reliabilityNote: 'Verified by Admin',
      });
      setAdminFeedback(`Marked "${item.title}" as Verified.`);
      await loadAllAdminData();
    } catch (err) {
      setAdminError(err instanceof Error ? err.message : 'Unable to verify source.');
    } finally {
      setIsMutating(false);
    }
  }

  async function handleSaveCorrection(item: AdminOpportunityDto) {
    if (!correctionDraft.trim()) return;
    setIsMutating(true);
    setAdminError(null);
    try {
      await adminApi.updateOpportunity(item.id, {
        correctionNote: correctionDraft.trim(),
        publicationStatus: PublicationStatus.PENDING_REVIEW,
      });
      setCorrectionTargetId(null);
      setCorrectionDraft('');
      setAdminFeedback(`Saved correction note for "${item.title}".`);
      await loadAllAdminData();
    } catch (err) {
      setAdminError(err instanceof Error ? err.message : 'Unable to save correction note.');
    } finally {
      setIsMutating(false);
    }
  }

  // Category breakdown counts for Analytics panel
  const categoryStats = useMemo(() => {
    if (overview?.categoryBreakdown) return overview.categoryBreakdown;
    const total = opportunities.length || 1;
    const scholarships = opportunities.filter(
      (o) => o.category === OpportunityCategory.SCHOLARSHIP
    ).length;
    const internships = opportunities.filter(
      (o) => o.category === OpportunityCategory.INTERNSHIP
    ).length;
    const schemesAndSkills = opportunities.filter(
      (o) =>
        o.category === OpportunityCategory.GOVERNMENT_SCHEME ||
        o.category === OpportunityCategory.SKILL_DEVELOPMENT ||
        o.category === OpportunityCategory.EDUCATION_BENEFIT
    ).length;

    return {
      scholarships,
      scholarshipsPct: Math.round((scholarships / total) * 100),
      internships,
      internshipsPct: Math.round((internships / total) * 100),
      schemesAndSkills,
      schemesPct: Math.round((schemesAndSkills / total) * 100),
    };
  }, [overview, opportunities]);

  return (
    <AdminShell
      searchQuery={globalSearch}
      onSearchChange={setGlobalSearch}
      pendingVerificationCount={verificationQueue.length}
    >
      {/* Dashboard Header */}
      <section className="flex flex-col md:flex-row md:items-center justify-between gap-gutter-md">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-headline text-headline-md sm:text-headline-lg text-brand-navy">
              Admin Dashboard
            </h1>
            <Badge variant="neutral">Server-Enforced RBAC • Database Connected</Badge>
          </div>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Monitor and manage the FindMyBenefit catalog. Seeded listings remain clearly marked as
            illustrative demo records.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-gutter-sm">
          <select
            aria-label="Date range"
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value as DateRangeKey)}
            className="rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 font-label text-label-sm text-brand-navy focus:border-brand-violet focus-visible:ring-2 focus-visible:ring-brand-violet focus:outline-none"
          >
            <option value="30d">Last 30 Days</option>
            <option value="7d">Last 7 Days</option>
            <option value="90d">Last 90 Days</option>
          </select>
          <Button
            variant="secondary"
            size="sm"
            disabled={isLoadingAdmin}
            onClick={() => void loadAllAdminData()}
          >
            {isLoadingAdmin ? 'Refreshing...' : 'Refresh Data'}
          </Button>
          <a
            href="#add-opportunity"
            className="inline-flex items-center gap-1.5 px-gutter-md py-2 rounded-DEFAULT bg-light-primary text-light-on-primary hover:bg-primary-40 font-label text-label-md shadow-sm"
          >
            <MaterialIcon name="add" className="text-title-md" />
            <span>Add New Opportunity</span>
          </a>
        </div>
      </section>

      {adminError && (
        <div
          role="alert"
          className="p-3 rounded-DEFAULT bg-light-error-container text-light-on-error-container font-body text-body-sm flex items-center justify-between gap-2"
        >
          <span>{adminError}</span>
          <button type="button" onClick={() => setAdminError(null)} className="p-1">
            <MaterialIcon name="close" className="text-label-md" />
          </button>
        </div>
      )}

      {adminFeedback && (
        <div
          role="status"
          className="p-3 rounded-DEFAULT bg-light-success-container text-light-on-success-container font-body text-body-sm flex items-center justify-between gap-2"
        >
          <span className="inline-flex items-center gap-2">
            <MaterialIcon name="check_circle" className="text-title-md shrink-0" />
            <span>{adminFeedback}</span>
          </span>
          <button
            type="button"
            aria-label="Dismiss message"
            onClick={() => setAdminFeedback(null)}
            className="p-1"
          >
            <MaterialIcon name="close" className="text-label-md" />
          </button>
        </div>
      )}

      {/* Platform Overview Statistics (6 Cards) */}
      <section
        aria-label="Platform overview statistics"
        className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-gutter-md"
      >
        <KpiCard
          label="Total Registered Users"
          value={overview?.totalUsers ?? users.length}
          sublabel="PostgreSQL accounts"
          radius="xl"
        />
        <KpiCard
          label="Active Users"
          value={overview?.activeUsers ?? users.filter((u) => u.accountStatus === 'active').length}
          sublabel="Active accounts"
          sublabelTone="success"
          radius="xl"
        />
        <KpiCard
          label="Published Opportunities"
          value={publishedCount}
          sublabel={`${opportunities.length} total entries`}
          sublabelTone="primary"
          radius="xl"
        />
        <KpiCard
          label="Pending Verification"
          value={verificationQueue.length}
          sublabel="Needs human review"
          valueTone="warning"
          sublabelTone="warning"
          radius="xl"
        />
        <KpiCard
          label="Applications Tracked"
          value={overview?.trackedApplications ?? 0}
          sublabel={`${overview?.savedOpportunitiesCount ?? 0} bookmarks`}
          radius="xl"
        />
        <KpiCard
          label="Expiring Opportunities"
          value={expiringCount}
          sublabel="Within 7 days"
          valueTone="error"
          sublabelTone="error"
          radius="xl"
        />
      </section>

      {/* Opportunity Management Table */}
      <section
        id="opp-management"
        className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl shadow-sm overflow-hidden"
      >
        <div className="px-gutter-md sm:px-gutter-lg py-gutter-md border-b border-light-outline-variant flex flex-col lg:flex-row lg:items-center justify-between gap-gutter-sm">
          <div className="min-w-0">
            <h2 className="font-headline text-headline-md text-brand-navy">
              Opportunity Management
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Manage publication lifecycle, human verification status, and deadlines (local demo
              state).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Filter opportunities by category"
              value={oppCategoryFilter}
              onChange={(e) =>
                setOppCategoryFilter(e.target.value as 'all' | OpportunityCategory)
              }
              className="w-full sm:w-auto rounded-DEFAULT border border-light-outline-variant bg-light-surface px-3 py-1.5 font-label text-label-sm text-brand-navy focus:border-brand-violet focus-visible:ring-2 focus-visible:ring-brand-violet focus:outline-none"
            >
              <option value="all">All Categories</option>
              {OPPORTUNITY_CATEGORY_LIST.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.shortLabel}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter opportunities by status"
              value={oppPubFilter}
              onChange={(e) => setOppPubFilter(e.target.value as 'all' | PublicationStatus)}
              className="w-full sm:w-auto rounded-DEFAULT border border-light-outline-variant bg-light-surface px-3 py-1.5 font-label text-label-sm text-brand-navy focus:border-brand-violet focus-visible:ring-2 focus-visible:ring-brand-violet focus:outline-none"
            >
              <option value="all">All Publication Statuses</option>
              <option value={PublicationStatus.PUBLISHED}>Published</option>
              <option value={PublicationStatus.PENDING_REVIEW}>Pending Review</option>
              <option value={PublicationStatus.DRAFT}>Draft</option>
              <option value={PublicationStatus.EXPIRED}>Expired / Archived</option>
              <option value={PublicationStatus.REJECTED}>Rejected</option>
            </select>

            <select
              aria-label="Sort opportunities"
              value={oppSort}
              onChange={(e) => setOppSort(e.target.value as AdminSortField)}
              className="w-full sm:w-auto rounded-DEFAULT border border-light-outline-variant bg-light-surface px-3 py-1.5 font-label text-label-sm text-brand-navy focus:border-brand-violet focus-visible:ring-2 focus-visible:ring-brand-violet focus:outline-none"
            >
              <option value="updated">Sort: Updated</option>
              <option value="title">Sort: Title</option>
              <option value="deadline">Sort: Deadline</option>
            </select>
          </div>
        </div>

        {filteredOpps.length === 0 ? (
          <div className="p-gutter-lg">
            <EmptyState
              icon="inventory_2"
              title="No opportunities match your admin filters"
              description="Try clearing the search term, category, or status filter."
              actions={
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => {
                    setGlobalSearch('');
                    setOppCategoryFilter('all');
                    setOppPubFilter('all');
                  }}
                >
                  Clear Filters
                </Button>
              }
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[840px] text-left border-collapse">
              <thead>
                <tr className="bg-light-surface-container-low border-b border-light-outline-variant">
                  <th className="py-3 px-4 font-label text-label-sm text-brand-navy">
                    Opportunity Title
                  </th>
                  <th className="py-3 px-4 font-label text-label-sm text-brand-navy">
                    Organization
                  </th>
                  <th className="py-3 px-4 font-label text-label-sm text-brand-navy">Category</th>
                  <th className="py-3 px-4 font-label text-label-sm text-brand-navy">Source URL</th>
                  <th className="py-3 px-4 font-label text-label-sm text-brand-navy">
                    Publication
                  </th>
                  <th className="py-3 px-4 font-label text-label-sm text-brand-navy">
                    Verification
                  </th>
                  <th className="py-3 px-4 font-label text-label-sm text-brand-navy">Deadline</th>
                  <th className="py-3 px-4 font-label text-label-sm text-brand-navy">Updated</th>
                  <th className="py-3 px-4 font-label text-label-sm text-brand-navy">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant font-body text-body-sm">
                {filteredOpps.map((item) => {
                  const pubBadge = PUB_BADGE_MAP[item.publicationStatus];
                  const verifBadge = VERIF_BADGE_MAP[item.verificationStatus];
                  const isPublished = item.publicationStatus === PublicationStatus.PUBLISHED;
                  const isExpired = item.publicationStatus === PublicationStatus.EXPIRED;
                  return (
                    <tr key={item.id} className="hover:bg-light-surface-container-low/50">
                      <td className="py-3 px-4 font-label text-label-md text-brand-navy">
                        {item.title}
                      </td>
                      <td className="py-3 px-4 text-light-on-surface-variant">
                        {item.organization}
                      </td>
                      <td className="py-3 px-4">
                        {OPPORTUNITY_CATEGORIES[item.category].shortLabel}
                      </td>
                      <td className="py-3 px-4 font-mono text-mono-sm text-light-primary">
                        {item.sourceUrl}
                      </td>
                      <td className="py-3 px-4">
                        <Badge variant={pubBadge.variant}>{pubBadge.label}</Badge>
                      </td>
                      <td className="py-3 px-4">
                        <Badge variant={verifBadge.variant}>{verifBadge.label}</Badge>
                      </td>
                      <td className="py-3 px-4 tabular-nums">{item.deadlineLabel}</td>
                      <td className="py-3 px-4 text-light-on-surface-variant tabular-nums">
                        {item.updatedAt}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap font-label text-label-sm">
                        <div className="inline-flex items-center gap-2 text-light-primary">
                          <button
                            type="button"
                            onClick={() => setInspectedItem(item)}
                            className="hover:underline"
                          >
                            View
                          </button>
                          <span>•</span>
                          <button
                            type="button"
                            onClick={() => startEditItem(item)}
                            className="hover:underline"
                          >
                            Edit
                          </button>
                          <span>•</span>
                          {isPublished ? (
                            <button
                              type="button"
                              onClick={() => setConfirmAction({ kind: 'unpublish', item })}
                              className="hover:underline"
                            >
                              Unpublish
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmAction({ kind: 'publish', item })}
                              className="hover:underline"
                            >
                              Publish
                            </button>
                          )}
                          {!isExpired && (
                            <>
                              <span>•</span>
                              <button
                                type="button"
                                onClick={() => setConfirmAction({ kind: 'archive', item })}
                                className="text-light-on-surface-variant hover:text-light-warning hover:underline"
                              >
                                Archive
                              </button>
                            </>
                          )}
                          <span>•</span>
                          <button
                            type="button"
                            onClick={() => setConfirmAction({ kind: 'delete', item })}
                            className="text-light-on-surface-variant hover:text-light-error hover:underline"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Source Verification Center + Add/Edit New Opportunity */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-gutter-lg items-start">
        {/* Source Verification Center */}
        <Card
          id="source-verification"
          padding="lg"
          className="xl:col-span-6 p-gutter-md sm:p-gutter-lg flex flex-col gap-gutter-md min-w-0"
        >
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="min-w-0">
              <h2 className="font-headline text-headline-md text-brand-navy">
                Source Verification Center
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Human review is required for all sources—AI confidence never auto-verifies a
                listing.
              </p>
            </div>
            <Badge variant="warning" className="py-1">
              Human Review ({verificationQueue.length})
            </Badge>
          </div>

          {verificationQueue.length === 0 ? (
            <EmptyState
              icon="verified_user"
              title="Verification queue clear"
              description="All demo opportunities in the current queue have been verified or rejected."
            />
          ) : (
            <div className="flex flex-col gap-gutter-md">
              {verificationQueue.map((item) => (
                <div
                  key={item.id}
                  className="p-gutter-md rounded-lg bg-light-surface border border-light-outline-variant flex flex-col gap-gutter-sm"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-title text-title-md text-brand-navy">{item.title}</h3>
                      <p className="font-body text-label-sm text-light-on-surface-variant">
                        {item.organization} • {item.officialUrl}
                      </p>
                    </div>
                    <Badge variant="warning">Needs Check</Badge>
                  </div>
                  <div className="grid grid-cols-2 gap-2 font-body text-label-sm text-light-on-surface-variant">
                    <span>Reliability: {item.reliabilityNote}</span>
                    <span>Updated: {item.updatedAt}</span>
                    <span className="col-span-2">Deadline: {item.deadlineLabel}</span>
                  </div>
                  <p className="font-body text-body-sm text-brand-navy bg-light-surface-container-low p-2.5 rounded-DEFAULT">
                    Notes: {item.correctionNote ?? item.eligibilityNotes}
                  </p>

                  {correctionTargetId === item.id && (
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={correctionDraft}
                        onChange={(e) => setCorrectionDraft(e.target.value)}
                        placeholder="Enter correction note..."
                        className="flex-1 rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-lowest px-3 py-1.5 font-body text-body-sm text-brand-navy focus:border-brand-violet focus:outline-none"
                      />
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => handleSaveCorrection(item)}
                      >
                        Save Note
                      </Button>
                    </div>
                  )}

                  <div className="flex flex-wrap gap-2 pt-1">
                    <Button
                      variant="success"
                      size="sm"
                      onClick={() => handleVerifySource(item)}
                    >
                      Mark as Verified
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => {
                        setCorrectionTargetId(correctionTargetId === item.id ? null : item.id);
                        setCorrectionDraft(item.correctionNote ?? '');
                      }}
                    >
                      Request Correction
                    </Button>
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() => setConfirmAction({ kind: 'reject-source', item })}
                    >
                      Reject Source
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Add / Edit Opportunity Form */}
        <Card
          id="add-opportunity"
          padding="lg"
          className="xl:col-span-6 p-gutter-md sm:p-gutter-lg flex flex-col gap-gutter-md min-w-0"
        >
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="min-w-0">
              <h2 className="font-headline text-headline-md text-brand-navy">
                {formDraft.editingId ? 'Edit Opportunity' : 'Add New Opportunity'}
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                New entries save as Draft or Pending Review—never marked verified automatically.
              </p>
            </div>
            <Badge variant="neutral" className="py-1">
              Starts Unverified
            </Badge>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSaveOpportunityForm(PublicationStatus.PENDING_REVIEW);
            }}
            className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm"
            noValidate
          >
            <div className="sm:col-span-2">
              <label htmlFor="add-title" className="font-label text-label-sm text-brand-navy block mb-1">
                Opportunity Title
              </label>
              <input
                id="add-title"
                type="text"
                value={formDraft.title}
                onChange={(e) => setFormDraft((p) => ({ ...p, title: e.target.value }))}
                placeholder="e.g. Post-Matric STEM Merit Grant"
                className="w-full rounded-DEFAULT border border-light-outline-variant bg-light-surface px-3 py-2 font-body text-body-sm text-brand-navy focus:border-brand-violet focus-visible:ring-2 focus-visible:ring-brand-violet focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="add-org" className="font-label text-label-sm text-brand-navy block mb-1">
                Organization Name
              </label>
              <input
                id="add-org"
                type="text"
                value={formDraft.organization}
                onChange={(e) => setFormDraft((p) => ({ ...p, organization: e.target.value }))}
                placeholder="Organization name (Illustrative)"
                className="w-full rounded-DEFAULT border border-light-outline-variant bg-light-surface px-3 py-2 font-body text-body-sm text-brand-navy focus:border-brand-violet focus-visible:ring-2 focus-visible:ring-brand-violet focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="add-cat" className="font-label text-label-sm text-brand-navy block mb-1">
                Category
              </label>
              <select
                id="add-cat"
                value={formDraft.category}
                onChange={(e) =>
                  setFormDraft((p) => ({
                    ...p,
                    category: e.target.value as OpportunityCategory,
                  }))
                }
                className="w-full rounded-DEFAULT border border-light-outline-variant bg-light-surface px-3 py-2 font-body text-body-sm text-brand-navy focus:border-brand-violet focus-visible:ring-2 focus-visible:ring-brand-violet focus:outline-none"
              >
                {OPPORTUNITY_CATEGORY_LIST.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="add-benefit" className="font-label text-label-sm text-brand-navy block mb-1">
                Benefits / Stipend
              </label>
              <input
                id="add-benefit"
                type="text"
                value={formDraft.benefitValue}
                onChange={(e) => setFormDraft((p) => ({ ...p, benefitValue: e.target.value }))}
                placeholder="e.g. ₹50,000 / year"
                className="w-full rounded-DEFAULT border border-light-outline-variant bg-light-surface px-3 py-2 font-body text-body-sm text-brand-navy focus:border-brand-violet focus-visible:ring-2 focus-visible:ring-brand-violet focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="add-deadline" className="font-label text-label-sm text-brand-navy block mb-1">
                Application Deadline
              </label>
              <input
                id="add-deadline"
                type="date"
                value={formDraft.deadlineDate}
                onChange={(e) => setFormDraft((p) => ({ ...p, deadlineDate: e.target.value }))}
                className="w-full rounded-DEFAULT border border-light-outline-variant bg-light-surface px-3 py-2 font-body text-body-sm text-brand-navy focus:border-brand-violet focus-visible:ring-2 focus-visible:ring-brand-violet focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="add-apply-url" className="font-label text-label-sm text-brand-navy block mb-1">
                Official Application URL
              </label>
              <input
                id="add-apply-url"
                type="url"
                value={formDraft.officialUrl}
                onChange={(e) => setFormDraft((p) => ({ ...p, officialUrl: e.target.value }))}
                placeholder="https://..."
                className="w-full rounded-DEFAULT border border-light-outline-variant bg-light-surface px-3 py-2 font-body text-body-sm text-brand-navy focus:border-brand-violet focus-visible:ring-2 focus-visible:ring-brand-violet focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="add-source-url" className="font-label text-label-sm text-brand-navy block mb-1">
                Official Source URL
              </label>
              <input
                id="add-source-url"
                type="url"
                value={formDraft.sourceUrl}
                onChange={(e) => setFormDraft((p) => ({ ...p, sourceUrl: e.target.value }))}
                placeholder="https://..."
                className="w-full rounded-DEFAULT border border-light-outline-variant bg-light-surface px-3 py-2 font-body text-body-sm text-brand-navy focus:border-brand-violet focus-visible:ring-2 focus-visible:ring-brand-violet focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="add-elig" className="font-label text-label-sm text-brand-navy block mb-1">
                Eligibility &amp; Required Documents
              </label>
              <textarea
                id="add-elig"
                rows={2}
                value={formDraft.eligibilityNotes}
                onChange={(e) => setFormDraft((p) => ({ ...p, eligibilityNotes: e.target.value }))}
                placeholder="Summarize degree, marks, income criteria, and required documents..."
                className="w-full rounded-DEFAULT border border-light-outline-variant bg-light-surface px-3 py-2 font-body text-body-sm text-brand-navy focus:border-brand-violet focus-visible:ring-2 focus-visible:ring-brand-violet focus:outline-none"
              />
            </div>

            {formError && (
              <p className="sm:col-span-2 font-body text-body-sm text-light-error" role="alert">
                {formError}
              </p>
            )}

            <div className="sm:col-span-2 flex flex-wrap justify-end gap-2 pt-2">
              {formDraft.editingId && (
                <Button
                  variant="tertiary"
                  size="md"
                  onClick={() => {
                    setFormDraft(EMPTY_FORM);
                    setFormError('');
                  }}
                >
                  Cancel Edit
                </Button>
              )}
              <Button
                variant="secondary"
                size="md"
                disabled={isMutating}
                onClick={() => handleSaveOpportunityForm(PublicationStatus.DRAFT)}
              >
                Save as Draft
              </Button>
              <Button type="submit" variant="primary" size="md" disabled={isMutating}>
                {isMutating ? 'Saving...' : 'Submit for Verification'}
              </Button>
            </div>
          </form>
        </Card>
      </div>

      {/* Analytics & AI Matching Monitor */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-gutter-lg items-start">
        <Card id="analytics" padding="lg" className="xl:col-span-7 flex flex-col gap-gutter-md">
          <div>
            <h2 className="font-headline text-headline-md text-brand-navy">
              Analytics &amp; Insights (Demo)
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Illustrative platform activity across registrations, categories, and verification.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            {/* Registrations Over Time Bar Chart */}
            <div className="p-gutter-md rounded-lg bg-light-surface border border-light-outline-variant flex flex-col gap-gutter-sm">
              <span className="font-label text-label-md text-brand-navy">
                User Registrations ({dateRange} Demo)
              </span>
              <div className="flex items-end gap-2 h-28 pt-2">
                {rangeMetrics.bars.map((pct, i) => {
                  const colors = [
                    'bg-primary-90',
                    'bg-primary-90',
                    'bg-primary-80',
                    'bg-primary-50',
                    'bg-light-primary',
                    'bg-brand-navy',
                  ];
                  return (
                    <div
                      key={i}
                      className={`flex-1 ${colors[i]} rounded-t-sm transition-all duration-surface-enter`}
                      style={{ height: `${pct}%` }}
                    />
                  );
                })}
              </div>
              <div className="flex justify-between font-mono text-mono-sm text-light-on-surface-variant">
                <span>Jul</span>
                <span>Aug</span>
                <span>Sep</span>
                <span>Oct</span>
                <span>Nov</span>
                <span>Dec</span>
              </div>
            </div>

            {/* Opportunities by Category */}
            <div className="p-gutter-md rounded-lg bg-light-surface border border-light-outline-variant flex flex-col gap-2.5">
              <span className="font-label text-label-md text-brand-navy">
                Opportunities by Category (Live)
              </span>
              <div className="flex flex-col gap-1.5 text-label-sm">
                <div className="flex justify-between">
                  <span>Scholarships</span>
                  <span className="font-mono tabular-nums">{categoryStats.scholarships}</span>
                </div>
                <div className="w-full h-2 rounded-full bg-light-surface-container-high overflow-hidden">
                  <div
                    className="h-full rounded-full bg-light-primary"
                    style={{ width: `${categoryStats.scholarshipsPct}%` }}
                  />
                </div>

                <div className="flex justify-between">
                  <span>Paid Internships</span>
                  <span className="font-mono tabular-nums">{categoryStats.internships}</span>
                </div>
                <div className="w-full h-2 rounded-full bg-light-surface-container-high overflow-hidden">
                  <div
                    className="h-full rounded-full bg-brand-navy"
                    style={{ width: `${categoryStats.internshipsPct}%` }}
                  />
                </div>

                <div className="flex justify-between">
                  <span>Schemes, Skills &amp; Aid</span>
                  <span className="font-mono tabular-nums">{categoryStats.schemesAndSkills}</span>
                </div>
                <div className="w-full h-2 rounded-full bg-light-surface-container-high overflow-hidden">
                  <div
                    className="h-full rounded-full bg-primary-50"
                    style={{ width: `${categoryStats.schemesPct}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-sm font-body text-body-sm">
            <div className="p-3 rounded-lg bg-light-surface-container-low border border-light-outline-variant">
              <span className="font-label text-label-sm text-light-on-surface-variant block">
                Most Viewed
              </span>
              <span className="font-label text-label-md text-brand-navy">National STEM Merit</span>
            </div>
            <div className="p-3 rounded-lg bg-light-surface-container-low border border-light-outline-variant">
              <span className="font-label text-label-sm text-light-on-surface-variant block">
                Tracking Activity
              </span>
              <span className="font-label text-label-md text-brand-navy tabular-nums">
                {rangeMetrics.trackers}
              </span>
            </div>
            <div className="p-3 rounded-lg bg-light-surface-container-low border border-light-outline-variant">
              <span className="font-label text-label-sm text-light-on-surface-variant block">
                Verification Activity
              </span>
              <span className="font-label text-label-md text-brand-navy tabular-nums">
                {rangeMetrics.reviewedThisWeek} reviewed in {dateRange}
              </span>
            </div>
          </div>
        </Card>

        {/* AI Matching Monitor */}
        <Card id="ai-monitor" padding="lg" className="xl:col-span-5 flex flex-col gap-gutter-md">
          <div className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-DEFAULT bg-primary-95 text-light-primary flex items-center justify-center">
              <MaterialIcon name="auto_awesome" filled className="text-title-md" />
            </span>
            <div>
              <h2 className="font-headline text-headline-sm text-brand-navy">
                AI Matching Monitor (Demo)
              </h2>
              <p className="font-body text-label-sm text-light-on-surface-variant">
                AI provides preliminary guidance only—never official decisions.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-gutter-sm">
            <div className="p-3 rounded-lg bg-light-surface border border-light-outline-variant">
              <span className="font-label text-label-sm text-light-on-surface-variant block">
                Total Checks
              </span>
              <span className="font-headline text-headline-sm text-brand-navy tabular-nums">
                3,140
              </span>
            </div>
            <div className="p-3 rounded-lg bg-light-surface border border-light-outline-variant">
              <span className="font-label text-label-sm text-light-on-surface-variant block">
                Successful Matches
              </span>
              <span className="font-headline text-headline-sm text-light-success tabular-nums">
                2,890
              </span>
            </div>
            <div className="p-3 rounded-lg bg-light-surface border border-light-outline-variant">
              <span className="font-label text-label-sm text-light-on-surface-variant block">
                Incomplete Profiles
              </span>
              <span className="font-headline text-headline-sm text-light-primary tabular-nums">
                218
              </span>
            </div>
            <div className="p-3 rounded-lg bg-light-surface border border-light-outline-variant">
              <span className="font-label text-label-sm text-light-on-surface-variant block">
                Matching Errors
              </span>
              <span className="font-headline text-headline-sm text-light-error tabular-nums">
                32
              </span>
            </div>
          </div>

          <div className="p-3 rounded-lg bg-light-surface-container-low border border-light-outline-variant flex items-center justify-between">
            <span className="font-label text-label-md text-brand-navy">
              User Helpfulness Feedback (Demo)
            </span>
            <span className="font-mono text-mono-sm text-light-success tabular-nums">4.6 / 5.0</span>
          </div>
        </Card>
      </div>

      {/* User Management Table (Fictional Demo Users) */}
      <section
        id="user-management"
        className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl shadow-sm overflow-hidden"
      >
        <div className="px-gutter-md sm:px-gutter-lg py-gutter-md border-b border-light-outline-variant flex flex-wrap items-center justify-between gap-gutter-sm">
          <div className="min-w-0">
            <h2 className="font-headline text-headline-md text-brand-navy">
              User Management (Demo Accounts)
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Minimal account metadata only—sensitive financial or document records are never exposed
              here.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
            <input
              type="search"
              value={userSearch}
              onChange={(e) => setUserSearch(e.target.value)}
              aria-label="Filter users"
              placeholder="Filter by name or email..."
              className="w-full sm:w-auto min-w-0 rounded-DEFAULT border border-light-outline-variant bg-light-surface px-3 py-1.5 font-body text-body-sm text-brand-navy focus:border-brand-violet focus-visible:ring-2 focus-visible:ring-brand-violet focus:outline-none"
            />
            <select
              aria-label="Filter by account status"
              value={userStatusFilter}
              onChange={(e) =>
                setUserStatusFilter(e.target.value as 'all' | 'Active' | 'Pending')
              }
              className="w-full sm:w-auto rounded-DEFAULT border border-light-outline-variant bg-light-surface px-3 py-1.5 font-label text-label-sm text-brand-navy focus:border-brand-violet focus-visible:ring-2 focus-visible:ring-brand-violet focus:outline-none"
            >
              <option value="all">All Statuses</option>
              <option value="Active">Active</option>
              <option value="Pending">Pending</option>
            </select>
          </div>
        </div>

        {filteredUsers.length === 0 ? (
          <div className="p-gutter-lg">
            <EmptyState
              icon="group"
              title="No demo accounts match your search"
              description="Clear the user search or status filter to view all demo accounts."
              actions={
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => {
                    setUserSearch('');
                    setUserStatusFilter('all');
                  }}
                >
                  Clear User Filters
                </Button>
              }
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left border-collapse">
              <thead>
                <tr className="bg-light-surface-container-low border-b border-light-outline-variant">
                  <th className="py-3 px-4 font-label text-label-sm text-brand-navy">User ID</th>
                  <th className="py-3 px-4 font-label text-label-sm text-brand-navy">Name</th>
                  <th className="py-3 px-4 font-label text-label-sm text-brand-navy">Email</th>
                  <th className="py-3 px-4 font-label text-label-sm text-brand-navy">Registered</th>
                  <th className="py-3 px-4 font-label text-label-sm text-brand-navy">Status</th>
                  <th className="py-3 px-4 font-label text-label-sm text-brand-navy">Profile</th>
                  <th className="py-3 px-4 font-label text-label-sm text-brand-navy">
                    Last Active
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant font-body text-body-sm">
                {filteredUsers.map((u) => (
                  <tr key={u.id}>
                    <td className="py-3 px-4 font-mono text-mono-sm text-light-on-surface-variant">
                      {u.id}
                    </td>
                    <td className="py-3 px-4 font-label text-label-md text-brand-navy">
                      {u.fullName}
                    </td>
                    <td className="py-3 px-4 text-light-on-surface-variant">{u.email}</td>
                    <td className="py-3 px-4 tabular-nums">{u.registeredAt}</td>
                    <td className="py-3 px-4">
                      <Badge variant={u.accountStatus === 'active' ? 'success' : 'warning'}>
                        {u.accountStatus === 'active' ? 'Active' : 'Pending'}
                      </Badge>
                    </td>
                    <td className="py-3 px-4 font-mono text-mono-sm tabular-nums">
                      {u.profileCompletionPercent}%
                    </td>
                    <td className="py-3 px-4 text-light-on-surface-variant">
                      {u.lastActiveLabel}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Notifications & Alerts + Security & Permissions */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-gutter-lg items-start">
        <Card id="alerts" padding="lg" className="xl:col-span-6 flex flex-col gap-gutter-md">
          <h2 className="font-headline text-headline-sm text-brand-navy">
            System Notifications &amp; Alerts
          </h2>
          <ul className="flex flex-col gap-2 text-body-sm">
            <li className="p-3 rounded-lg bg-light-warning-container/50 border border-light-warning/30 flex items-center justify-between gap-2">
              <span className="text-brand-navy font-medium">
                {expiringCount} opportunities approaching deadline within 7 days
              </span>
              <span className="font-mono text-mono-sm text-light-on-warning-container">
                Deadline
              </span>
            </li>
            <li className="p-3 rounded-lg bg-light-surface-container-low border border-light-outline-variant flex items-center justify-between gap-2">
              <span className="text-brand-navy">
                {verificationQueue.length} sources awaiting human re-verification
              </span>
              <span className="font-mono text-mono-sm text-light-primary">Verification</span>
            </li>
            <li className="p-3 rounded-lg bg-light-surface-container-low border border-light-outline-variant flex items-center justify-between gap-2">
              <span className="text-brand-navy">
                {
                  opportunities.filter(
                    (o) => o.publicationStatus === PublicationStatus.EXPIRED
                  ).length
                }{' '}
                expired listings archived
              </span>
              <span className="font-mono text-mono-sm text-light-on-surface-variant">Expired</span>
            </li>
          </ul>
        </Card>

        <Card
          id="admin-settings"
          padding="lg"
          className="xl:col-span-6 flex flex-col gap-gutter-md"
        >
          <h2 className="font-headline text-headline-sm text-brand-navy">
            Security &amp; Permissions
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm text-body-sm">
            <div className="p-3 rounded-lg bg-light-surface border border-light-outline-variant">
              <span className="font-label text-label-md text-brand-navy block">Admin Roles</span>
              <p className="text-light-on-surface-variant">
                Admin access requires verified ADMIN role in PostgreSQL
              </p>
            </div>
            <div className="p-3 rounded-lg bg-light-surface border border-light-outline-variant">
              <span className="font-label text-label-md text-brand-navy block">
                Account Security
              </span>
              <p className="text-light-success font-medium">
                HTTP-Only Cookie + Server RBAC Active
              </p>
            </div>
            <div className="sm:col-span-2 p-3 rounded-lg bg-light-surface-container-low border border-light-outline-variant">
              <span className="font-label text-label-md text-brand-navy block mb-1">
                Recent Administrative Audit Log
              </span>
              <ul className="flex flex-col gap-1 font-mono text-mono-sm text-light-on-surface-variant max-h-32 overflow-y-auto">
                {auditLog.map((entry) => (
                  <li key={entry.id}>
                    {entry.timestamp} • {entry.summary}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Card>
      </div>

      {/* Inspect Opportunity Modal */}
      {inspectedItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Inspect opportunity listing"
          className="fixed inset-0 z-50 bg-brand-navy/50 flex items-center justify-center p-gutter-md"
          onClick={() => setInspectedItem(null)}
        >
          <div
            className="w-full max-w-lg max-h-[90vh] overflow-y-auto bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-gutter-md sm:p-gutter-lg shadow-lg flex flex-col gap-gutter-md"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <Badge variant={PUB_BADGE_MAP[inspectedItem.publicationStatus].variant}>
                  {PUB_BADGE_MAP[inspectedItem.publicationStatus].label}
                </Badge>
                <h3 className="font-headline text-headline-sm text-brand-navy mt-1 break-words">
                  {inspectedItem.title}
                </h3>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  {inspectedItem.organization}
                </p>
              </div>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setInspectedItem(null)}
                className="p-1 rounded-DEFAULT text-light-on-surface-variant hover:bg-primary-95"
              >
                <MaterialIcon name="close" className="text-title-md" />
              </button>
            </div>

            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-body-sm bg-light-surface-container-low p-3 rounded-lg border border-light-outline-variant">
              <div>
                <dt className="font-label text-label-sm text-light-on-surface-variant">Benefit</dt>
                <dd className="text-brand-navy">{inspectedItem.benefitValue}</dd>
              </div>
              <div>
                <dt className="font-label text-label-sm text-light-on-surface-variant">Deadline</dt>
                <dd className="text-brand-navy">{inspectedItem.deadlineLabel}</dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="font-label text-label-sm text-light-on-surface-variant">
                  Source URL (Demo)
                </dt>
                <dd className="font-mono text-mono-sm text-light-primary break-all">
                  {inspectedItem.officialUrl}
                </dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="font-label text-label-sm text-light-on-surface-variant">
                  Eligibility Summary
                </dt>
                <dd className="text-brand-navy">{inspectedItem.eligibilityNotes}</dd>
              </div>
            </dl>

            <div className="flex justify-end gap-2">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  const target = inspectedItem;
                  setInspectedItem(null);
                  startEditItem(target);
                }}
              >
                Edit Entry
              </Button>
              <Button variant="primary" size="sm" onClick={() => setInspectedItem(null)}>
                Close
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Dialog */}
      {confirmAction && (
        <div
          role="alertdialog"
          aria-modal="true"
          aria-label="Confirm admin action"
          className="fixed inset-0 z-50 bg-brand-navy/50 flex items-center justify-center p-gutter-md"
          onClick={() => setConfirmAction(null)}
        >
          <div
            className="w-full max-w-md max-h-[90vh] overflow-y-auto bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-gutter-md sm:p-gutter-lg shadow-lg flex flex-col gap-gutter-md"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="font-headline text-headline-sm text-brand-navy">
              Confirm Admin Action
            </h3>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              {confirmAction.kind === 'publish' &&
                `Publish "${confirmAction.item.title}" in PostgreSQL and mark as Verified?`}
              {confirmAction.kind === 'unpublish' &&
                `Move "${confirmAction.item.title}" back to Draft status?`}
              {confirmAction.kind === 'archive' &&
                `Archive "${confirmAction.item.title}" as Expired?`}
              {confirmAction.kind === 'reject-source' &&
                `Reject "${confirmAction.item.title}" in the source verification queue?`}
              {confirmAction.kind === 'delete' &&
                `Permanently delete "${confirmAction.item.title}" from the database?`}
            </p>
            <div className="flex justify-end gap-2">
              <Button variant="secondary" size="sm" onClick={() => setConfirmAction(null)}>
                Cancel
              </Button>
              <Button
                variant={
                  confirmAction.kind === 'reject-source' || confirmAction.kind === 'delete'
                    ? 'danger'
                    : 'primary'
                }
                size="sm"
                disabled={isMutating}
                onClick={executeConfirmAction}
              >
                {isMutating ? 'Working...' : 'Confirm'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
