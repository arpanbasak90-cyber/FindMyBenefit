import { OpportunityCategory } from '@/config/taxonomy';

export type MessageSender = 'user' | 'assistant';

export interface AssistantRecommendedOpportunity {
  opportunityId: string;
  categoryLabel: string;
  category: OpportunityCategory;
  matchBadgeLabel: string;
  title: string;
  organization: string;
  whyItMatches: string;
  stipendOrBenefit: string;
  deadlineLabel: string;
  locationLabel: string;
}

export interface Message {
  id: string;
  conversationId: string;
  sender: MessageSender;
  content: string;
  createdAt: string;
  isAiGeneratedLabel?: boolean;
  recommendedOpportunities?: AssistantRecommendedOpportunity[];
  followUpPrompts?: string[];
  sourceCitation?: {
    organizations: string;
    lastVerified: string;
    disclaimer: string;
  };
}

export interface Conversation {
  id: string;
  title: string;
  updatedAt: string;
  messages: Message[];
}
