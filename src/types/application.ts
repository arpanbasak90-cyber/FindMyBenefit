import { ApplicationStatus, EligibilityStatus, OpportunityCategory } from '@/config/taxonomy';

export interface ChecklistItem {
  id: string;
  label: string;
  completed: boolean;
}

export interface Note {
  id: string;
  content: string;
  createdAt: string;
}

export interface SavedOpportunity {
  id: string;
  opportunityId: string;
  title: string;
  organization: string;
  category: OpportunityCategory;
  matchStatus: EligibilityStatus;
  benefitLabel: string;
  benefitValue: string;
  deadlineLabel: string;
  location: string;
  savedAtLabel: string;
  isUrgentDeadline?: boolean;
}

export interface TrackedApplication {
  id: string;
  opportunityId: string;
  opportunityTitle: string;
  organization: string;
  appliedDateLabel: string | null;
  savedDateLabel: string;
  status: ApplicationStatus;
  nextAction: string;
  deadlineDateLabel: string;
  reminderDateLabel?: string;
  isUrgentDeadline?: boolean;
  officialApplicationUrl: string;
  checklist: ChecklistItem[];
  notes: Note[];
}
