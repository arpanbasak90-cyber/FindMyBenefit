import { Checkbox } from '@/components/ui';
import type { ChecklistItem } from '@/types';

export interface DocumentChecklistProps {
  items: ChecklistItem[];
  onToggle: (itemId: string) => void;
}

export function DocumentChecklist({ items, onToggle }: DocumentChecklistProps) {
  if (items.length === 0) {
    return (
      <p className="font-body text-body-sm text-light-on-surface-variant">
        No checklist items defined.
      </p>
    );
  }

  return (
    <ul className="flex flex-col gap-2 font-body text-body-sm text-brand-navy">
      {items.map((item) => (
        <li key={item.id}>
          <Checkbox
            checked={item.completed}
            onChange={() => onToggle(item.id)}
            label={
              <span className={item.completed ? 'line-through text-light-on-surface-variant' : ''}>
                {item.label}
              </span>
            }
          />
        </li>
      ))}
    </ul>
  );
}
