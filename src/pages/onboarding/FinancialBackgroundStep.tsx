import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { OnboardingLayout } from '@/components/layout';
import { Badge, Button, Card, Checkbox, LinkButton, MaterialIcon, Select } from '@/components/ui';
import { useOnboarding } from '@/context/OnboardingContext';

const INCOME_RANGES = [
  { value: '', label: 'Prefer not to specify' },
  { value: 'Below ₹2,50,000 / year', label: 'Below ₹2,50,000 / year' },
  { value: '₹2,50,000 – ₹5,00,000 / year', label: '₹2,50,000 – ₹5,00,000 / year' },
  { value: '₹5,00,000 – ₹8,00,000 / year', label: '₹5,00,000 – ₹8,00,000 / year' },
  { value: 'Above ₹8,00,000 / year', label: 'Above ₹8,00,000 / year' },
];

const SOCIAL_CATEGORIES = [
  { value: '', label: 'Prefer not to specify' },
  { value: 'General', label: 'General' },
  { value: 'EWS (Economically Weaker Section)', label: 'EWS (Economically Weaker Section)' },
  { value: 'OBC-NCL', label: 'OBC-NCL' },
  { value: 'SC', label: 'SC' },
  { value: 'ST', label: 'ST' },
];

const FINANCIAL_AID_OPTIONS = [
  'Merit-cum-Means Scholarships',
  'Tuition & Exam Fee Waivers',
  'Hostel & Stipend Support',
  'Education Loan Interest Subsidy',
];

export function FinancialBackgroundStep() {
  const { profile, updateFinancial, saveProfileToBackend, setLastStepPath } = useOnboarding();
  const { financial } = profile;
  const [saveError, setSaveError] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const navigate = useNavigate();

  function toggleAidInterest(interest: string) {
    const exists = financial.financialAidInterests.includes(interest);
    const next = exists
      ? financial.financialAidInterests.filter((i) => i !== interest)
      : [...financial.financialAidInterests, interest];
    updateFinancial({ financialAidInterests: next });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaveError('');
    setIsSaving(true);
    try {
      await saveProfileToBackend();
      setLastStepPath('/onboarding/skills');
      navigate('/onboarding/skills');
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Unable to save financial preferences.');
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <OnboardingLayout currentStep={3}>
      <Card padding="xl" className="flex flex-col gap-gutter-lg">
        <div className="flex flex-col gap-1">
          <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
            <h1 className="font-headline text-headline-lg text-brand-navy">Financial background</h1>
            <Badge variant="primary" className="py-1">
              All fields optional
            </Badge>
          </div>
          <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
            Many Indian scholarships and fee-waiver schemes use family income brackets to determine
            eligibility.
          </p>
        </div>

        {/* Purpose & Privacy Explanation Banner */}
        <div className="bg-light-surface-container-low border border-light-outline-variant rounded-lg p-gutter-md flex items-start gap-gutter-sm">
          <MaterialIcon name="shield_lock" className="text-title-md text-light-primary shrink-0 mt-0.5" />
          <div className="flex flex-col gap-0.5">
            <p className="font-label text-label-md text-brand-navy">
              Why we ask—and what we never ask for
            </p>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Selecting an income range helps us surface need-based grants you qualify for. We never
              request bank details, PAN, Aadhaar, or income certificates here, and these values are
              kept private to eligibility matching.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-lg" noValidate>
          {/* Annual Family Income Range */}
          <Select
            id="income-range"
            label="Annual Family Income Range"
            optionalLabel="Optional"
            value={financial.annualFamilyIncomeRange ?? ''}
            onChange={(e) => updateFinancial({ annualFamilyIncomeRange: e.target.value })}
          >
            {INCOME_RANGES.map((opt) => (
              <option key={opt.label} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </Select>

          {/* Category / Reservation Eligibility */}
          <Select
            id="income-category"
            label="Social / Income Category"
            optionalLabel="Optional"
            value={financial.socialCategory ?? ''}
            onChange={(e) => updateFinancial({ socialCategory: e.target.value })}
          >
            {SOCIAL_CATEGORIES.map((opt) => (
              <option key={opt.label} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </Select>

          {/* Scholarship Interests */}
          <fieldset className="flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between">
              <legend className="font-label text-label-md text-brand-navy">
                Financial Aid &amp; Scholarship Interests
              </legend>
              <span className="font-label text-label-sm text-light-on-surface-variant">
                Optional
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
              {FINANCIAL_AID_OPTIONS.map((option) => (
                <Checkbox
                  key={option}
                  cardStyle
                  checked={financial.financialAidInterests.includes(option)}
                  onChange={() => toggleAidInterest(option)}
                  label={option}
                />
              ))}
            </div>
          </fieldset>

          {saveError && (
            <p className="font-body text-body-sm text-light-error" role="alert">
              {saveError}
            </p>
          )}

          {/* Navigation Footer */}
          <div className="flex items-center justify-between gap-gutter-md pt-gutter-lg border-t border-light-outline-variant">
            <LinkButton to="/onboarding/education" variant="secondary" size="md">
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
