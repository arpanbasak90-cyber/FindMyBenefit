import { MaterialIcon } from '@/components/ui';

export interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  placeholder?: string;
  buttonLabel?: string;
}

export function SearchBar({
  value,
  onChange,
  onSubmit,
  placeholder = 'Ask AI: Find paid internships for B.Tech CSE students...',
  buttonLabel = 'Search with AI',
}: SearchBarProps) {
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
      className="flex flex-col sm:flex-row gap-gutter-sm"
    >
      <div className="relative flex-1 min-w-0">
        <MaterialIcon
          name="auto_awesome"
          filled
          className="text-title-md text-light-primary absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
        />
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-label="Search opportunities"
          placeholder={placeholder}
          className="w-full min-w-0 rounded-DEFAULT border border-light-outline-variant bg-light-surface pl-11 pr-9 py-2.5 sm:py-3 font-body text-body-sm sm:text-body-md text-brand-navy placeholder:text-light-on-surface-variant focus:border-brand-violet focus:ring-2 focus:ring-primary-90 focus:outline-none"
        />
        {value && (
          <button
            type="button"
            aria-label="Clear search query"
            onClick={() => onChange('')}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-sm text-light-on-surface-variant hover:text-brand-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-violet"
          >
            <MaterialIcon name="close" className="text-label-md" />
          </button>
        )}
      </div>
      <button
        type="submit"
        className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-2.5 sm:py-3 rounded-DEFAULT bg-light-primary text-light-on-primary hover:bg-primary-40 active:bg-primary-30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-violet focus-visible:ring-offset-2 font-label text-label-md sm:text-label-lg transition-colors duration-state-change shadow-sm shrink-0"
      >
        <MaterialIcon name="auto_awesome" className="text-title-md" />
        <span>{buttonLabel}</span>
      </button>
    </form>
  );
}
