import {
  OPPORTUNITY_CATEGORIES,
  OpportunityCategory,
  PublicationStatus,
  VerificationStatus,
} from '@/config/taxonomy';
import { DEMO_OPPORTUNITIES } from '@/data/mockSeed';

export const ADMIN_STORAGE_KEY = 'findmybenefit_admin_v1';

export interface AdminOpportunityItem {
  id: string;
  title: string;
  organization: string;
  category: OpportunityCategory;
  benefitValue: string;
  officialUrl: string;
  sourceUrl: string;
  publicationStatus: PublicationStatus;
  verificationStatus: VerificationStatus;
  deadlineDate: string;
  deadlineLabel: string;
  updatedAt: string;
  eligibilityNotes: string;
  reliabilityNote: string;
  correctionNote?: string;
}

export interface AdminDemoUserRow {
  id: string;
  name: string;
  email: string;
  registeredAt: string;
  status: 'Active' | 'Pending';
  profilePercent: number;
  lastActive: string;
}

export interface AdminAuditEntry {
  id: string;
  timestamp: string;
  summary: string;
}

export interface AdminConsoleState {
  opportunities: AdminOpportunityItem[];
  users: AdminDemoUserRow[];
  auditLog: AdminAuditEntry[];
}

export const INITIAL_ADMIN_OPPORTUNITIES: AdminOpportunityItem[] = [
  ...DEMO_OPPORTUNITIES.map((o) => ({
    id: o.id,
    title: o.title,
    organization: o.organization,
    category: o.category,
    benefitValue: o.benefitValue,
    officialUrl: o.officialUrl,
    sourceUrl: o.sourceUrl,
    publicationStatus: o.publicationStatus,
    verificationStatus: o.verificationStatus,
    deadlineDate: o.deadlineDate,
    deadlineLabel: o.deadlineLabel,
    updatedAt: o.updatedAt,
    eligibilityNotes: `${o.eligibilityCriteriaSummary.education} ${o.eligibilityCriteriaSummary.academic}`,
    reliabilityNote:
      o.verificationStatus === VerificationStatus.VERIFIED
        ? 'Domain verified against illustrative seed registry'
        : 'Pending domain check',
  })),
  {
    id: 'regional-innovation-micro-grant',
    title: 'Regional Innovation Micro-Grant',
    organization: 'Western Tech Trust (Demo)',
    category: OpportunityCategory.SCHOLARSHIP,
    benefitValue: '₹25,000 Grant',
    officialUrl: 'https://wtech-demo.org/grant',
    sourceUrl: 'wtech-demo.org',
    publicationStatus: PublicationStatus.EXPIRED,
    verificationStatus: VerificationStatus.VERIFIED,
    deadlineDate: '2026-12-08',
    deadlineLabel: '08 Dec 2026',
    updatedAt: '08 Dec',
    eligibilityNotes: 'Student prototype grant; cycle closed on 08 Dec 2026.',
    reliabilityNote: 'Domain verified',
  },
  {
    id: 'unverified-cash-grant-listing',
    title: 'Unverified Cash Grant Listing',
    organization: 'External Submission (Demo)',
    category: OpportunityCategory.EDUCATION_BENEFIT,
    benefitValue: 'Not verified',
    officialUrl: 'https://untrusted-demo.net/apply',
    sourceUrl: 'untrusted-demo.net',
    publicationStatus: PublicationStatus.REJECTED,
    verificationStatus: VerificationStatus.REJECTED,
    deadlineDate: '2026-12-30',
    deadlineLabel: 'Not available',
    updatedAt: '07 Dec',
    eligibilityNotes: 'Flagged during manual source review.',
    reliabilityNote: 'Failed domain authenticity check',
  },
];

export const INITIAL_ADMIN_USERS: AdminDemoUserRow[] = [
  {
    id: 'USR-1042',
    name: 'Aarav Mehta (Demo)',
    email: 'aarav.demo@student.in',
    registeredAt: '12 Nov 2026',
    status: 'Active',
    profilePercent: 86,
    lastActive: 'Today',
  },
  {
    id: 'USR-1043',
    name: 'Ananya Deshmukh (Demo)',
    email: 'ananya.demo@iitb.in',
    registeredAt: '18 Nov 2026',
    status: 'Active',
    profilePercent: 100,
    lastActive: '2h ago',
  },
  {
    id: 'USR-1044',
    name: 'Rohan Kulkarni (Demo)',
    email: 'rohan.demo@grad.in',
    registeredAt: '04 Dec 2026',
    status: 'Pending',
    profilePercent: 40,
    lastActive: '3d ago',
  },
];

export const INITIAL_AUDIT_LOG: AdminAuditEntry[] = [
  {
    id: 'aud-1',
    timestamp: '10 Dec 06:40',
    summary: 'Priya Nair verified National STEM Merit & Means Scholarship',
  },
  {
    id: 'aud-2',
    timestamp: '09 Dec 18:15',
    summary: 'System archived Regional Innovation Micro-Grant',
  },
];

export function loadAdminState(): AdminConsoleState {
  try {
    const raw = localStorage.getItem(ADMIN_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as AdminConsoleState;
      if (
        parsed &&
        Array.isArray(parsed.opportunities) &&
        Array.isArray(parsed.users) &&
        Array.isArray(parsed.auditLog)
      ) {
        return parsed;
      }
    }
  } catch {
    // Ignore storage errors
  }
  return {
    opportunities: INITIAL_ADMIN_OPPORTUNITIES,
    users: INITIAL_ADMIN_USERS,
    auditLog: INITIAL_AUDIT_LOG,
  };
}

export function saveAdminState(state: AdminConsoleState) {
  try {
    localStorage.setItem(ADMIN_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage errors
  }
}

export type AdminSortField = 'updated' | 'title' | 'deadline';

export function filterAndSortAdminOpportunities(
  list: AdminOpportunityItem[],
  opts: {
    search: string;
    category: 'all' | OpportunityCategory;
    pubStatus: 'all' | PublicationStatus;
    sortBy: AdminSortField;
  }
): AdminOpportunityItem[] {
  const q = opts.search.trim().toLowerCase();
  const filtered = list.filter((item) => {
    if (opts.category !== 'all' && item.category !== opts.category) return false;
    if (opts.pubStatus !== 'all' && item.publicationStatus !== opts.pubStatus) return false;
    if (q) {
      const catLabel = OPPORTUNITY_CATEGORIES[item.category].shortLabel;
      const hay = `${item.title} ${item.organization} ${item.sourceUrl} ${catLabel}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  return [...filtered].sort((a, b) => {
    if (opts.sortBy === 'title') return a.title.localeCompare(b.title);
    if (opts.sortBy === 'deadline') return a.deadlineDate.localeCompare(b.deadlineDate);
    return b.updatedAt.localeCompare(a.updatedAt);
  });
}

export function filterAdminUsers(
  users: AdminDemoUserRow[],
  search: string,
  status: 'all' | 'Active' | 'Pending'
): AdminDemoUserRow[] {
  const q = search.trim().toLowerCase();
  return users.filter((u) => {
    if (status !== 'all' && u.status !== status) return false;
    if (q) {
      const hay = `${u.id} ${u.name} ${u.email}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}
