import { Checkbox } from '@/components/ui';
import {
  EligibilityStatus,
  OPPORTUNITY_CATEGORY_LIST,
  OpportunityCategory,
  WorkMode,
} from '@/config/taxonomy';

export type DeadlineFilter = 'any' | '7d' | 'month' | 'rolling';
export type StipendFilter = 'any' | '10k_month' | '25k_month' | '50k_year';

export interface OpportunityFilterState {
  category: 'all' | OpportunityCategory;
  educationLevel: string;
  fieldOfStudy: string;
  location: string;
  workModes: WorkMode[];
  includePaid: boolean;
  includeUnpaid: boolean;
  minStipend: StipendFilter;
  deadline: DeadlineFilter;
  eligibility: 'all' | EligibilityStatus;
}

export const DEFAULT_FILTER_STATE: OpportunityFilterState = {
  category: 'all',
  educationLevel: 'all',
  fieldOfStudy: 'all',
  location: '',
  workModes: [],
  includePaid: true,
  includeUnpaid: true,
  minStipend: 'any',
  deadline: 'any',
  eligibility: 'all',
};

export interface OpportunityFiltersProps {
  filters: OpportunityFilterState;
  onChange: (next: OpportunityFilterState) => void;
  onReset: () => void;
  onApply?: () => void;
  className?: string;
}

export function OpportunityFilters({
  filters,
  onChange,
  onReset,
  onApply,
  className = '',
}: OpportunityFiltersProps) {
  function toggleWorkMode(mode: WorkMode) {
    const exists = filters.workModes.includes(mode);
    const nextModes = exists
      ? filters.workModes.filter((m) => m !== mode)
      : [...filters.workModes, mode];
    onChange({ ...filters, workModes: nextModes });
  }

  return (
    <aside
      aria-label="Opportunity filters"
      className={`xl:col-span-3 bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-gutter-md shadow-sm flex flex-col gap-gutter-md min-w-0 ${className}`.trim()}
    >
      <div className="flex items-center justify-between pb-gutter-sm border-b border-light-outline-variant">
        <h2 className="font-headline text-headline-sm text-brand-navy">Filters</h2>
        <button
          type="button"
          onClick={onReset}
          className="font-label text-label-sm text-light-primary hover:underline"
        >
          Clear All
        </button>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          onApply?.();
        }}
        className="flex flex-col gap-gutter-md"
      >
        <div className="flex flex-col gap-1">
          <label htmlFor="f-type" className="font-label text-label-sm text-brand-navy">
            Opportunity Type
          </label>
          <select
            id="f-type"
            value={filters.category}
            onChange={(e) =>
              onChange({
                ...filters,
                category: e.target.value as 'all' | OpportunityCategory,
              })
            }
            className="w-full rounded-DEFAULT border border-light-outline-variant bg-light-surface px-3 py-2 font-body text-body-sm text-brand-navy focus:border-brand-violet focus-visible:ring-2 focus-visible:ring-brand-violet focus:outline-none"
          >
            <option value="all">All Types</option>
            {OPPORTUNITY_CATEGORY_LIST.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="f-edu" className="font-label text-label-sm text-brand-navy">
            Education Level
          </label>
          <select
            id="f-edu"
            value={filters.educationLevel}
            onChange={(e) => onChange({ ...filters, educationLevel: e.target.value })}
            className="w-full rounded-DEFAULT border border-light-outline-variant bg-light-surface px-3 py-2 font-body text-body-sm text-brand-navy focus:border-brand-violet focus-visible:ring-2 focus-visible:ring-brand-violet focus:outline-none"
          >
            <option value="all">All Education Levels</option>
            <option value="Undergraduate (Bachelor's)">Undergraduate (B.Tech / B.Sc / B.Com)</option>
            <option value="Postgraduate (Master's)">Postgraduate</option>
            <option value="Diploma / Polytechnic">Diploma / Polytechnic</option>
          </select>
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="f-field" className="font-label text-label-sm text-brand-navy">
            Field of Study
          </label>
          <select
            id="f-field"
            value={filters.fieldOfStudy}
            onChange={(e) => onChange({ ...filters, fieldOfStudy: e.target.value })}
            className="w-full rounded-DEFAULT border border-light-outline-variant bg-light-surface px-3 py-2 font-body text-body-sm text-brand-navy focus:border-brand-violet focus-visible:ring-2 focus-visible:ring-brand-violet focus:outline-none"
          >
            <option value="all">All Fields</option>
            <option value="Computer Science & IT">Computer Science &amp; IT</option>
            <option value="All Engineering">All Engineering</option>
            <option value="Commerce & Management">Commerce &amp; Management</option>
            <option value="Arts & Public Policy">Arts &amp; Public Policy</option>
          </select>
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="f-location" className="font-label text-label-sm text-brand-navy">
            Location
          </label>
          <input
            id="f-location"
            type="text"
            value={filters.location}
            onChange={(e) => onChange({ ...filters, location: e.target.value })}
            placeholder="e.g. Bengaluru, Pune, Pan-India"
            className="w-full rounded-DEFAULT border border-light-outline-variant bg-light-surface px-3 py-2 font-body text-body-sm text-brand-navy focus:border-brand-violet focus-visible:ring-2 focus-visible:ring-brand-violet focus:outline-none"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <span className="font-label text-label-sm text-brand-navy">Work Mode</span>
          <div className="flex flex-wrap gap-2">
            {[
              { mode: WorkMode.REMOTE, label: 'Remote' },
              { mode: WorkMode.HYBRID, label: 'Hybrid' },
              { mode: WorkMode.ONSITE, label: 'On-site' },
              { mode: WorkMode.ONLINE, label: 'Online' },
            ].map((item) => (
              <Checkbox
                key={item.mode}
                checked={filters.workModes.includes(item.mode)}
                onChange={() => toggleWorkMode(item.mode)}
                label={item.label}
              />
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <span className="font-label text-label-sm text-brand-navy">Compensation</span>
          <div className="flex gap-3">
            <Checkbox
              checked={filters.includePaid}
              onChange={(e) => onChange({ ...filters, includePaid: e.target.checked })}
              label="Paid / Grant"
            />
            <Checkbox
              checked={filters.includeUnpaid}
              onChange={(e) => onChange({ ...filters, includeUnpaid: e.target.checked })}
              label="Fee Waiver / Unpaid"
            />
          </div>
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="f-stipend" className="font-label text-label-sm text-brand-navy">
            Minimum Stipend / Benefit
          </label>
          <select
            id="f-stipend"
            value={filters.minStipend}
            onChange={(e) =>
              onChange({ ...filters, minStipend: e.target.value as StipendFilter })
            }
            className="w-full rounded-DEFAULT border border-light-outline-variant bg-light-surface px-3 py-2 font-body text-body-sm text-brand-navy focus:border-brand-violet focus-visible:ring-2 focus-visible:ring-brand-violet focus:outline-none"
          >
            <option value="any">Any amount</option>
            <option value="10k_month">₹10,000+ / month</option>
            <option value="25k_month">₹25,000+ / month</option>
            <option value="50k_year">₹50,000+ / year (Grants)</option>
          </select>
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="f-deadline" className="font-label text-label-sm text-brand-navy">
            Application Deadline
          </label>
          <select
            id="f-deadline"
            value={filters.deadline}
            onChange={(e) =>
              onChange({ ...filters, deadline: e.target.value as DeadlineFilter })
            }
            className="w-full rounded-DEFAULT border border-light-outline-variant bg-light-surface px-3 py-2 font-body text-body-sm text-brand-navy focus:border-brand-violet focus-visible:ring-2 focus-visible:ring-brand-violet focus:outline-none"
          >
            <option value="any">Anytime</option>
            <option value="7d">Within 7 days</option>
            <option value="month">This month</option>
            <option value="rolling">Rolling / Open</option>
          </select>
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="f-elig" className="font-label text-label-sm text-brand-navy">
            Eligibility Status
          </label>
          <select
            id="f-elig"
            value={filters.eligibility}
            onChange={(e) =>
              onChange({
                ...filters,
                eligibility: e.target.value as 'all' | EligibilityStatus,
              })
            }
            className="w-full rounded-DEFAULT border border-light-outline-variant bg-light-surface px-3 py-2 font-body text-body-sm text-brand-navy focus:border-brand-violet focus-visible:ring-2 focus-visible:ring-brand-violet focus:outline-none"
          >
            <option value="all">All Statuses</option>
            <option value={EligibilityStatus.CONFIRMED}>Confirmed Eligibility</option>
            <option value={EligibilityStatus.PRELIMINARY}>Preliminary Match</option>
            <option value={EligibilityStatus.UNKNOWN}>Eligibility Unknown</option>
            <option value={EligibilityStatus.NOT_ELIGIBLE}>Likely Not Eligible</option>
          </select>
        </div>

        <button
          type="submit"
          className="w-full py-2.5 px-gutter-md rounded-DEFAULT bg-light-primary text-light-on-primary hover:bg-primary-40 font-label text-label-md transition-colors duration-state-change"
        >
          Apply Filters
        </button>
      </form>
    </aside>
  );
}
