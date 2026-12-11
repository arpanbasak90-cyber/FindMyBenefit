import type {
  ChecklistItem,
  OnboardingProfile,
  Opportunity,
  SavedOpportunity,
  TrackedApplication,
  User,
} from '@/types';
import type {
  ApplicationStatus,
  OpportunityCategory,
  PublicationStatus,
  VerificationStatus,
} from '@/config/taxonomy';

const API_BASE = (import.meta.env.VITE_API_BASE_URL as string | undefined) || '/api';

export class ApiError extends Error {
  public readonly status: number;
  public readonly code: string;
  public readonly details?: Record<string, string[]>;

  constructor(
    status: number,
    message: string,
    code = 'API_ERROR',
    details?: Record<string, string[]>
  ) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

async function apiRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  if (init.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  let res: Response;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      ...init,
      credentials: 'include',
      headers,
    });
  } catch {
    throw new ApiError(
      0,
      'Unable to reach backend server. Ensure the Express API is running on port 4000.',
      'NETWORK_ERROR'
    );
  }

  let data: unknown = null;
  const contentType = res.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    data = await res.json().catch(() => null);
  }

  if (!res.ok) {
    const errObj = (data as { error?: { code?: string; message?: string; details?: Record<string, string[]> } })?.error;
    throw new ApiError(
      res.status,
      errObj?.message || `Request failed with status ${res.status}`,
      errObj?.code || 'API_ERROR',
      errObj?.details
    );
  }

  return data as T;
}

export interface UserSettingsDto {
  emailDeadlineAlerts: boolean;
  smsDeadlineAlerts: boolean;
  weeklyDigest: boolean;
  closingSoonAlerts: boolean;
  newScholarshipAlerts: boolean;
  newInternshipAlerts: boolean;
  reminderLeadDays: '1' | '3' | '7';
  useFinancialForMatching: boolean;
  maskSensitiveSummaries: boolean;
  showDemoLabels: boolean;
}

export interface AdminOverviewDto {
  totalUsers: number;
  activeUsers: number;
  totalOpportunities: number;
  publishedOpportunities: number;
  pendingVerification: number;
  draftOrPendingReview: number;
  expiringWithin7Days: number;
  trackedApplications: number;
  savedOpportunitiesCount: number;
  categoryBreakdown: {
    scholarships: number;
    scholarshipsPct: number;
    internships: number;
    internshipsPct: number;
    schemesAndSkills: number;
    schemesPct: number;
  };
}

export interface AdminOpportunityDto {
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
  isDemoRecord?: boolean;
}

export interface AdminAuditEntryDto {
  id: string;
  action: string;
  entityType: string;
  entityId?: string | null;
  timestamp: string;
  summary: string;
}

export const authApi = {
  me: () => apiRequest<{ user: User }>('/auth/me'),
  login: (payload: { email: string; password: string; rememberMe?: boolean }) =>
    apiRequest<{ user: User }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  register: (payload: { fullName: string; email: string; password: string }) =>
    apiRequest<{ user: User }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  logout: () => apiRequest<{ success: boolean }>('/auth/logout', { method: 'POST' }),
  changePassword: (payload: { currentPassword: string; newPassword: string }) =>
    apiRequest<{ success: boolean; message: string }>('/auth/change-password', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
};

export const profileApi = {
  getProfile: () => apiRequest<{ user: User; profile: OnboardingProfile }>('/profile'),
  updateProfile: (
    payload: Partial<OnboardingProfile> & { onboardingCompleted?: boolean }
  ) =>
    apiRequest<{ user: User; profile: OnboardingProfile }>('/profile', {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
};

export const opportunitiesApi = {
  list: () => apiRequest<{ items: Omit<Opportunity, 'match'>[] }>('/opportunities?limit=100'),
  getById: (id: string) =>
    apiRequest<{ item: Omit<Opportunity, 'match'> }>(`/opportunities/${encodeURIComponent(id)}`),
};

export const savedApi = {
  list: () => apiRequest<{ items: SavedOpportunity[] }>('/saved'),
  save: (opportunityId: string, reminderDateLabel?: string | null) =>
    apiRequest<{ item: SavedOpportunity }>(`/saved/${encodeURIComponent(opportunityId)}`, {
      method: 'POST',
      body: JSON.stringify(
        reminderDateLabel !== undefined ? { reminderDateLabel } : {}
      ),
    }),
  remove: (opportunityId: string) =>
    apiRequest<{ success: boolean }>(`/saved/${encodeURIComponent(opportunityId)}`, {
      method: 'DELETE',
    }),
};

export const applicationsApi = {
  list: () => apiRequest<{ items: TrackedApplication[] }>('/applications'),
  create: (payload: {
    opportunityId: string;
    status?: ApplicationStatus;
    reminderDateLabel?: string;
  }) =>
    apiRequest<{ item: TrackedApplication }>('/applications', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  update: (
    id: string,
    payload: {
      status?: ApplicationStatus;
      reminderDateLabel?: string | null;
      checklist?: ChecklistItem[];
      toggleChecklistItemId?: string;
      addNote?: string;
      deleteNoteId?: string;
    }
  ) =>
    apiRequest<{ item: TrackedApplication }>(`/applications/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  remove: (id: string) =>
    apiRequest<{ success: boolean }>(`/applications/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),
};

export const settingsApi = {
  get: () => apiRequest<{ settings: UserSettingsDto }>('/settings'),
  update: (payload: UserSettingsDto) =>
    apiRequest<{ settings: UserSettingsDto }>('/settings', {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
};

export const adminApi = {
  getOverview: () => apiRequest<{ overview: AdminOverviewDto }>('/admin/overview'),
  listOpportunities: (params?: {
    search?: string;
    category?: string;
    publicationStatus?: string;
    sortBy?: string;
    page?: number;
    limit?: number;
  }) => {
    const qs = new URLSearchParams();
    if (params?.search) qs.set('search', params.search);
    if (params?.category) qs.set('category', params.category);
    if (params?.publicationStatus) qs.set('publicationStatus', params.publicationStatus);
    if (params?.sortBy) qs.set('sortBy', params.sortBy);
    if (params?.page) qs.set('page', String(params.page));
    if (params?.limit) qs.set('limit', String(params.limit));
    return apiRequest<{
      items: AdminOpportunityDto[];
      pagination: { page: number; limit: number; total: number; totalPages: number };
    }>(`/admin/opportunities?${qs.toString()}`);
  },
  createOpportunity: (payload: {
    title: string;
    organization: string;
    category: OpportunityCategory;
    benefitValue: string;
    deadlineDate: string;
    officialUrl: string;
    sourceUrl?: string;
    eligibilityNotes?: string;
    publicationStatus?: PublicationStatus;
  }) =>
    apiRequest<{ item: AdminOpportunityDto }>('/admin/opportunities', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateOpportunity: (
    id: string,
    payload: Partial<{
      title: string;
      organization: string;
      category: OpportunityCategory;
      benefitValue: string;
      deadlineDate: string;
      officialUrl: string;
      sourceUrl: string;
      eligibilityNotes: string;
      publicationStatus: PublicationStatus;
      verificationStatus: VerificationStatus;
      reliabilityNote: string;
      correctionNote: string | null;
    }>
  ) =>
    apiRequest<{ item: AdminOpportunityDto }>(`/admin/opportunities/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  deleteOpportunity: (id: string) =>
    apiRequest<{ success: boolean }>(`/admin/opportunities/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),
  listUsers: (params?: { search?: string; status?: string; page?: number; limit?: number }) => {
    const qs = new URLSearchParams();
    if (params?.search) qs.set('search', params.search);
    if (params?.status) qs.set('status', params.status);
    if (params?.page) qs.set('page', String(params.page));
    if (params?.limit) qs.set('limit', String(params.limit));
    return apiRequest<{
      items: User[];
      pagination: { page: number; limit: number; total: number; totalPages: number };
    }>(`/admin/users?${qs.toString()}`);
  },
  listAuditLogs: () => apiRequest<{ items: AdminAuditEntryDto[] }>('/admin/audit-logs?limit=30'),
};
