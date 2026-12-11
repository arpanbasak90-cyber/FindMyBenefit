import { OpportunityCategory } from '@/config/taxonomy';

export interface NavItem {
  label: string;
  to: string;
  icon: string;
  badgeCount?: number;
  accentIcon?: boolean;
  exact?: boolean;
}

export const APP_PRIMARY_NAV: NavItem[] = [
  { label: 'Overview', to: '/dashboard', icon: 'dashboard', exact: true },
  { label: 'Discover Opportunities', to: '/discover', icon: 'explore', exact: true },
  {
    label: 'Scholarships',
    to: `/discover?category=${OpportunityCategory.SCHOLARSHIP}`,
    icon: 'school',
  },
  {
    label: 'Internships',
    to: `/discover?category=${OpportunityCategory.INTERNSHIP}`,
    icon: 'work',
  },
  {
    label: 'Jobs',
    to: `/discover?category=${OpportunityCategory.JOB}`,
    icon: 'trending_up',
  },
  {
    label: 'Government Schemes',
    to: `/discover?category=${OpportunityCategory.GOVERNMENT_SCHEME}`,
    icon: 'account_balance',
  },
];

export const APP_SECONDARY_NAV: NavItem[] = [
  { label: 'Saved Opportunities', to: '/my-opportunities?tab=saved', icon: 'bookmark' },
  { label: 'My Applications', to: '/my-opportunities?tab=applications', icon: 'assignment_turned_in' },
  { label: 'AI Assistant', to: '/assistant', icon: 'auto_awesome', accentIcon: true },
];

export const APP_ACCOUNT_NAV: NavItem[] = [
  { label: 'My Profile', to: '/profile', icon: 'person' },
  { label: 'Settings', to: '/settings', icon: 'settings' },
];

export interface AdminNavItem {
  label: string;
  href: string;
  icon: string;
  badgeCount?: number;
  accentIcon?: boolean;
}

export const ADMIN_NAV_ITEMS: AdminNavItem[] = [
  { label: 'Admin Overview', href: '#admin-overview', icon: 'dashboard', accentIcon: true },
  { label: 'Opportunity Management', href: '#opp-management', icon: 'inventory_2' },
  { label: 'Add New Opportunity', href: '#add-opportunity', icon: 'add_circle_outline' },
  { label: 'Source Verification', href: '#source-verification', icon: 'verified_user', badgeCount: 9 },
  { label: 'User Management', href: '#user-management', icon: 'group' },
  { label: 'Application Analytics', href: '#analytics', icon: 'analytics' },
  { label: 'AI Matching Monitor', href: '#ai-monitor', icon: 'auto_awesome', accentIcon: true },
  { label: 'Reports & Insights', href: '#analytics', icon: 'assessment' },
  { label: 'Notifications', href: '#alerts', icon: 'notifications_active' },
  { label: 'Admin Settings', href: '#admin-settings', icon: 'admin_panel_settings' },
];

export interface OnboardingStepMeta {
  step: number;
  label: string;
  shortLabel: string;
  path: string;
}

export const ONBOARDING_STEPS: OnboardingStepMeta[] = [
  { step: 1, label: 'Personal', shortLabel: '1. Personal', path: '/onboarding/personal' },
  { step: 2, label: 'Education', shortLabel: '2. Education', path: '/onboarding/education' },
  { step: 3, label: 'Financial', shortLabel: '3. Financial', path: '/onboarding/financial' },
  { step: 4, label: 'Skills', shortLabel: '4. Skills', path: '/onboarding/skills' },
  { step: 5, label: 'Preferences', shortLabel: '5. Preferences', path: '/onboarding/preferences' },
];
