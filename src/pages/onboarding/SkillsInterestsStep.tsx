import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { OnboardingLayout } from '@/components/layout';
import { Badge, Button, Card, LinkButton, MaterialIcon } from '@/components/ui';
import { useOnboarding } from '@/context/OnboardingContext';

const TECHNICAL_SKILLS = [
  'Python',
  'Java',
  'C++',
  'React',
  'HTML',
  'CSS',
  'JavaScript',
  'SQL',
  'AI/ML',
  'Data Science',
];

const NON_TECHNICAL_SKILLS = [
  'Communication',
  'Public Speaking',
  'Project Management',
  'Content Writing',
  'Financial Modeling',
  'UI/UX Research',
];

export function SkillsInterestsStep() {
  const { profile, updateSkills, saveProfileToBackend, setLastStepPath } = useOnboarding();
  const { skills } = profile;
  const [customSkillInput, setCustomSkillInput] = useState('');
  const [error, setError] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const navigate = useNavigate();

  const totalSelected =
    skills.technical.length + skills.nonTechnical.length + skills.custom.length;

  function toggleTechnical(skill: string) {
    setError('');
    const next = skills.technical.includes(skill)
      ? skills.technical.filter((s) => s !== skill)
      : [...skills.technical, skill];
    updateSkills({ technical: next });
  }

  function toggleNonTechnical(skill: string) {
    setError('');
    const next = skills.nonTechnical.includes(skill)
      ? skills.nonTechnical.filter((s) => s !== skill)
      : [...skills.nonTechnical, skill];
    updateSkills({ nonTechnical: next });
  }

  function toggleCustom(skill: string) {
    setError('');
    const next = skills.custom.includes(skill)
      ? skills.custom.filter((s) => s !== skill)
      : [...skills.custom, skill];
    updateSkills({ custom: next });
  }

  function handleAddCustomSkill() {
    const trimmed = customSkillInput.trim();
    if (!trimmed) return;
    const allExisting = [...skills.technical, ...skills.nonTechnical, ...skills.custom];
    const alreadyExists = allExisting.some((s) => s.toLowerCase() === trimmed.toLowerCase());
    if (alreadyExists) {
      setCustomSkillInput('');
      return;
    }
    setError('');
    updateSkills({ custom: [...skills.custom, trimmed] });
    setCustomSkillInput('');
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (totalSelected === 0) {
      setError('Please select or add at least 1 skill so we can match opportunities for you.');
      return;
    }
    setError('');
    setIsSaving(true);
    try {
      await saveProfileToBackend();
      setLastStepPath('/onboarding/preferences');
      navigate('/onboarding/preferences');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save skills.');
    } finally {
      setIsSaving(false);
    }
  }

  function chipClass(selected: boolean): string {
    return selected
      ? 'px-3.5 py-2 rounded-full border border-brand-violet bg-primary-95 text-light-primary font-label text-label-md transition-colors duration-state-change'
      : 'px-3.5 py-2 rounded-full border border-light-outline-variant bg-light-surface-container-lowest text-brand-navy hover:border-brand-violet font-label text-label-md transition-colors duration-state-change';
  }

  return (
    <OnboardingLayout currentStep={4}>
      <Card padding="xl" className="flex flex-col gap-gutter-lg">
        <div className="flex items-start justify-between gap-gutter-md">
          <div className="flex flex-col gap-1">
            <h1 className="font-headline text-headline-lg text-brand-navy">
              Skills &amp; areas of interest
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Pick the skills you have or are actively learning so we can match paid internships,
              jobs, and fellowships.
            </p>
          </div>
          <Badge variant="primary" mono className="px-3 py-1">
            {totalSelected} selected
          </Badge>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-lg" noValidate>
          {/* Technical Skills */}
          <div className="flex flex-col gap-gutter-sm">
            <h2 className="font-label text-label-md text-brand-navy">Technical Skills</h2>
            <div className="flex flex-wrap gap-2">
              {TECHNICAL_SKILLS.map((skill) => {
                const selected = skills.technical.includes(skill);
                return (
                  <button
                    key={skill}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => toggleTechnical(skill)}
                    className={chipClass(selected)}
                  >
                    {skill}
                    {selected ? ' ✓' : ''}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Non-Technical & Professional Skills */}
          <div className="flex flex-col gap-gutter-sm">
            <h2 className="font-label text-label-md text-brand-navy">
              Non-Technical &amp; Professional Skills
            </h2>
            <div className="flex flex-wrap gap-2">
              {NON_TECHNICAL_SKILLS.map((skill) => {
                const selected = skills.nonTechnical.includes(skill);
                return (
                  <button
                    key={skill}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => toggleNonTechnical(skill)}
                    className={chipClass(selected)}
                  >
                    {skill}
                    {selected ? ' ✓' : ''}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Custom Skill Entry */}
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <label htmlFor="custom-skill-input" className="font-label text-label-md text-brand-navy">
                Add another skill or domain
              </label>
              <span className="font-label text-label-sm text-light-on-surface-variant">
                Optional
              </span>
            </div>
            <div className="flex gap-gutter-sm">
              <input
                id="custom-skill-input"
                type="text"
                value={customSkillInput}
                onChange={(e) => setCustomSkillInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddCustomSkill();
                  }
                }}
                placeholder="e.g. Figma, Embedded Systems, Policy Research"
                className="flex-1 rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-2.5 font-body text-body-md text-brand-navy placeholder:text-light-on-surface-variant focus:border-brand-violet focus:ring-2 focus:ring-primary-90 focus:outline-none"
              />
              <button
                type="button"
                onClick={handleAddCustomSkill}
                className="inline-flex items-center justify-center gap-1.5 px-gutter-lg py-2.5 rounded-DEFAULT bg-light-surface-container-low text-brand-navy border border-light-outline-variant hover:border-brand-violet hover:bg-primary-95 font-label text-label-md transition-colors duration-state-change"
              >
                <MaterialIcon name="add" className="text-title-md" />
                <span>Add Skill</span>
              </button>
            </div>
            {skills.custom.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {skills.custom.map((skill) => (
                  <button
                    key={skill}
                    type="button"
                    aria-pressed="true"
                    title="Click to remove custom skill"
                    onClick={() => toggleCustom(skill)}
                    className={chipClass(true)}
                  >
                    {skill} ✓
                  </button>
                ))}
              </div>
            )}
          </div>

          {error && (
            <p className="font-body text-body-sm text-light-error" role="alert">
              {error}
            </p>
          )}

          {/* Navigation Footer */}
          <div className="flex items-center justify-between gap-gutter-md pt-gutter-lg border-t border-light-outline-variant">
            <LinkButton to="/onboarding/financial" variant="secondary" size="md">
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
