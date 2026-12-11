import { MaterialIcon } from '@/components/ui';

export interface DisclaimerBannerProps {
  title: string;
  description: string;
  icon?: string;
}

export function DisclaimerBanner({
  title,
  description,
  icon = 'verified_user',
}: DisclaimerBannerProps) {
  return (
    <div className="bg-light-surface-container-low border border-light-outline-variant rounded-lg px-gutter-md py-3 flex items-start gap-gutter-sm">
      <MaterialIcon
        name={icon}
        className="text-title-md text-light-on-surface-variant shrink-0 mt-0.5"
      />
      <p className="font-body text-body-sm text-light-on-surface-variant">
        <strong className="font-label text-brand-navy">{title}:</strong> {description}
      </p>
    </div>
  );
}
