import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from '@/context/AuthContext';
import { OnboardingProvider } from '@/context/OnboardingContext';
import { UserWorkspaceProvider } from '@/context/UserWorkspaceContext';
import { AdminGuard, AuthGuard, OnboardingGuard, PublicOnlyGuard } from '@/routes/RouteGuards';

const LandingPage = lazy(() =>
  import('@/pages/public/LandingPage').then((m) => ({ default: m.LandingPage }))
);
const LoginPage = lazy(() =>
  import('@/pages/public/LoginPage').then((m) => ({ default: m.LoginPage }))
);
const RegisterPage = lazy(() =>
  import('@/pages/public/RegisterPage').then((m) => ({ default: m.RegisterPage }))
);

const PersonalInfoStep = lazy(() =>
  import('@/pages/onboarding/PersonalInfoStep').then((m) => ({ default: m.PersonalInfoStep }))
);
const EducationDetailsStep = lazy(() =>
  import('@/pages/onboarding/EducationDetailsStep').then((m) => ({
    default: m.EducationDetailsStep,
  }))
);
const FinancialBackgroundStep = lazy(() =>
  import('@/pages/onboarding/FinancialBackgroundStep').then((m) => ({
    default: m.FinancialBackgroundStep,
  }))
);
const SkillsInterestsStep = lazy(() =>
  import('@/pages/onboarding/SkillsInterestsStep').then((m) => ({
    default: m.SkillsInterestsStep,
  }))
);
const CareerPreferencesStep = lazy(() =>
  import('@/pages/onboarding/CareerPreferencesStep').then((m) => ({
    default: m.CareerPreferencesStep,
  }))
);
const ProfileCompletionPage = lazy(() =>
  import('@/pages/onboarding/ProfileCompletionPage').then((m) => ({
    default: m.ProfileCompletionPage,
  }))
);

const DashboardPage = lazy(() =>
  import('@/pages/app/DashboardPage').then((m) => ({ default: m.DashboardPage }))
);
const DiscoverPage = lazy(() =>
  import('@/pages/app/DiscoverPage').then((m) => ({ default: m.DiscoverPage }))
);
const OpportunityDetailPage = lazy(() =>
  import('@/pages/app/OpportunityDetailPage').then((m) => ({
    default: m.OpportunityDetailPage,
  }))
);
const MyOpportunitiesPage = lazy(() =>
  import('@/pages/app/MyOpportunitiesPage').then((m) => ({ default: m.MyOpportunitiesPage }))
);
const AiAssistantPage = lazy(() =>
  import('@/pages/app/AiAssistantPage').then((m) => ({ default: m.AiAssistantPage }))
);
const ProfilePage = lazy(() =>
  import('@/pages/app/ProfilePage').then((m) => ({ default: m.ProfilePage }))
);
const SettingsPage = lazy(() =>
  import('@/pages/app/SettingsPage').then((m) => ({ default: m.SettingsPage }))
);

const AdminDashboardPage = lazy(() =>
  import('@/pages/admin/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage }))
);

function RouteLoadingFallback() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="min-h-screen bg-light-surface flex flex-col items-center justify-center p-gutter-lg gap-gutter-md"
    >
      <div className="w-10 h-10 rounded-full border-2 border-light-outline-variant border-t-light-primary animate-spin" />
      <p className="font-label text-label-md text-brand-navy">Loading FindMyBenefit view...</p>
    </div>
  );
}

export function AppRouter() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <OnboardingProvider>
          <UserWorkspaceProvider>
            <Suspense fallback={<RouteLoadingFallback />}>
              <Routes>
                {/* Public Landing */}
                <Route path="/" element={<LandingPage />} />

                {/* Public-Only Auth Routes */}
                <Route element={<PublicOnlyGuard />}>
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/register" element={<RegisterPage />} />
                </Route>

                {/* Onboarding Routes (Step 1 -> 5 -> Complete) */}
                <Route element={<OnboardingGuard />}>
                  <Route path="/onboarding" element={<Navigate to="/onboarding/personal" replace />} />
                  <Route path="/onboarding/personal" element={<PersonalInfoStep />} />
                  <Route path="/onboarding/education" element={<EducationDetailsStep />} />
                  <Route path="/onboarding/financial" element={<FinancialBackgroundStep />} />
                  <Route path="/onboarding/skills" element={<SkillsInterestsStep />} />
                  <Route path="/onboarding/preferences" element={<CareerPreferencesStep />} />
                  <Route path="/onboarding/complete" element={<ProfileCompletionPage />} />
                </Route>

                {/* Authenticated User App Routes */}
                <Route element={<AuthGuard />}>
                  <Route path="/dashboard" element={<DashboardPage />} />
                  <Route path="/discover" element={<DiscoverPage />} />
                  <Route path="/opportunities/:id" element={<OpportunityDetailPage />} />
                  <Route path="/my-opportunities" element={<MyOpportunitiesPage />} />
                  <Route path="/assistant" element={<AiAssistantPage />} />
                  <Route path="/profile" element={<ProfilePage />} />
                  <Route path="/settings" element={<SettingsPage />} />
                </Route>

                {/* Admin Console Routes */}
                <Route element={<AdminGuard />}>
                  <Route path="/admin" element={<AdminDashboardPage />} />
                </Route>

                {/* Fallback */}
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Suspense>
          </UserWorkspaceProvider>
        </OnboardingProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
