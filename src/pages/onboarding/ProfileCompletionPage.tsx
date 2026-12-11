import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { OnboardingLayout } from '@/components/layout';
import { Badge, Button, Card, LinkButton, MaterialIcon, ProgressBar } from '@/components/ui';
import { useOnboarding } from '@/context/OnboardingContext';
import { calculateProfileCompletion } from '@/utils/profileCompletion';

export function ProfileCompletionPage() {
  const { profile, saveProfileToBackend } = useOnboarding();
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const navigate = useNavigate();

  const report = calculateProfileCompletion(profile);
  const isFull = report.percentage === 100;

  const personalSec = report.sections.find((s) => s.id === 'personal');
  const educationSec = report.sections.find((s) => s.id === 'education');
  const skillsSec = report.sections.find((s) => s.id === 'skills');
  const prefSec = report.sections.find((s) => s.id === 'preferences');

  async function handleContinueToDashboard() {
    setSaveError('');
    setIsSaving(true);
    try {
      await saveProfileToBackend({ onboardingCompleted: true });
      navigate('/dashboard');
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Unable to finalize onboarding.');
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <OnboardingLayout
      centered
      rightHeaderSlot={
        <Badge
          variant={isFull ? 'success' : 'primary'}
          mono
          className="px-3 py-1"
        >
          <MaterialIcon name={isFull ? 'check_circle' : 'pending'} className="text-label-sm" />
          <span>{report.percentage}% Complete</span>
        </Badge>
      }
    >
      <Card
        variant="elevated"
        padding="xl"
        className="w-full max-w-2xl flex flex-col items-center text-center gap-gutter-lg"
      >
        {/* Completion Icon */}
        <div
          className={`w-16 h-16 rounded-full flex items-center justify-center ${
            isFull
              ? 'bg-light-success-container text-light-on-success-container'
              : 'bg-primary-95 text-light-primary'
          }`}
        >
          <MaterialIcon name="verified" filled className="text-display-md-mobile" />
        </div>

        {/* Headline & Subcopy */}
        <div className="flex flex-col gap-gutter-sm max-w-lg">
          <h1 className="font-display text-display-md-mobile md:text-display-md text-brand-navy text-balance">
            Your opportunity journey starts now
          </h1>
          <p className="font-body text-body-lg text-light-on-surface-variant text-pretty">
            We&apos;ve calibrated your eligibility profile ({report.completedSectionsCount} of{' '}
            {report.totalSections} sections ready) to rank matching scholarships, paid internships,
            and skill programs for you.
          </p>
        </div>

        {/* Profile Completion Bar + 4-Card Summary */}
        <div className="w-full bg-light-surface-container-low border border-light-outline-variant rounded-lg p-gutter-md flex flex-col gap-gutter-sm text-left">
          <div className="flex items-center justify-between gap-gutter-sm">
            <span className="font-label text-label-md text-brand-navy">Profile Strength</span>
            <span
              className={`font-mono text-mono-sm tabular-nums ${
                isFull ? 'text-light-success' : 'text-light-primary'
              }`}
            >
              {report.percentage}% Ready
            </span>
          </div>
          <ProgressBar
            value={report.percentage}
            tone={isFull ? 'success' : 'primary'}
            label="Overall profile completion"
          />

          {/* 4-Card Summary Grid (Financial data intentionally excluded from summary) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm pt-gutter-sm">
            <Link
              to="/onboarding/personal"
              className="bg-light-surface-container-lowest border border-light-outline-variant hover:border-brand-violet rounded-md p-3 flex items-start gap-2.5 transition-colors duration-state-change"
            >
              <MaterialIcon name="person" className="text-title-md text-light-primary shrink-0" />
              <div className="min-w-0">
                <p className="font-label text-label-sm text-light-on-surface-variant">Profile</p>
                <p className="font-label text-label-md text-brand-navy truncate">
                  {personalSec?.summary}
                </p>
              </div>
            </Link>

            <Link
              to="/onboarding/education"
              className="bg-light-surface-container-lowest border border-light-outline-variant hover:border-brand-violet rounded-md p-3 flex items-start gap-2.5 transition-colors duration-state-change"
            >
              <MaterialIcon name="school" className="text-title-md text-light-primary shrink-0" />
              <div className="min-w-0">
                <p className="font-label text-label-sm text-light-on-surface-variant">Education</p>
                <p className="font-label text-label-md text-brand-navy truncate">
                  {educationSec?.summary}
                </p>
              </div>
            </Link>

            <Link
              to="/onboarding/skills"
              className="bg-light-surface-container-lowest border border-light-outline-variant hover:border-brand-violet rounded-md p-3 flex items-start gap-2.5 transition-colors duration-state-change"
            >
              <MaterialIcon name="code" className="text-title-md text-light-primary shrink-0" />
              <div className="min-w-0">
                <p className="font-label text-label-sm text-light-on-surface-variant">Skills</p>
                <p className="font-label text-label-md text-brand-navy truncate">
                  {skillsSec?.summary}
                </p>
              </div>
            </Link>

            <Link
              to="/onboarding/preferences"
              className="bg-light-surface-container-lowest border border-light-outline-variant hover:border-brand-violet rounded-md p-3 flex items-start gap-2.5 transition-colors duration-state-change"
            >
              <MaterialIcon name="tune" className="text-title-md text-light-primary shrink-0" />
              <div className="min-w-0">
                <p className="font-label text-label-sm text-light-on-surface-variant">
                  Looking For
                </p>
                <p className="font-label text-label-md text-brand-navy truncate">
                  {prefSec?.summary}
                </p>
              </div>
            </Link>
          </div>
        </div>

        {/* Completed Sections & Missing Information Breakdown */}
        <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-gutter-md text-left">
          <div className="bg-light-surface border border-light-outline-variant rounded-lg p-gutter-md flex flex-col gap-2">
            <h2 className="font-label text-label-md text-brand-navy">Sections Status</h2>
            <ul className="flex flex-col gap-1.5">
              {report.sections.map((sec) => (
                <li key={sec.id} className="flex items-center justify-between gap-2 text-body-sm">
                  <span className="inline-flex items-center gap-1.5 text-brand-navy">
                    <MaterialIcon
                      name={sec.isComplete ? 'check_circle' : 'radio_button_unchecked'}
                      className={`text-label-md ${
                        sec.isComplete ? 'text-light-success' : 'text-light-primary'
                      }`}
                    />
                    <span>{sec.title}</span>
                  </span>
                  <Link
                    to={sec.editPath}
                    className="font-label text-label-sm text-light-primary hover:underline shrink-0"
                  >
                    Edit
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-light-surface border border-light-outline-variant rounded-lg p-gutter-md flex flex-col gap-2">
            <h2 className="font-label text-label-md text-brand-navy">Missing Information</h2>
            {report.allMissingItems.length === 0 ? (
              <p className="font-body text-body-sm text-light-success">
                All required and optional profile items are complete!
              </p>
            ) : (
              <ul className="flex flex-col gap-1.5">
                {report.allMissingItems.slice(0, 4).map((item) => (
                  <li key={item.label} className="flex items-start justify-between gap-2 text-label-sm">
                    <span className="font-body text-light-on-surface-variant">{item.label}</span>
                    <Link
                      to={item.editPath}
                      className="font-label text-light-primary hover:underline shrink-0"
                    >
                      Add
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {saveError && (
          <p className="font-body text-body-sm text-light-error" role="alert">
            {saveError}
          </p>
        )}

        {/* Primary & Secondary Actions */}
        <div className="w-full flex flex-col sm:flex-row items-center justify-center gap-gutter-md pt-gutter-xs">
          <Button
            variant="primary"
            size="lg"
            disabled={isSaving}
            onClick={handleContinueToDashboard}
            className="w-full sm:w-auto px-gutter-xl py-3.5"
          >
            <MaterialIcon name="auto_awesome" className="text-title-md" />
            <span>{isSaving ? 'Finalizing...' : 'Discover My Opportunities'}</span>
          </Button>

          <LinkButton to="/onboarding/personal" variant="tertiary" size="md">
            Review Profile Details
          </LinkButton>
        </div>
      </Card>
    </OnboardingLayout>
  );
}
