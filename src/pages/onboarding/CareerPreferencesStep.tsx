import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { OnboardingLayout } from '@/components/layout';
import { Button, Card, Input, LinkButton, MaterialIcon, Select } from '@/components/ui';
import { useOnboarding } from '@/context/OnboardingContext';

const OPPORTUNITY_TYPE_TILES = [
  { id: 'Scholarships', icon: 'school', label: 'Scholarships' },
  { id: 'Paid Internships', icon: 'work', label: 'Paid Internships' },
  { id: 'Full-time Jobs', icon: 'trending_up', label: 'Full-time Jobs' },
  { id: 'Government Jobs', icon: 'badge', label: 'Government Jobs' },
  { id: 'Skill Development', icon: 'psychology', label: 'Skill Development' },
  { id: 'Government Schemes', icon: 'account_balance', label: 'Government Schemes' },
];

const WORK_MODES = ['Remote', 'Hybrid', 'On-site'];

const STIPEND_OPTIONS = [
  { value: '', label: 'Any / No preference' },
  { value: '₹10,000+ / month (Internships)', label: '₹10,000+ / month (Internships)' },
  { value: '₹25,000+ / month (Internships)', label: '₹25,000+ / month (Internships)' },
  { value: '₹4L – ₹8L / year (Full-time)', label: '₹4L – ₹8L / year (Full-time)' },
  { value: '₹8L+ / year (Full-time)', label: '₹8L+ / year (Full-time)' },
];

interface PreferencesErrors {
  opportunityTypes?: string;
  workModes?: string;
  preferredLocations?: string;
}

export function CareerPreferencesStep() {
  const { profile, updatePreferences, saveProfileToBackend, setLastStepPath } = useOnboarding();
  const { preferences } = profile;
  const [errors, setErrors] = useState<PreferencesErrors>({});
  const [saveError, setSaveError] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const navigate = useNavigate();

  function toggleOpportunityType(typeLabel: string) {
    const exists = preferences.opportunityTypes.includes(typeLabel);
    const next = exists
      ? preferences.opportunityTypes.filter((t) => t !== typeLabel)
      : [...preferences.opportunityTypes, typeLabel];
    updatePreferences({ opportunityTypes: next });
  }

  function toggleWorkMode(mode: string) {
    const exists = preferences.workModes.includes(mode);
    const next = exists
      ? preferences.workModes.filter((m) => m !== mode)
      : [...preferences.workModes, mode];
    updatePreferences({ workModes: next });
  }

  function validate(): boolean {
    const next: PreferencesErrors = {};
    if (preferences.opportunityTypes.length === 0) {
      next.opportunityTypes = 'Select at least one opportunity type.';
    }
    if (preferences.workModes.length === 0) {
      next.workModes = 'Select at least one work mode.';
    }
    if (!preferences.preferredLocations.trim()) {
      next.preferredLocations = 'Enter preferred cities or "Anywhere in India".';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaveError('');
    if (!validate()) return;
    setIsSaving(true);
    try {
      await saveProfileToBackend();
      setLastStepPath('/onboarding/complete');
      navigate('/onboarding/complete');
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Unable to save preferences.');
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <OnboardingLayout currentStep={5}>
      <Card padding="xl" className="flex flex-col gap-gutter-lg">
        <div className="flex flex-col gap-1">
          <h1 className="font-headline text-headline-lg text-brand-navy">
            What are you looking for?
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Select the opportunity types, work modes, and locations you want prioritized in your
            feed.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-lg" noValidate>
          {/* Opportunity Categories */}
          <fieldset className="flex flex-col gap-gutter-sm">
            <legend className="font-label text-label-md text-brand-navy mb-1">
              Opportunity Types (select all that apply)
            </legend>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-sm">
              {OPPORTUNITY_TYPE_TILES.map((tile) => {
                const checked = preferences.opportunityTypes.includes(tile.id);
                return (
                  <label key={tile.id} className="cursor-pointer">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleOpportunityType(tile.id)}
                      className="sr-only peer"
                    />
                    <div className="p-gutter-md rounded-lg border border-light-outline-variant peer-checked:border-brand-violet peer-checked:bg-primary-95 transition-colors duration-state-change flex items-center gap-gutter-sm">
                      <MaterialIcon name={tile.icon} className="text-title-md text-light-primary" />
                      <span className="font-label text-label-md text-brand-navy">{tile.label}</span>
                    </div>
                  </label>
                );
              })}
            </div>
            {errors.opportunityTypes && (
              <p className="font-body text-body-sm text-light-error" role="alert">
                {errors.opportunityTypes}
              </p>
            )}
          </fieldset>

          {/* Work Mode */}
          <fieldset className="flex flex-col gap-gutter-sm">
            <legend className="font-label text-label-md text-brand-navy">Preferred Work Mode</legend>
            <div className="grid grid-cols-3 gap-gutter-sm">
              {WORK_MODES.map((mode) => {
                const checked = preferences.workModes.includes(mode);
                return (
                  <label key={mode} className="cursor-pointer">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleWorkMode(mode)}
                      className="sr-only peer"
                    />
                    <div className="py-2.5 px-gutter-md rounded-DEFAULT border border-light-outline-variant peer-checked:border-brand-violet peer-checked:bg-primary-95 text-center font-label text-label-md text-brand-navy transition-colors duration-state-change">
                      {mode}
                    </div>
                  </label>
                );
              })}
            </div>
            {errors.workModes && (
              <p className="font-body text-body-sm text-light-error" role="alert">
                {errors.workModes}
              </p>
            )}
          </fieldset>

          {/* Preferred Location & Optional Stipend/Salary Range */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            <Input
              id="pref-location"
              label="Preferred Cities / Regions"
              type="text"
              placeholder="e.g. Bengaluru, Delhi NCR, Anywhere in India"
              value={preferences.preferredLocations}
              onChange={(e) => updatePreferences({ preferredLocations: e.target.value })}
              errorText={errors.preferredLocations}
              required
            />

            <Select
              id="pref-stipend"
              label="Minimum Stipend / Salary"
              optionalLabel="Optional"
              value={preferences.minimumStipendOrSalary ?? ''}
              onChange={(e) => updatePreferences({ minimumStipendOrSalary: e.target.value })}
            >
              {STIPEND_OPTIONS.map((opt) => (
                <option key={opt.label} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </Select>
          </div>

          {/* Career Goals */}
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <label htmlFor="career-goals" className="font-label text-label-md text-brand-navy">
                Career Goals
              </label>
              <span className="font-label text-label-sm text-light-on-surface-variant">
                Optional
              </span>
            </div>
            <textarea
              id="career-goals"
              rows={3}
              value={preferences.careerGoals ?? ''}
              onChange={(e) => updatePreferences({ careerGoals: e.target.value })}
              placeholder="Briefly describe what you're aiming for (e.g. Summer AI/ML internship at a product startup, or funding for final-year research)."
              className="w-full rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-2.5 font-body text-body-md text-brand-navy placeholder:text-light-on-surface-variant focus:border-brand-violet focus:ring-2 focus:ring-primary-90 focus:outline-none"
            />
          </div>

          {saveError && (
            <p className="font-body text-body-sm text-light-error" role="alert">
              {saveError}
            </p>
          )}

          {/* Navigation Footer */}
          <div className="flex items-center justify-between gap-gutter-md pt-gutter-lg border-t border-light-outline-variant">
            <LinkButton to="/onboarding/skills" variant="secondary" size="md">
              <MaterialIcon name="arrow_back" className="text-title-md" />
              <span>Back</span>
            </LinkButton>

            <Button type="submit" variant="primary" size="md" disabled={isSaving}>
              <span>{isSaving ? 'Saving...' : 'Continue'}</span>
              <MaterialIcon name="arrow_forward" className="text-title-md" />
            </Button>
          </div>
        </form>
      </Card>
    </OnboardingLayout>
  );
}
