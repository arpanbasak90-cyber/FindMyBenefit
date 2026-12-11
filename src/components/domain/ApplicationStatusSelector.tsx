import { APPLICATION_STATUS_OPTIONS, ApplicationStatus } from '@/config/taxonomy';

export function getApplicationStatusMeta(status: ApplicationStatus): {
  label: string;
  badgeClass: string;
} {
  const label =
    APPLICATION_STATUS_OPTIONS.find((o) => o.value === status)?.label ?? 'Interested';

  switch (status) {
    case ApplicationStatus.SHORTLISTED:
    case ApplicationStatus.SELECTED:
      return {
        label,
        badgeClass: 'bg-light-success-container text-light-on-success-container',
      };
    case ApplicationStatus.PREPARING_DOCUMENTS:
    case ApplicationStatus.READY_TO_APPLY:
      return {
        label,
        badgeClass: 'bg-light-warning-container text-light-on-warning-container',
      };
    case ApplicationStatus.APPLIED:
    case ApplicationStatus.UNDER_REVIEW:
      return {
        label,
        badgeClass: 'bg-primary-95 text-light-primary',
      };
    case ApplicationStatus.REJECTED:
      return {
        label,
        badgeClass: 'bg-light-error-container text-light-on-error-container',
      };
    case ApplicationStatus.INTERESTED:
    case ApplicationStatus.WITHDRAWN:
    default:
      return {
        label,
        badgeClass: 'bg-light-surface-container text-light-on-surface-variant',
      };
  }
}

export interface ApplicationStatusSelectorProps {
  value: ApplicationStatus;
  onChange: (status: ApplicationStatus) => void;
  ariaLabel: string;
}

export function ApplicationStatusSelector({
  value,
  onChange,
  ariaLabel,
}: ApplicationStatusSelectorProps) {
  return (
    <select
      aria-label={ariaLabel}
      value={value}
      onChange={(e) => onChange(e.target.value as ApplicationStatus)}
      onClick={(e) => e.stopPropagation()}
      className="rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-lowest px-2.5 py-1 font-label text-label-sm text-brand-navy focus:border-brand-violet focus-visible:ring-2 focus-visible:ring-brand-violet focus:outline-none"
    >
      {APPLICATION_STATUS_OPTIONS.map((opt) => (
        <option key={opt.value} value={opt.value}>
          {opt.label}
        </option>
      ))}
    </select>
  );
}
