import { useEffect, type ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { BrandLogo } from '@/components/domain';
import { ProgressBar } from '@/components/ui';
import { ONBOARDING_STEPS } from '@/config/navigation';
import { useAuth } from '@/context/AuthContext';
import { useOnboarding } from '@/context/OnboardingContext';

export interface OnboardingLayoutProps {
  currentStep?: number; // 1..5, omit for completion screen
  rightHeaderSlot?: ReactNode;
  centered?: boolean;
  children: ReactNode;
}

export function OnboardingLayout({
  currentStep,
  rightHeaderSlot,
  centered = false,
  children,
}: OnboardingLayoutProps) {
  const totalSteps = ONBOARDING_STEPS.length;
  const location = useLocation();
  const { user } = useAuth();
  const { setLastStepPath } = useOnboarding();

  useEffect(() => {
    if (currentStep && location.pathname.startsWith('/onboarding')) {
      setLastStepPath(location.pathname);
    }
  }, [currentStep, location.pathname, setLastStepPath]);

  const saveExitTarget = user?.onboardingCompleted ? '/dashboard' : '/';

  return (
    <div className="min-h-screen flex flex-col bg-light-surface">
      {/* Onboarding Top Bar */}
      <header className="bg-light-surface-container-lowest border-b border-light-outline-variant">
        <div className="max-w-4xl mx-auto px-gutter-md sm:px-page-margin h-16 flex items-center justify-between gap-gutter-md">
          <BrandLogo to="/" />
          {rightHeaderSlot ?? (
            <div className="flex items-center gap-gutter-md">
              {currentStep && (
                <span className="font-mono text-mono-sm text-light-primary tabular-nums">
                  Step {currentStep} of {totalSteps}
                </span>
              )}
              <Link
                to={saveExitTarget}
                className="font-label text-label-md text-light-on-surface-variant hover:text-brand-navy"
              >
                Save &amp; Exit
              </Link>
            </div>
          )}
        </div>
      </header>

      <main
        className={
          centered
            ? 'flex-1 flex items-center justify-center py-gutter-xl px-gutter-md sm:px-page-margin'
            : 'flex-1 py-gutter-xl px-gutter-md sm:px-page-margin'
        }
      >
        {currentStep ? (
          <div className="max-w-3xl mx-auto flex flex-col gap-gutter-lg w-full">
            {/* Step Progress Indicator */}
            <nav aria-label="Onboarding progress" className="flex flex-col gap-gutter-sm">
              <ProgressBar
                value={currentStep}
                max={totalSteps}
                size="sm"
                label={`Onboarding step ${currentStep} of ${totalSteps}`}
              />
              <ol className="grid grid-cols-5 gap-2 text-center">
                {ONBOARDING_STEPS.map((s) => {
                  const isDone = s.step < currentStep;
                  const isActive = s.step === currentStep;
                  const textClass = isDone
                    ? 'text-light-success'
                    : isActive
                      ? 'text-light-primary font-semibold'
                      : 'text-light-on-surface-variant';
                  return (
                    <li key={s.step} className={`font-label text-label-sm ${textClass}`}>
                      <Link to={s.path} className="hover:underline">
                        {s.shortLabel}
                        {isDone ? ' ✓' : ''}
                      </Link>
                    </li>
                  );
                })}
              </ol>
            </nav>

            {children}
          </div>
        ) : (
          children
        )}
      </main>
    </div>
  );
}
