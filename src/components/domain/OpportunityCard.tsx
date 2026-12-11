import { Link } from 'react-router-dom';
import { Badge, MaterialIcon } from '@/components/ui';
import { EligibilityStatus, OPPORTUNITY_CATEGORIES, OpportunityCategory } from '@/config/taxonomy';
import type { Opportunity } from '@/types';
import { EligibilityBadge } from './EligibilityBadge';

export interface OpportunityCardProps {
  opportunity: Opportunity;
  saved: boolean;
  onToggleSave: (opportunity: Opportunity) => void;
  variant?: 'dashboard' | 'discover';
  layout?: 'grid' | 'list';
}

export function OpportunityCard({
  opportunity,
  saved,
  onToggleSave,
  variant = 'discover',
  layout = 'grid',
}: OpportunityCardProps) {
  const catMeta = OPPORTUNITY_CATEGORIES[opportunity.category];
  const isSecondaryCat =
    opportunity.category === OpportunityCategory.JOB ||
    opportunity.category === OpportunityCategory.GOVERNMENT_SCHEME;
  const isConfirmed = opportunity.match.status === EligibilityStatus.CONFIRMED;
  const isDashboard = variant === 'dashboard';

  const cardSurface = isDashboard
    ? 'bg-light-surface border border-light-outline-variant rounded-lg p-gutter-md'
    : 'bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-gutter-md sm:p-gutter-lg shadow-sm';

  return (
    <article
      className={`${cardSurface} flex flex-col justify-between gap-gutter-md hover:border-brand-violet transition-colors duration-state-change ease-state-change h-full min-w-0`}
    >
      <div className="flex flex-col flex-1 gap-gutter-sm min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Badge variant={isSecondaryCat ? 'secondary' : 'primary'}>
            {catMeta.label}
          </Badge>
          <EligibilityBadge
            status={opportunity.match.status}
            scorePercent={opportunity.match.scorePercent}
          />
        </div>

        <div className="min-w-0">
          <h3 className="font-title text-title-md text-brand-navy leading-snug">
            {opportunity.title}
          </h3>
          <p className="font-body text-label-sm text-light-on-surface-variant mt-0.5">
            {opportunity.organization}
          </p>
        </div>

        {!isDashboard && (
          <p className="font-body text-body-sm text-light-on-surface-variant leading-relaxed">
            {opportunity.shortDescription}
          </p>
        )}

        <dl
          className={`grid mt-auto ${
            layout === 'list' ? 'grid-cols-2 sm:grid-cols-3' : 'grid-cols-2'
          } gap-2 pt-2 text-body-sm`}
        >
          <div className="min-w-0">
            <dt className="font-label text-label-sm text-light-on-surface-variant">
              {opportunity.benefitLabel}
            </dt>
            <dd
              className={`font-label text-label-md tabular-nums ${
                opportunity.benefitValue === 'Not disclosed'
                  ? 'font-body text-body-sm text-light-on-surface-variant'
                  : 'text-brand-navy'
              }`}
            >
              {opportunity.benefitValue}
            </dd>
          </div>
          <div className="min-w-0">
            <dt className="font-label text-label-sm text-light-on-surface-variant">Deadline</dt>
            <dd
              className={`font-label text-label-md tabular-nums ${
                opportunity.isClosingSoon ? 'text-light-warning' : 'text-brand-navy'
              }`}
            >
              {opportunity.deadlineLabel}
            </dd>
          </div>
          <div
            className={`${
              layout === 'list' ? 'col-span-2 sm:col-span-1' : 'col-span-2'
            } flex flex-wrap items-center justify-between gap-2 pt-1`}
          >
            <span
              className={`font-body text-label-sm ${
                opportunity.match.status === EligibilityStatus.PRELIMINARY &&
                opportunity.availabilityNote.includes('income')
                  ? 'text-light-primary'
                  : 'text-brand-navy'
              }`}
            >
              {opportunity.availabilityNote}
            </span>
            {!isDashboard && (
              <span className="inline-flex items-center gap-1 font-label text-label-sm text-light-on-surface-variant shrink-0">
                <MaterialIcon name="open_in_new" className="text-label-sm" />
                <span>{opportunity.sourceLabel}</span>
              </span>
            )}
          </div>
        </dl>
      </div>

      <footer className="flex items-center justify-between gap-2 pt-gutter-sm border-t border-light-outline-variant">
        <Link
          to={`/opportunities/${opportunity.id}`}
          className={`inline-flex items-center justify-center px-gutter-md py-2 rounded-DEFAULT font-label text-label-md transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-violet ${
            isConfirmed
              ? 'bg-light-primary text-light-on-primary hover:bg-primary-40'
              : 'bg-light-surface-container-lowest text-brand-navy border border-light-outline-variant hover:border-brand-violet hover:bg-primary-95'
          }`}
        >
          View Details
        </Link>
        <button
          type="button"
          aria-label={saved ? `Remove ${opportunity.title} from saved` : `Save ${opportunity.title}`}
          aria-pressed={saved}
          onClick={() => onToggleSave(opportunity)}
          className={`inline-flex items-center justify-center w-9 h-9 rounded-DEFAULT border bg-light-surface-container-lowest transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-violet ${
            saved
              ? 'border-brand-violet text-light-primary'
              : 'border-light-outline-variant text-light-on-surface-variant hover:text-light-primary hover:border-brand-violet'
          }`}
        >
          <MaterialIcon name={saved ? 'bookmark' : 'bookmark_border'} filled={saved} className="text-title-md" />
        </button>
      </footer>
    </article>
  );
}
