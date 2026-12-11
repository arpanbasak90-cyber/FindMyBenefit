import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  CategoryTabs,
  DEFAULT_FILTER_STATE,
  OpportunityCard,
  OpportunityFilters,
  SearchBar,
  type OpportunityFilterState,
} from '@/components/domain';
import { AppShell } from '@/components/layout';
import { Button, Card, EmptyState, MaterialIcon } from '@/components/ui';
import { OpportunityCategory } from '@/config/taxonomy';
import { useOnboarding } from '@/context/OnboardingContext';
import { useUserWorkspace } from '@/context/UserWorkspaceContext';
import { matchesSearchQuery } from '@/utils/eligibilityEngine';
import { calculateProfileCompletion } from '@/utils/profileCompletion';

type SortOption = 'best-match' | 'latest' | 'deadline-soon';

export function DiscoverPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { profile } = useOnboarding();
  const { opportunities, isSaved, toggleSaveOpportunity } = useUserWorkspace();

  const initialCat = searchParams.get('category') as OpportunityCategory | null;
  const initialQuery = searchParams.get('q') ?? '';

  const [searchInput, setSearchInput] = useState(initialQuery);
  const [filters, setFilters] = useState<OpportunityFilterState>({
    ...DEFAULT_FILTER_STATE,
    category:
      initialCat && Object.values(OpportunityCategory).includes(initialCat) ? initialCat : 'all',
  });
  const [sortBy, setSortBy] = useState<SortOption>('best-match');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  const resultsTopRef = useRef<HTMLDivElement>(null);

  const activeFilterCount =
    (filters.category !== 'all' ? 1 : 0) +
    (filters.educationLevel !== 'all' ? 1 : 0) +
    (filters.fieldOfStudy !== 'all' ? 1 : 0) +
    (filters.location.trim() ? 1 : 0) +
    filters.workModes.length +
    (!filters.includePaid || !filters.includeUnpaid ? 1 : 0) +
    (filters.minStipend !== 'any' ? 1 : 0) +
    (filters.deadline !== 'any' ? 1 : 0) +
    (filters.eligibility !== 'all' ? 1 : 0);

  // Sync URL query parameters (e.g., when clicking sidebar category links or header search)
  useEffect(() => {
    const paramCat = searchParams.get('category') as OpportunityCategory | null;
    const paramQ = searchParams.get('q') ?? '';

    setSearchInput(paramQ);
    setFilters((prev) => ({
      ...prev,
      category:
        paramCat && Object.values(OpportunityCategory).includes(paramCat) ? paramCat : 'all',
    }));
  }, [searchParams]);

  const completion = useMemo(() => calculateProfileCompletion(profile), [profile]);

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

  const filteredOpportunities = useMemo(() => {
    const refToday = new Date('2026-12-10').getTime();

    const filtered = opportunities.filter((opp) => {
      if (!matchesSearchQuery(opp, searchInput)) return false;
      if (filters.category !== 'all' && opp.category !== filters.category) return false;
      if (
        filters.educationLevel !== 'all' &&
        !opp.educationLevels.includes(filters.educationLevel)
      ) {
        return false;
      }
      if (filters.fieldOfStudy !== 'all' && !opp.fieldsOfStudy.includes(filters.fieldOfStudy)) {
        return false;
      }
      if (filters.location.trim()) {
        const loc = filters.location.trim().toLowerCase();
        const hay = `${opp.location} ${opp.availabilityNote}`.toLowerCase();
        if (!hay.includes(loc)) return false;
      }
      if (filters.workModes.length > 0 && !filters.workModes.includes(opp.workMode)) {
        return false;
      }
      if (!filters.includePaid && opp.isPaid) return false;
      if (!filters.includeUnpaid && !opp.isPaid) return false;

      if (filters.minStipend === '10k_month' && (opp.monthlyStipendInr ?? 0) < 10000) {
        return false;
      }
      if (filters.minStipend === '25k_month' && (opp.monthlyStipendInr ?? 0) < 25000) {
        return false;
      }
      if (filters.minStipend === '50k_year' && (opp.annualBenefitInr ?? 0) < 50000) {
        return false;
      }

      if (filters.deadline !== 'any') {
        const diffDays = (new Date(opp.deadlineDate).getTime() - refToday) / (1000 * 60 * 60 * 24);
        if (filters.deadline === '7d' && (diffDays < 0 || diffDays > 7 || opp.isRolling)) {
          return false;
        }
        if (filters.deadline === 'month' && (diffDays < 0 || diffDays > 31 || opp.isRolling)) {
          return false;
        }
        if (filters.deadline === 'rolling' && !opp.isRolling) {
          return false;
        }
      }

      if (filters.eligibility !== 'all' && opp.match.status !== filters.eligibility) {
        return false;
      }

      return true;
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === 'best-match') {
        return (b.match.scorePercent ?? -1) - (a.match.scorePercent ?? -1);
      }
      if (sortBy === 'latest') {
        return b.publishedOrder - a.publishedOrder;
      }
      // deadline-soon
      return a.deadlineDate.localeCompare(b.deadlineDate);
    });
  }, [opportunities, searchInput, filters, sortBy]);

  function handleCategorySelect(cat: 'all' | OpportunityCategory) {
    setFilters((prev) => ({ ...prev, category: cat }));
    const nextParams = new URLSearchParams(searchParams);
    if (cat === 'all') nextParams.delete('category');
    else nextParams.set('category', cat);
    setSearchParams(nextParams, { replace: true });
  }

  function handleSearchChange(val: string) {
    setSearchInput(val);
    const nextParams = new URLSearchParams(searchParams);
    if (val.trim()) nextParams.set('q', val);
    else nextParams.delete('q');
    setSearchParams(nextParams, { replace: true });
  }

  function handleResetAll() {
    setSearchInput('');
    setFilters(DEFAULT_FILTER_STATE);
    setSortBy('best-match');
    setSearchParams({}, { replace: true });
  }

  return (
    <AppShell searchPlaceholder="Search opportunities, organizations, keywords...">
      {/* Page Header & AI Search Bar */}
      <Card padding="lg" className="p-gutter-md sm:p-gutter-lg flex flex-col gap-gutter-md">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="min-w-0">
            <h1 className="font-headline text-headline-md sm:text-headline-lg text-brand-navy">
              Discover Opportunities
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Find scholarships, internships, jobs and benefits that match your profile.
            </p>
          </div>
          <span className="self-start sm:self-auto px-3 py-1 rounded-full bg-primary-95/70 border border-primary-90 font-label text-label-sm text-brand-navy shrink-0">
            Illustrative Demo Catalog ({opportunities.length} listings)
          </span>
        </div>

        <SearchBar
          value={searchInput}
          onChange={handleSearchChange}
          onSubmit={() => resultsTopRef.current?.scrollIntoView({ behavior: 'smooth' })}
        />

        <CategoryTabs
          activeCategory={filters.category}
          onSelect={handleCategorySelect}
          countsByCategory={countsByCategory}
          totalCount={opportunities.length}
        />
      </Card>

      {/* AI Matching Insight Panel */}
      <section className="bg-light-surface-container-low border border-primary-90 rounded-xl p-gutter-md sm:p-gutter-lg flex flex-col gap-gutter-md">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-gutter-sm">
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-DEFAULT bg-light-primary text-light-on-primary flex items-center justify-center shrink-0">
              <MaterialIcon name="auto_awesome" filled className="text-title-md" />
            </span>
            <div>
              <h2 className="font-headline text-headline-sm text-brand-navy">
                Your profile matches these opportunities.
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Deterministic matching compares your degree, skills, and location against listed
                rules—and flags any missing info.
              </p>
            </div>
          </div>
          <Link
            to="/onboarding/financial"
            className="inline-flex items-center gap-1.5 font-label text-label-md text-light-primary hover:underline shrink-0"
          >
            <span>Complete your profile ({completion.percentage}%)</span>
            <MaterialIcon name="arrow_forward" className="text-label-md" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-md flex flex-col gap-1">
            <span className="font-label text-label-sm text-light-success flex items-center gap-1.5">
              <MaterialIcon name="check_circle" className="text-label-md" />
              <span>Why it matches</span>
            </span>
            <p className="font-body text-body-sm text-brand-navy">
              {profile.education.course || 'Degree'} {profile.education.branch || ''} (
              {profile.education.scoreValue || 'Score N/A'}),{' '}
              {profile.skills.technical.slice(0, 3).join(', ') || 'skills'}, and{' '}
              {profile.personal.state || 'India'} domicile.
            </p>
          </div>
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-md flex flex-col gap-1">
            <span className="font-label text-label-sm text-light-primary flex items-center gap-1.5">
              <MaterialIcon name="info" className="text-label-md" />
              <span>Missing eligibility info</span>
            </span>
            <p className="font-body text-body-sm text-brand-navy">
              {profile.financial.annualFamilyIncomeRange
                ? 'Optional income bracket is set for need-based screening.'
                : 'Optional annual family income range is unset, keeping need-based grants as preliminary.'}
            </p>
          </div>
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-md flex flex-col gap-1">
            <span className="font-label text-label-sm text-brand-navy flex items-center gap-1.5">
              <MaterialIcon name="description" className="text-label-md text-light-on-surface-variant" />
              <span>Documents &amp; skills needed</span>
            </span>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Keep bonafide student ID, latest semester marksheet, and updated resume ready.
            </p>
          </div>
        </div>

        {/* Eligibility Tier Legend */}
        <div className="flex flex-wrap items-center gap-gutter-lg pt-gutter-xs text-label-sm">
          <span className="inline-flex items-center gap-1.5 font-label text-label-sm text-brand-navy">
            <span className="w-2.5 h-2.5 rounded-full bg-light-success" />
            <span>Confirmed eligibility</span>
          </span>
          <span className="inline-flex items-center gap-1.5 font-label text-label-sm text-brand-navy">
            <span className="w-2.5 h-2.5 rounded-full bg-light-primary" />
            <span>Preliminary match (needs verification)</span>
          </span>
          <span className="inline-flex items-center gap-1.5 font-label text-label-sm text-light-on-surface-variant">
            <span className="w-2.5 h-2.5 rounded-full bg-light-outline" />
            <span>Eligibility unknown</span>
          </span>
          <span className="inline-flex items-center gap-1.5 font-label text-label-sm text-light-error">
            <span className="w-2.5 h-2.5 rounded-full bg-light-error" />
            <span>Likely not eligible</span>
          </span>
        </div>
      </section>

      {/* Filters + Results Split */}
      <div ref={resultsTopRef} className="grid grid-cols-1 xl:grid-cols-12 gap-gutter-lg items-start">
        <OpportunityFilters
          filters={filters}
          onChange={setFilters}
          onReset={handleResetAll}
          onApply={() => {
            setShowMobileFilters(false);
            resultsTopRef.current?.scrollIntoView({ behavior: 'smooth' });
          }}
          className={showMobileFilters ? 'flex' : 'hidden xl:flex'}
        />

        {/* Results Column */}
        <div className="xl:col-span-9 flex flex-col gap-gutter-md min-w-0">
          {/* Results Toolbar */}
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl px-gutter-md py-3 flex flex-wrap items-center justify-between gap-gutter-sm">
            <div className="flex flex-wrap items-center gap-2 min-w-0">
              <button
                type="button"
                aria-expanded={showMobileFilters}
                onClick={() => setShowMobileFilters((v) => !v)}
                className="xl:hidden inline-flex items-center gap-1.5 px-3 py-1.5 rounded-DEFAULT border border-light-outline-variant bg-light-surface font-label text-label-sm text-brand-navy hover:border-brand-violet focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-violet"
              >
                <MaterialIcon name="tune" className="text-label-md text-light-primary" />
                <span>{showMobileFilters ? 'Hide Filters' : 'Filters'}</span>
                {activeFilterCount > 0 && (
                  <span className="px-1.5 py-0.5 rounded-full bg-light-primary text-light-on-primary font-mono text-mono-sm leading-none">
                    {activeFilterCount}
                  </span>
                )}
              </button>
              <span className="font-label text-label-md text-brand-navy tabular-nums">
                Showing {filteredOpportunities.length} of {opportunities.length} illustrative{' '}
                {filteredOpportunities.length === 1 ? 'opportunity' : 'opportunities'}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-gutter-sm">
              <label htmlFor="sort-select" className="font-label text-label-sm text-light-on-surface-variant">
                Sort by:
              </label>
              <select
                id="sort-select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="rounded-DEFAULT border border-light-outline-variant bg-light-surface px-3 py-1.5 font-label text-label-sm text-brand-navy focus:border-brand-violet focus-visible:ring-2 focus-visible:ring-brand-violet focus:outline-none"
              >
                <option value="best-match">Best Match</option>
                <option value="latest">Latest</option>
                <option value="deadline-soon">Deadline Soon</option>
              </select>

              <div className="inline-flex rounded-DEFAULT border border-light-outline-variant overflow-hidden">
                <button
                  type="button"
                  aria-label="Grid view"
                  aria-pressed={viewMode === 'grid'}
                  onClick={() => setViewMode('grid')}
                  className={`p-1.5 ${
                    viewMode === 'grid'
                      ? 'bg-primary-95 text-light-primary'
                      : 'bg-light-surface-container-lowest text-light-on-surface-variant hover:text-brand-navy'
                  }`}
                >
                  <MaterialIcon name="grid_view" className="text-title-md" />
                </button>
                <button
                  type="button"
                  aria-label="List view"
                  aria-pressed={viewMode === 'list'}
                  onClick={() => setViewMode('list')}
                  className={`p-1.5 ${
                    viewMode === 'list'
                      ? 'bg-primary-95 text-light-primary'
                      : 'bg-light-surface-container-lowest text-light-on-surface-variant hover:text-brand-navy'
                  }`}
                >
                  <MaterialIcon name="view_list" className="text-title-md" />
                </button>
              </div>
            </div>
          </div>

          {/* Results Grid or Empty State */}
          {filteredOpportunities.length === 0 ? (
            <EmptyState
              icon="search_off"
              title="No opportunities match your selected filters"
              description="Try broadening your minimum stipend, work mode, or eligibility status to see more matching programs."
              actions={
                <Button variant="primary" size="md" onClick={handleResetAll}>
                  Reset Filters
                </Button>
              }
            />
          ) : (
            <div
              className={`grid grid-cols-1 ${
                viewMode === 'grid' ? 'md:grid-cols-2' : ''
              } gap-gutter-md items-stretch`}
            >
              {filteredOpportunities.map((opp) => (
                <OpportunityCard
                  key={opp.id}
                  opportunity={opp}
                  layout={viewMode}
                  saved={isSaved(opp.id)}
                  onToggleSave={toggleSaveOpportunity}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
