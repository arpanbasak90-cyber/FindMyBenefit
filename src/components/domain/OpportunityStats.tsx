import { KpiCard, type KpiCardProps } from './KpiCard';

export interface OpportunityStatsProps {
  stats: KpiCardProps[];
  ariaLabel?: string;
}

export function OpportunityStats({
  stats,
  ariaLabel = 'Application overview',
}: OpportunityStatsProps) {
  return (
    <section aria-label={ariaLabel} className="grid grid-cols-2 sm:grid-cols-4 gap-gutter-md">
      {stats.map((item) => (
        <KpiCard key={item.label} {...item} />
      ))}
    </section>
  );
}
