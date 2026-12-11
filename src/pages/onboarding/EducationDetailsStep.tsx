import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { OnboardingLayout } from '@/components/layout';
import { Button, Card, Combobox, LinkButton, MaterialIcon, Select } from '@/components/ui';
import { useOnboarding } from '@/context/OnboardingContext';
import {
  DEGREE_COURSES,
  EDUCATION_LEVEL_OPTIONS,
  INDIAN_INSTITUTIONS,
  getBranchesForCourse,
} from '@/data/educationOptions';
import type { AcademicStatus, ScoreScale } from '@/types';

const STUDENT_YEARS = [
  '1st Year (Expected 2029)',
  '2nd Year (Expected 2028)',
  '3rd Year (Expected 2027)',
  'Final Year (Expected 2026)',
];

const GRADUATE_YEARS = ['2025', '2024', '2023', '2022 or earlier'];

interface EducationErrors {
  institution?: string;
  course?: string;
  branch?: string;
  scoreValue?: string;
}

export function EducationDetailsStep() {
  const { profile, updateEducation, saveProfileToBackend, setLastStepPath } = useOnboarding();
  const { education } = profile;
  const [errors, setErrors] = useState<EducationErrors>({});
  const [saveError, setSaveError] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const navigate = useNavigate();

  const isStudent = education.academicStatus === 'current_student';
  const yearOptions = isStudent ? STUDENT_YEARS : GRADUATE_YEARS;
  const branchOptions = useMemo(
    () => getBranchesForCourse(education.course),
    [education.course]
  );

  function handleModeChange(nextStatus: AcademicStatus) {
    const nextOptions = nextStatus === 'current_student' ? STUDENT_YEARS : GRADUATE_YEARS;
    const defaultYear =
      nextStatus === 'current_student' ? '3rd Year (Expected 2027)' : nextOptions[0];
    updateEducation({
      academicStatus: nextStatus,
      academicOrGraduationYear: nextOptions.includes(education.academicOrGraduationYear)
        ? education.academicOrGraduationYear
        : defaultYear,
    });
  }

  function validate(): boolean {
    const next: EducationErrors = {};
    if (!education.institution.trim()) {
      next.institution = 'Institution or university name is required.';
    }
    if (!education.course.trim()) {
      next.course = 'Degree or course name is required.';
    }
    if (!education.branch.trim()) {
      next.branch = 'Branch or specialization is required.';
    }
    const rawScore = education.scoreValue.trim().replace('%', '');
    const numeric = Number(rawScore);
    if (!rawScore || Number.isNaN(numeric)) {
      next.scoreValue = 'Enter a valid numeric score (e.g. 8.7 or 84).';
    } else if (education.scoreScale === 'cgpa' && (numeric < 0 || numeric > 10)) {
      next.scoreValue = 'CGPA should be between 0 and 10.';
    } else if (education.scoreScale === 'percentage' && (numeric < 0 || numeric > 100)) {
      next.scoreValue = 'Percentage should be between 0 and 100.';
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
      setLastStepPath('/onboarding/financial');
      navigate('/onboarding/financial');
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Unable to save education details.');
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <OnboardingLayout currentStep={2}>
      <Card padding="xl" className="flex flex-col gap-gutter-lg">
        <div className="flex flex-col gap-1">
          <h1 className="font-headline text-headline-lg text-brand-navy">
            Your education background
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Academic degree, branch, and scores determine eligibility for merit scholarships and
            campus internships.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-lg" noValidate>
          {/* Student vs Graduate Distinction Toggle */}
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-brand-navy">Academic Status</span>
            <div className="inline-grid grid-cols-2 p-1 rounded-DEFAULT bg-light-surface-container-low border border-light-outline-variant self-start w-full sm:w-auto">
              <button
                type="button"
                onClick={() => handleModeChange('current_student')}
                className={`px-gutter-lg py-2 rounded-sm font-label text-label-md transition-colors duration-state-change ${
                  isStudent
                    ? 'bg-light-surface-container-lowest text-brand-navy shadow-sm'
                    : 'text-light-on-surface-variant hover:text-brand-navy'
                }`}
              >
                Current Student
              </button>
              <button
                type="button"
                onClick={() => handleModeChange('graduate_alumni')}
                className={`px-gutter-lg py-2 rounded-sm font-label text-label-md transition-colors duration-state-change ${
                  !isStudent
                    ? 'bg-light-surface-container-lowest text-brand-navy shadow-sm'
                    : 'text-light-on-surface-variant hover:text-brand-navy'
                }`}
              >
                Graduate / Alumni
              </button>
            </div>
          </div>

          {/* Education Level & Institution */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            <Select
              id="edu-level"
              label="Education Level"
              value={education.educationLevel}
              onChange={(e) => updateEducation({ educationLevel: e.target.value })}
            >
              {!EDUCATION_LEVEL_OPTIONS.includes(education.educationLevel) &&
                education.educationLevel.trim() && (
                  <option value={education.educationLevel}>{education.educationLevel}</option>
                )}
              {EDUCATION_LEVEL_OPTIONS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </Select>

            <Combobox
              id="edu-institution"
              label="Institution / University"
              value={education.institution}
              onChange={(institution) => {
                updateEducation({ institution });
                if (errors.institution) setErrors((prev) => ({ ...prev, institution: undefined }));
              }}
              options={INDIAN_INSTITUTIONS}
              placeholder="Search college or university (e.g. Narula Institute of Technology)"
              customOptionLabel="Other / Not Listed"
              customInputLabel="Enter your institution or university name"
              customInputPlaceholder="e.g. Your College or University Name"
              errorText={errors.institution}
              required
            />
          </div>

          {/* Course & Branch */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            <Combobox
              id="edu-course"
              label="Degree / Course"
              value={education.course}
              onChange={(course) => {
                updateEducation({ course });
                if (errors.course) setErrors((prev) => ({ ...prev, course: undefined }));
              }}
              options={DEGREE_COURSES}
              placeholder="Search degree or course (e.g. B.Tech / B.E., B.Sc., MBA)"
              customOptionLabel="Other"
              customInputLabel="Enter your degree or course name"
              customInputPlaceholder="e.g. B.Des, LL.B., B.Arch"
              errorText={errors.course}
              required
            />

            <Combobox
              id="edu-branch"
              label="Branch / Specialization"
              value={education.branch}
              onChange={(branch) => {
                updateEducation({ branch });
                if (errors.branch) setErrors((prev) => ({ ...prev, branch: undefined }));
              }}
              options={branchOptions}
              placeholder={
                education.course
                  ? `Search specialization for ${education.course}...`
                  : 'Search branch or specialization (e.g. Computer Science and Engineering)'
              }
              customOptionLabel="Other"
              customInputLabel="Enter your branch or specialization"
              customInputPlaceholder="e.g. Aerospace Engineering, Bioinformatics"
              helperText={
                education.course
                  ? `Showing specializations relevant to ${education.course} first.`
                  : 'Select a degree first to prioritize matching specializations.'
              }
              errorText={errors.branch}
              required
            />
          </div>

          {/* Academic Year / Graduation Year & Marks/CGPA */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            <Select
              id="edu-year"
              label={isStudent ? 'Current Academic Year' : 'Graduation Year'}
              value={education.academicOrGraduationYear}
              onChange={(e) => updateEducation({ academicOrGraduationYear: e.target.value })}
            >
              {yearOptions.map((yr) => (
                <option key={yr} value={yr}>
                  {yr}
                </option>
              ))}
            </Select>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="edu-score" className="font-label text-label-md text-brand-navy">
                Marks / Percentage / CGPA
              </label>
              <div className="flex gap-2">
                <select
                  aria-label="Score scale"
                  value={education.scoreScale}
                  onChange={(e) => updateEducation({ scoreScale: e.target.value as ScoreScale })}
                  className="w-28 rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2.5 font-body text-body-md text-brand-navy focus:border-brand-violet focus:ring-2 focus:ring-primary-90 focus:outline-none"
                >
                  <option value="cgpa">CGPA</option>
                  <option value="percentage">% Marks</option>
                </select>
                <input
                  id="edu-score"
                  type="text"
                  placeholder={education.scoreScale === 'cgpa' ? 'e.g. 8.7' : 'e.g. 84%'}
                  value={education.scoreValue}
                  onChange={(e) => updateEducation({ scoreValue: e.target.value })}
                  className="flex-1 rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-2.5 font-body text-body-md text-brand-navy tabular-nums focus:border-brand-violet focus:ring-2 focus:ring-primary-90 focus:outline-none"
                />
              </div>
              {errors.scoreValue ? (
                <p className="font-body text-body-sm text-light-error" role="alert">
                  {errors.scoreValue}
                </p>
              ) : (
                <p className="font-body text-label-sm text-light-on-surface-variant">
                  Used to check merit cutoffs on scholarships.
                </p>
              )}
            </div>
          </div>

          {saveError && (
            <p className="font-body text-body-sm text-light-error" role="alert">
              {saveError}
            </p>
          )}

          {/* Navigation Footer */}
          <div className="flex items-center justify-between gap-gutter-md pt-gutter-lg border-t border-light-outline-variant">
            <LinkButton to="/onboarding/personal" variant="secondary" size="md">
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
