import { Link } from 'react-router-dom';

export type DeadlineUrgency = 'overdue' | 'approaching' | 'upcoming' | 'planned';

export interface DeadlineCardProps {
  opportunityId: string;
  title: string;
  badgeText: string;
  urgencyLabel: string;
  dueText: string;
  urgency: DeadlineUrgency;
}

const CARD_TONE: Record<DeadlineUrgency, string> = {
  overdue: 'bg-light-error-container/50 border-light-error/30',
  approaching: 'bg-light-warning-container/60 border-light-warning/30',
  upcoming: 'bg-light-surface-container-low border-light-outline-variant',
  planned: 'bg-light-surface-container-low border-light-outline-variant',
};

const BADGE_TONE: Record<DeadlineUrgency, string> = {
  overdue: 'bg-light-error-container text-light-on-error-container',
  approaching: 'bg-light-warning-container text-light-on-warning-container',
  upcoming: 'bg-light-surface-container text-light-on-surface-variant',
  planned: 'bg-light-surface-container text-light-on-surface-variant',
};

const LABEL_TONE: Record<DeadlineUrgency, string> = {
  overdue: 'text-light-on-error-container',
  approaching: 'text-light-on-warning-container',
  upcoming: 'text-light-on-surface-variant',
  planned: 'text-light-on-surface-variant',
};

export function DeadlineCard({
  opportunityId,
  title,
  badgeText,
  urgencyLabel,
  dueText,
  urgency,
}: DeadlineCardProps) {
  return (
    <Link
      to={`/opportunities/${opportunityId}`}
      className={`p-gutter-md rounded-lg border flex flex-col gap-1 hover:border-brand-violet focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-violet transition-colors duration-state-change ${CARD_TONE[urgency]}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span
          className={`px-2 py-0.5 rounded-full font-mono text-mono-sm tabular-nums ${BADGE_TONE[urgency]}`}
        >
          {badgeText}
        </span>
        <span className={`font-label text-label-sm ${LABEL_TONE[urgency]}`}>{urgencyLabel}</span>
      </div>
      <p className="font-label text-label-md text-brand-navy">{title}</p>
      <span className="font-body text-label-sm text-light-on-surface-variant tabular-nums">
        {dueText}
      </span>
    </Link>
  );
}
