import { MaterialIcon } from '@/components/ui';
import { OPPORTUNITY_CATEGORY_LIST, OpportunityCategory } from '@/config/taxonomy';

export interface CategoryTabOption {
  id: 'all' | OpportunityCategory;
  label: string;
  icon: string;
  count: number;
}

export interface CategoryTabsProps {
  activeCategory: 'all' | OpportunityCategory;
  onSelect: (category: 'all' | OpportunityCategory) => void;
  countsByCategory: Record<OpportunityCategory, number>;
  totalCount: number;
  variant?: 'tabs' | 'pills';
}

export function CategoryTabs({
  activeCategory,
  onSelect,
  countsByCategory,
  totalCount,
  variant = 'tabs',
}: CategoryTabsProps) {
  const options: CategoryTabOption[] = [
    { id: 'all', label: 'All Opportunities', icon: 'apps', count: totalCount },
    ...OPPORTUNITY_CATEGORY_LIST.map((cat) => ({
      id: cat.id,
      label: cat.label,
      icon: cat.icon,
      count: countsByCategory[cat.id] ?? 0,
    })),
  ];

  if (variant === 'pills') {
    return (
      <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Quick opportunity filters">
        {options.map((opt) => {
          const active = activeCategory === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onSelect(opt.id)}
              className={`px-3 py-1.5 rounded-full font-label text-label-sm whitespace-nowrap transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-violet ${
                active
                  ? 'bg-light-primary text-light-on-primary'
                  : 'bg-light-surface-container-low text-brand-navy border border-light-outline-variant hover:border-brand-violet'
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-2 pt-gutter-xs" role="tablist" aria-label="Opportunity categories">
      {options.map((opt) => {
        const active = activeCategory === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onSelect(opt.id)}
            className={`inline-flex items-center gap-2 px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-DEFAULT font-label text-label-sm sm:text-label-md whitespace-nowrap transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-violet ${
              active
                ? 'bg-brand-navy text-brand-white'
                : 'bg-light-surface-container-low text-brand-navy border border-light-outline-variant hover:border-brand-violet'
            }`}
          >
            <MaterialIcon
              name={opt.icon}
              className={`text-label-md ${active ? '' : 'text-light-primary'}`}
            />
            <span>{opt.label}</span>
            <span
              className={`font-mono text-mono-sm tabular-nums ${
                active ? 'opacity-80' : 'text-light-on-surface-variant'
              }`}
            >
              {opt.count}
            </span>
          </button>
        );
      })}
    </div>
  );
}
