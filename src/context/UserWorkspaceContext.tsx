import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { ApplicationStatus } from '@/config/taxonomy';
import { useAuth } from '@/context/AuthContext';
import { useOnboarding } from '@/context/OnboardingContext';
import { DEMO_OPPORTUNITIES } from '@/data/mockSeed';
import { applicationsApi, opportunitiesApi, savedApi } from '@/services/api';
import type {
  ChecklistItem,
  Opportunity,
  SavedOpportunity,
  TrackedApplication,
} from '@/types';
import { evaluateOpportunityEligibility } from '@/utils/eligibilityEngine';

interface UserWorkspaceContextValue {
  opportunities: Opportunity[];
  savedOpportunities: SavedOpportunity[];
  trackedApplications: TrackedApplication[];
  deadlineReminders: Record<string, string>;
  isLoadingWorkspace: boolean;
  workspaceError: string | null;
  catalogSource: 'api' | 'fallback';
  clearWorkspaceError: () => void;
  refreshWorkspace: () => Promise<void>;
  isSaved: (opportunityId: string) => boolean;
  isTracked: (opportunityId: string) => boolean;
  toggleSaveOpportunity: (opportunity: Opportunity) => Promise<void>;
  removeSavedOpportunity: (opportunityId: string) => Promise<void>;
  addToTracker: (
    opportunity: Opportunity,
    initialStatus?: ApplicationStatus
  ) => Promise<TrackedApplication>;
  updateApplicationStatus: (applicationId: string, status: ApplicationStatus) => Promise<void>;
  toggleApplicationChecklistItem: (applicationId: string, itemId: string) => Promise<void>;
  addApplicationNote: (applicationId: string, content: string) => Promise<void>;
  deleteApplicationNote: (applicationId: string, noteId: string) => Promise<void>;
  removeApplication: (applicationId: string) => Promise<void>;
  getDetailChecklist: (opportunity: Opportunity) => ChecklistItem[];
  toggleDetailChecklistItem: (opportunity: Opportunity, itemId: string) => void;
  toggleDeadlineReminder: (opportunityId: string, deadlineLabel: string) => Promise<void>;
}

const UserWorkspaceContext = createContext<UserWorkspaceContextValue | undefined>(undefined);

export function UserWorkspaceProvider({ children }: { children: ReactNode }) {
  const { user, isAuthenticated } = useAuth();
  const { profile } = useOnboarding();

  const [rawOpportunities, setRawOpportunities] = useState<Omit<Opportunity, 'match'>[]>(
    DEMO_OPPORTUNITIES
  );
  const [catalogSource, setCatalogSource] = useState<'api' | 'fallback'>('api');
  const [savedOpportunities, setSavedOpportunities] = useState<SavedOpportunity[]>([]);
  const [trackedApplications, setTrackedApplications] = useState<TrackedApplication[]>([]);
  const [detailChecklists, setDetailChecklists] = useState<Record<string, ChecklistItem[]>>({});
  const [deadlineReminders, setDeadlineReminders] = useState<Record<string, string>>({});
  const [isLoadingWorkspace, setIsLoadingWorkspace] = useState(false);
  const [workspaceError, setWorkspaceError] = useState<string | null>(null);

  const refreshWorkspace = useCallback(async () => {
    setIsLoadingWorkspace(true);
    setWorkspaceError(null);
    try {
      const oppRes = await opportunitiesApi.list();
      setRawOpportunities(oppRes.items);
      setCatalogSource('api');
    } catch {
      // Keep illustrative seed catalog if backend DB is unavailable yet
      setRawOpportunities(DEMO_OPPORTUNITIES);
      setCatalogSource('fallback');
    }

    if (!isAuthenticated) {
      setSavedOpportunities([]);
      setTrackedApplications([]);
      setDeadlineReminders({});
      setIsLoadingWorkspace(false);
      return;
    }

    try {
      const [savRes, appRes] = await Promise.all([savedApi.list(), applicationsApi.list()]);
      setSavedOpportunities(savRes.items);
      setTrackedApplications(appRes.items);
      const nextReminders: Record<string, string> = {};
      for (const app of appRes.items) {
        if (app.reminderDateLabel) {
          nextReminders[app.opportunityId] = app.reminderDateLabel;
        }
      }
      setDeadlineReminders(nextReminders);
    } catch (err) {
      setWorkspaceError(
        err instanceof Error ? err.message : 'Unable to sync saved items and applications.'
      );
    } finally {
      setIsLoadingWorkspace(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    void refreshWorkspace();
  }, [refreshWorkspace, user?.id]);

  // Deterministic frontend eligibility evaluation — never claims official confirmation
  const evaluatedOpportunities = useMemo<Opportunity[]>(
    () =>
      rawOpportunities.map((opp) => {
        const fullOpp: Opportunity = {
          ...(opp as Opportunity),
          match: (opp as Opportunity).match ?? {
            scorePercent: null,
            status: 'unknown',
            summaryHeadline: '',
            summaryDescription: '',
            matchingQualifications: [],
            missingRequirements: [],
            documentsToPrepare: [],
            recommendedNextSteps: [],
            breakdown: [],
          },
        };
        return {
          ...fullOpp,
          match: evaluateOpportunityEligibility(fullOpp, profile),
        };
      }),
    [rawOpportunities, profile]
  );

  const liveSavedOpportunities = useMemo<SavedOpportunity[]>(
    () =>
      savedOpportunities.map((saved) => {
        const matchedOpp = evaluatedOpportunities.find((o) => o.id === saved.opportunityId);
        return matchedOpp ? { ...saved, matchStatus: matchedOpp.match.status } : saved;
      }),
    [savedOpportunities, evaluatedOpportunities]
  );

  const clearWorkspaceError = useCallback(() => setWorkspaceError(null), []);

  const isSaved = useCallback(
    (opportunityId: string) =>
      savedOpportunities.some((s) => s.opportunityId === opportunityId),
    [savedOpportunities]
  );

  const isTracked = useCallback(
    (opportunityId: string) =>
      trackedApplications.some((a) => a.opportunityId === opportunityId),
    [trackedApplications]
  );

  const toggleSaveOpportunity = useCallback(
    async (opportunity: Opportunity) => {
      setWorkspaceError(null);
      const currentlySaved = savedOpportunities.some((s) => s.opportunityId === opportunity.id);
      try {
        if (currentlySaved) {
          await savedApi.remove(opportunity.id);
          setSavedOpportunities((prev) =>
            prev.filter((s) => s.opportunityId !== opportunity.id)
          );
        } else {
          const res = await savedApi.save(opportunity.id, deadlineReminders[opportunity.id] ?? null);
          setSavedOpportunities((prev) => [
            res.item,
            ...prev.filter((s) => s.opportunityId !== opportunity.id),
          ]);
        }
      } catch (err) {
        setWorkspaceError(
          err instanceof Error ? err.message : 'Unable to update bookmark on server.'
        );
      }
    },
    [savedOpportunities, deadlineReminders]
  );

  const removeSavedOpportunity = useCallback(async (opportunityId: string) => {
    setWorkspaceError(null);
    try {
      await savedApi.remove(opportunityId);
      setSavedOpportunities((prev) => prev.filter((s) => s.opportunityId !== opportunityId));
    } catch (err) {
      setWorkspaceError(
        err instanceof Error ? err.message : 'Unable to remove saved opportunity.'
      );
    }
  }, []);

  const addToTracker = useCallback(
    async (
      opportunity: Opportunity,
      initialStatus: ApplicationStatus = ApplicationStatus.PREPARING_DOCUMENTS
    ) => {
      const existing = trackedApplications.find((a) => a.opportunityId === opportunity.id);
      if (existing) return existing;

      setWorkspaceError(null);
      const res = await applicationsApi.create({
        opportunityId: opportunity.id,
        status: initialStatus,
        reminderDateLabel: deadlineReminders[opportunity.id],
      });
      setTrackedApplications((prev) => [
        res.item,
        ...prev.filter((a) => a.id !== res.item.id),
      ]);
      return res.item;
    },
    [trackedApplications, deadlineReminders]
  );

  const updateApplicationStatus = useCallback(
    async (applicationId: string, status: ApplicationStatus) => {
      setWorkspaceError(null);
      try {
        const res = await applicationsApi.update(applicationId, { status });
        setTrackedApplications((prev) =>
          prev.map((app) => (app.id === applicationId ? res.item : app))
        );
      } catch (err) {
        setWorkspaceError(
          err instanceof Error ? err.message : 'Unable to update application status.'
        );
      }
    },
    []
  );

  const toggleApplicationChecklistItem = useCallback(
    async (applicationId: string, itemId: string) => {
      setWorkspaceError(null);
      try {
        const res = await applicationsApi.update(applicationId, {
          toggleChecklistItemId: itemId,
        });
        setTrackedApplications((prev) =>
          prev.map((app) => (app.id === applicationId ? res.item : app))
        );
      } catch (err) {
        setWorkspaceError(err instanceof Error ? err.message : 'Unable to update checklist item.');
      }
    },
    []
  );

  const addApplicationNote = useCallback(async (applicationId: string, content: string) => {
    const trimmed = content.trim();
    if (!trimmed) return;
    setWorkspaceError(null);
    try {
      const res = await applicationsApi.update(applicationId, { addNote: trimmed });
      setTrackedApplications((prev) =>
        prev.map((app) => (app.id === applicationId ? res.item : app))
      );
    } catch (err) {
      setWorkspaceError(err instanceof Error ? err.message : 'Unable to save application note.');
    }
  }, []);

  const deleteApplicationNote = useCallback(async (applicationId: string, noteId: string) => {
    setWorkspaceError(null);
    try {
      const res = await applicationsApi.update(applicationId, { deleteNoteId: noteId });
      setTrackedApplications((prev) =>
        prev.map((app) => (app.id === applicationId ? res.item : app))
      );
    } catch (err) {
      setWorkspaceError(err instanceof Error ? err.message : 'Unable to delete application note.');
    }
  }, []);

  const removeApplication = useCallback(async (applicationId: string) => {
    setWorkspaceError(null);
    try {
      await applicationsApi.remove(applicationId);
      setTrackedApplications((prev) => prev.filter((a) => a.id !== applicationId));
    } catch (err) {
      setWorkspaceError(
        err instanceof Error ? err.message : 'Unable to delete tracked application.'
      );
    }
  }, []);

  const getDetailChecklist = useCallback(
    (opportunity: Opportunity) => {
      const tracked = trackedApplications.find((a) => a.opportunityId === opportunity.id);
      if (tracked && tracked.checklist.length > 0) return tracked.checklist;
      const savedList = detailChecklists[opportunity.id];
      if (savedList) return savedList;
      return opportunity.mandatoryDocuments.map((doc, idx) => ({
        id: `det-chk-${opportunity.id}-${idx}`,
        label: doc,
        completed: false,
      }));
    },
    [trackedApplications, detailChecklists]
  );

  const toggleDetailChecklistItem = useCallback(
    (opportunity: Opportunity, itemId: string) => {
      const tracked = trackedApplications.find((a) => a.opportunityId === opportunity.id);
      if (tracked) {
        void toggleApplicationChecklistItem(tracked.id, itemId);
        return;
      }
      setDetailChecklists((prev) => {
        const current =
          prev[opportunity.id] ??
          opportunity.mandatoryDocuments.map((doc, idx) => ({
            id: `det-chk-${opportunity.id}-${idx}`,
            label: doc,
            completed: false,
          }));
        return {
          ...prev,
          [opportunity.id]: current.map((item) =>
            item.id === itemId ? { ...item, completed: !item.completed } : item
          ),
        };
      });
    },
    [trackedApplications, toggleApplicationChecklistItem]
  );

  const toggleDeadlineReminder = useCallback(
    async (opportunityId: string, deadlineLabel: string) => {
      const alreadySet = Boolean(deadlineReminders[opportunityId]);
      const nextLabel = alreadySet ? null : `3 days before (${deadlineLabel})`;

      setDeadlineReminders((prev) => {
        const copy = { ...prev };
        if (nextLabel === null) delete copy[opportunityId];
        else copy[opportunityId] = nextLabel;
        return copy;
      });

      const tracked = trackedApplications.find((a) => a.opportunityId === opportunityId);
      if (tracked) {
        try {
          const res = await applicationsApi.update(tracked.id, {
            reminderDateLabel: nextLabel,
          });
          setTrackedApplications((prev) =>
            prev.map((app) => (app.id === tracked.id ? res.item : app))
          );
        } catch (err) {
          setWorkspaceError(
            err instanceof Error ? err.message : 'Unable to save deadline reminder.'
          );
        }
      }
    },
    [deadlineReminders, trackedApplications]
  );

  const value = useMemo<UserWorkspaceContextValue>(
    () => ({
      opportunities: evaluatedOpportunities,
      savedOpportunities: liveSavedOpportunities,
      trackedApplications,
      deadlineReminders,
      isLoadingWorkspace,
      workspaceError,
      catalogSource,
      clearWorkspaceError,
      refreshWorkspace,
      isSaved,
      isTracked,
      toggleSaveOpportunity,
      removeSavedOpportunity,
      addToTracker,
      updateApplicationStatus,
      toggleApplicationChecklistItem,
      addApplicationNote,
      deleteApplicationNote,
      removeApplication,
      getDetailChecklist,
      toggleDetailChecklistItem,
      toggleDeadlineReminder,
    }),
    [
      evaluatedOpportunities,
      liveSavedOpportunities,
      trackedApplications,
      deadlineReminders,
      isLoadingWorkspace,
      workspaceError,
      catalogSource,
      clearWorkspaceError,
      refreshWorkspace,
      isSaved,
      isTracked,
      toggleSaveOpportunity,
      removeSavedOpportunity,
      addToTracker,
      updateApplicationStatus,
      toggleApplicationChecklistItem,
      addApplicationNote,
      deleteApplicationNote,
      removeApplication,
      getDetailChecklist,
      toggleDetailChecklistItem,
      toggleDeadlineReminder,
    ]
  );

  return (
    <UserWorkspaceContext.Provider value={value}>{children}</UserWorkspaceContext.Provider>
  );
}

export function useUserWorkspace(): UserWorkspaceContextValue {
  const ctx = useContext(UserWorkspaceContext);
  if (!ctx) {
    throw new Error('useUserWorkspace must be used within a UserWorkspaceProvider');
  }
  return ctx;
}
