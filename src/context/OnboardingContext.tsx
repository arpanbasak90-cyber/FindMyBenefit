import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { useAuth } from '@/context/AuthContext';
import { profileApi } from '@/services/api';
import type { OnboardingProfile } from '@/types';

export function createBlankOnboardingProfile(fullName = ''): OnboardingProfile {
  return {
    personal: {
      userType: 'student',
      fullName,
      dateOfBirth: '',
      state: 'Maharashtra',
      city: '',
      phone: '',
      gender: '',
    },
    education: {
      academicStatus: 'current_student',
      educationLevel: "Undergraduate (Bachelor's)",
      institution: '',
      course: '',
      branch: '',
      academicOrGraduationYear: '3rd Year (Expected 2027)',
      scoreScale: 'cgpa',
      scoreValue: '',
    },
    financial: {
      annualFamilyIncomeRange: '',
      socialCategory: '',
      financialAidInterests: [],
    },
    skills: {
      technical: [],
      nonTechnical: [],
      custom: [],
    },
    preferences: {
      opportunityTypes: [],
      workModes: [],
      preferredLocations: '',
      minimumStipendOrSalary: '',
      careerGoals: '',
    },
  };
}

interface OnboardingContextValue {
  profile: OnboardingProfile;
  lastStepPath: string;
  isLoadingProfile: boolean;
  profileError: string | null;
  setLastStepPath: (path: string) => void;
  updatePersonal: (patch: Partial<OnboardingProfile['personal']>) => void;
  updateEducation: (patch: Partial<OnboardingProfile['education']>) => void;
  updateFinancial: (patch: Partial<OnboardingProfile['financial']>) => void;
  updateSkills: (patch: Partial<OnboardingProfile['skills']>) => void;
  updatePreferences: (patch: Partial<OnboardingProfile['preferences']>) => void;
  saveProfileToBackend: (options?: {
    overrideProfile?: OnboardingProfile;
    onboardingCompleted?: boolean;
  }) => Promise<void>;
  refreshProfileFromBackend: () => Promise<void>;
  initializeForNewUser: (fullName: string) => void;
}

const OnboardingContext = createContext<OnboardingContextValue | undefined>(undefined);

export function OnboardingProvider({ children }: { children: ReactNode }) {
  const { user, isAuthenticated, syncUserFromApi } = useAuth();
  const [profile, setProfile] = useState<OnboardingProfile>(() => createBlankOnboardingProfile());
  const [lastStepPath, setLastStepPathState] = useState<string>('/onboarding/personal');
  const [isLoadingProfile, setIsLoadingProfile] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);

  const refreshProfileFromBackend = useCallback(async () => {
    if (!isAuthenticated) return;
    setIsLoadingProfile(true);
    setProfileError(null);
    try {
      const res = await profileApi.getProfile();
      setProfile(res.profile);
      syncUserFromApi(res.user);
    } catch (err) {
      setProfileError(err instanceof Error ? err.message : 'Unable to load profile from server.');
    } finally {
      setIsLoadingProfile(false);
    }
  }, [isAuthenticated, syncUserFromApi]);

  useEffect(() => {
    if (!isAuthenticated || !user?.id) {
      setProfile(createBlankOnboardingProfile());
      setLastStepPathState('/onboarding/personal');
      setProfileError(null);
      return;
    }
    void refreshProfileFromBackend();
  }, [isAuthenticated, user?.id, refreshProfileFromBackend]);

  const setLastStepPath = useCallback((path: string) => {
    setLastStepPathState((prev) => (prev === path ? prev : path));
  }, []);

  const updatePersonal = useCallback((patch: Partial<OnboardingProfile['personal']>) => {
    setProfile((prev) => ({
      ...prev,
      personal: { ...prev.personal, ...patch },
    }));
  }, []);

  const updateEducation = useCallback((patch: Partial<OnboardingProfile['education']>) => {
    setProfile((prev) => ({
      ...prev,
      education: { ...prev.education, ...patch },
    }));
  }, []);

  const updateFinancial = useCallback((patch: Partial<OnboardingProfile['financial']>) => {
    setProfile((prev) => ({
      ...prev,
      financial: { ...prev.financial, ...patch },
    }));
  }, []);

  const updateSkills = useCallback((patch: Partial<OnboardingProfile['skills']>) => {
    setProfile((prev) => ({
      ...prev,
      skills: { ...prev.skills, ...patch },
    }));
  }, []);

  const updatePreferences = useCallback((patch: Partial<OnboardingProfile['preferences']>) => {
    setProfile((prev) => ({
      ...prev,
      preferences: { ...prev.preferences, ...patch },
    }));
  }, []);

  const saveProfileToBackend = useCallback(
    async (options?: { overrideProfile?: OnboardingProfile; onboardingCompleted?: boolean }) => {
      const source = options?.overrideProfile ?? profile;
      setProfileError(null);
      const res = await profileApi.updateProfile({
        personal: source.personal,
        education: source.education,
        financial: source.financial,
        skills: source.skills,
        preferences: source.preferences,
        ...(typeof options?.onboardingCompleted === 'boolean'
          ? { onboardingCompleted: options.onboardingCompleted }
          : {}),
      });
      setProfile(res.profile);
      syncUserFromApi(res.user);
    },
    [profile, syncUserFromApi]
  );

  const initializeForNewUser = useCallback((fullName: string) => {
    setProfile(createBlankOnboardingProfile(fullName));
    setLastStepPathState('/onboarding/personal');
    setProfileError(null);
  }, []);

  const value = useMemo<OnboardingContextValue>(
    () => ({
      profile,
      lastStepPath,
      isLoadingProfile,
      profileError,
      setLastStepPath,
      updatePersonal,
      updateEducation,
      updateFinancial,
      updateSkills,
      updatePreferences,
      saveProfileToBackend,
      refreshProfileFromBackend,
      initializeForNewUser,
    }),
    [
      profile,
      lastStepPath,
      isLoadingProfile,
      profileError,
      setLastStepPath,
      updatePersonal,
      updateEducation,
      updateFinancial,
      updateSkills,
      updatePreferences,
      saveProfileToBackend,
      refreshProfileFromBackend,
      initializeForNewUser,
    ]
  );

  return <OnboardingContext.Provider value={value}>{children}</OnboardingContext.Provider>;
}

export function useOnboarding(): OnboardingContextValue {
  const ctx = useContext(OnboardingContext);
  if (!ctx) {
    throw new Error('useOnboarding must be used within an OnboardingProvider');
  }
  return ctx;
}
