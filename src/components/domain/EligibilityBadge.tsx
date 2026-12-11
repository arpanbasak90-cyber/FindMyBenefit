import { Badge, MaterialIcon } from '@/components/ui';
import { ELIGIBILITY_STATUS_META, EligibilityStatus } from '@/config/taxonomy';

export interface EligibilityBadgeProps {
  status: EligibilityStatus;
  scorePercent?: number | null;
}

export function EligibilityBadge({ status, scorePercent }: EligibilityBadgeProps) {
  const meta = ELIGIBILITY_STATUS_META[status];
  const label =
    scorePercent !== null && scorePercent !== undefined
      ? `${scorePercent}% ${status === EligibilityStatus.CONFIRMED ? 'Confirmed' : 'Preliminary'}`
      : meta.label;

  return (
    <Badge variant={meta.badgeVariant} mono>
      {status === EligibilityStatus.CONFIRMED && (
        <MaterialIcon name="check_circle" className="text-label-sm" />
      )}
      <span>{label}</span>
    </Badge>
  );
}
