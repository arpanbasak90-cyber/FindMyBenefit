import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { OnboardingLayout } from '@/components/layout';
import { Button, Card, Input, LinkButton, MaterialIcon, Select } from '@/components/ui';
import { useOnboarding } from '@/context/OnboardingContext';
import type { UserPersonaType } from '@/types';

const USER_TYPE_OPTIONS: {
  value: UserPersonaType;
  icon: string;
  label: string;
  description: string;
}[] = [
  {
    value: 'student',
    icon: 'school',
    label: 'Student',
    description: 'Currently enrolled in college or school',
  },
  {
    value: 'graduate',
    icon: 'workspace_premium',
    label: 'Graduate',
    description: 'Completed degree, exploring next steps',
  },
  {
    value: 'job_seeker',
    icon: 'work',
    label: 'Job Seeker',
    description: 'Actively looking for roles or upskilling',
  },
];

const INDIAN_STATES = [
  'Maharashtra',
  'Karnataka',
  'Delhi',
  'Tamil Nadu',
  'Uttar Pradesh',
  'Gujarat',
  'West Bengal',
  'Telangana',
  'Rajasthan',
  'Kerala',
  'Madhya Pradesh',
  'Punjab',
  'Other State / UT',
];

interface PersonalErrors {
  fullName?: string;
  dateOfBirth?: string;
  state?: string;
  city?: string;
  phone?: string;
}

export function PersonalInfoStep() {
  const { profile, updatePersonal, saveProfileToBackend, setLastStepPath } = useOnboarding();
  const { personal } = profile;
  const [errors, setErrors] = useState<PersonalErrors>({});
  const [saveError, setSaveError] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const navigate = useNavigate();

  function validate(): boolean {
    const next: PersonalErrors = {};
    if (!personal.fullName.trim()) {
      next.fullName = 'Full name is required.';
    }
    if (!personal.dateOfBirth) {
      next.dateOfBirth = 'Date of birth is required.';
    }
    if (!personal.state.trim()) {
      next.state = 'Please select your state or union territory.';
    }
    if (!personal.city.trim()) {
      next.city = 'City or district is required.';
    }
    if (personal.phone?.trim() && !/^[+\d\s-]{8,16}$/.test(personal.phone.trim())) {
      next.phone = 'Enter a valid phone number or leave blank.';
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
      setLastStepPath('/onboarding/education');
      navigate('/onboarding/education');
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Unable to save personal details.');
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <OnboardingLayout currentStep={1}>
      <Card padding="xl" className="flex flex-col gap-gutter-lg">
        <div className="flex flex-col gap-1">
          <h1 className="font-headline text-headline-lg text-brand-navy">Tell us about yourself</h1>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Basic details help us filter state-specific schemes, age limits, and student or graduate
            eligibility.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-lg" noValidate>
          {/* User Type Selection */}
          <fieldset className="flex flex-col gap-gutter-sm">
            <legend className="font-label text-label-md text-brand-navy mb-1">
              Which best describes you right now?
            </legend>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
              {USER_TYPE_OPTIONS.map((opt) => (
                <label key={opt.value} className="cursor-pointer">
                  <input
                    type="radio"
                    name="userType"
                    value={opt.value}
                    checked={personal.userType === opt.value}
                    onChange={() => updatePersonal({ userType: opt.value })}
                    className="sr-only peer"
                  />
                  <div className="p-gutter-md rounded-lg border border-light-outline-variant peer-checked:border-brand-violet peer-checked:bg-primary-95 transition-colors duration-state-change flex flex-col gap-1 h-full">
                    <MaterialIcon name={opt.icon} className="text-title-md text-light-primary" />
                    <span className="font-title text-title-md text-brand-navy">{opt.label}</span>
                    <span className="font-body text-label-sm text-light-on-surface-variant">
                      {opt.description}
                    </span>
                  </div>
                </label>
              ))}
            </div>
          </fieldset>

          {/* Name & DOB */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            <Input
              id="pi-name"
              label="Full Name"
              type="text"
              placeholder="Enter your full name"
              value={personal.fullName}
              onChange={(e) => updatePersonal({ fullName: e.target.value })}
              errorText={errors.fullName}
              required
            />
            <Input
              id="pi-dob"
              label="Date of Birth"
              type="date"
              value={personal.dateOfBirth}
              onChange={(e) => updatePersonal({ dateOfBirth: e.target.value })}
              errorText={errors.dateOfBirth}
              required
            />
          </div>

          {/* State & City */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            <Select
              id="pi-state"
              label="State / Union Territory"
              value={personal.state}
              onChange={(e) => updatePersonal({ state: e.target.value })}
            >
              {INDIAN_STATES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </Select>

            <Input
              id="pi-city"
              label="City / District"
              type="text"
              placeholder="e.g. Pune, Bengaluru, Jaipur"
              value={personal.city}
              onChange={(e) => updatePersonal({ city: e.target.value })}
              errorText={errors.city}
              required
            />
          </div>

          {/* Optional Phone & Optional Gender */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            <Input
              id="pi-phone"
              label="Phone Number"
              optionalLabel="Optional"
              type="tel"
              placeholder="+91 98XXX XXXXX"
              value={personal.phone ?? ''}
              onChange={(e) => updatePersonal({ phone: e.target.value })}
              helperText="Only used if you opt into SMS deadline alerts."
              errorText={errors.phone}
            />

            <Select
              id="pi-gender"
              label="Gender"
              optionalLabel="Optional"
              value={personal.gender ?? ''}
              onChange={(e) => updatePersonal({ gender: e.target.value })}
              helperText="Helps surface women-in-STEM & targeted scholarships."
            >
              <option value="">Prefer not to say</option>
              <option value="Female">Female</option>
              <option value="Male">Male</option>
              <option value="Non-binary">Non-binary</option>
            </Select>
          </div>

          {saveError && (
            <p className="font-body text-body-sm text-light-error" role="alert">
              {saveError}
            </p>
          )}

          {/* Navigation Footer */}
          <div className="flex items-center justify-between gap-gutter-md pt-gutter-lg border-t border-light-outline-variant">
            <LinkButton to="/" variant="secondary" size="md">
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
