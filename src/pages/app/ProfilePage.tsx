import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AppShell } from '@/components/layout';
import {
  Badge,
  Button,
  Card,
  Checkbox,
  Combobox,
  Input,
  MaterialIcon,
  ProgressBar,
  Select,
} from '@/components/ui';
import {
  DEGREE_COURSES,
  EDUCATION_LEVEL_OPTIONS,
  INDIAN_INSTITUTIONS,
  getBranchesForCourse,
} from '@/data/educationOptions';
import { useAuth } from '@/context/AuthContext';
import { useOnboarding } from '@/context/OnboardingContext';
import type { AcademicStatus, ScoreScale, UserPersonaType } from '@/types';
import { calculateProfileCompletion } from '@/utils/profileCompletion';

type EditingSection = 'personal' | 'education' | 'financial' | 'skills' | 'preferences' | null;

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

const TECHNICAL_PRESETS = [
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

const NONTECH_PRESETS = [
  'Communication',
  'Public Speaking',
  'Project Management',
  'Content Writing',
  'Financial Modeling',
  'UI/UX Research',
];

const INCOME_RANGES = [
  '',
  'Below ₹2,50,000 / year',
  '₹2,50,000 – ₹5,00,000 / year',
  '₹5,00,000 – ₹8,00,000 / year',
  'Above ₹8,00,000 / year',
];

const SOCIAL_CATEGORIES = [
  '',
  'General',
  'EWS (Economically Weaker Section)',
  'OBC-NCL',
  'SC',
  'ST',
];

const FINANCIAL_AID_OPTIONS = [
  'Merit-cum-Means Scholarships',
  'Tuition & Exam Fee Waivers',
  'Hostel & Stipend Support',
  'Education Loan Interest Subsidy',
];

const OPP_TYPES = [
  'Scholarships',
  'Paid Internships',
  'Full-time Jobs',
  'Government Jobs',
  'Skill Development',
  'Government Schemes',
];

const WORK_MODES = ['Remote', 'Hybrid', 'On-site'];

export function ProfilePage() {
  const { user } = useAuth();
  const {
    profile,
    saveProfileToBackend,
  } = useOnboarding();

  const [editing, setEditing] = useState<EditingSection>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Local draft states per section so Cancel restores cleanly
  const [personalDraft, setPersonalDraft] = useState(profile.personal);
  const [educationDraft, setEducationDraft] = useState(profile.education);
  const [financialDraft, setFinancialDraft] = useState(profile.financial);
  const [skillsDraft, setSkillsDraft] = useState(profile.skills);
  const [customSkillInput, setCustomSkillInput] = useState('');
  const [prefDraft, setPrefDraft] = useState(profile.preferences);

  const completion = useMemo(() => calculateProfileCompletion(profile), [profile]);

  function openSection(sec: Exclude<EditingSection, null>) {
    setErrorMessage(null);
    setStatusMessage(null);
    setPersonalDraft(profile.personal);
    setEducationDraft(profile.education);
    setFinancialDraft(profile.financial);
    setSkillsDraft(profile.skills);
    setPrefDraft(profile.preferences);
    setEditing(sec);
  }

  async function savePersonal(e: React.FormEvent) {
    e.preventDefault();
    if (!personalDraft.fullName.trim() || !personalDraft.city.trim() || !personalDraft.dateOfBirth) {
      setErrorMessage('Full name, date of birth, and city are required.');
      return;
    }
    setIsSaving(true);
    setErrorMessage(null);
    try {
      await saveProfileToBackend({ overrideProfile: { ...profile, personal: personalDraft } });
      setEditing(null);
      setStatusMessage('Personal information saved to your account.');
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Unable to save personal details.');
    } finally {
      setIsSaving(false);
    }
  }

  async function saveEducation(e: React.FormEvent) {
    e.preventDefault();
    const numeric = Number(educationDraft.scoreValue.trim().replace('%', ''));
    if (
      !educationDraft.institution.trim() ||
      !educationDraft.course.trim() ||
      !educationDraft.branch.trim() ||
      !educationDraft.scoreValue.trim() ||
      Number.isNaN(numeric)
    ) {
      setErrorMessage('Institution, course, branch, and a valid numeric score are required.');
      return;
    }
    if (educationDraft.scoreScale === 'cgpa' && (numeric < 0 || numeric > 10)) {
      setErrorMessage('CGPA must be between 0 and 10.');
      return;
    }
    if (educationDraft.scoreScale === 'percentage' && (numeric < 0 || numeric > 100)) {
      setErrorMessage('Percentage must be between 0 and 100.');
      return;
    }
    setIsSaving(true);
    setErrorMessage(null);
    try {
      await saveProfileToBackend({ overrideProfile: { ...profile, education: educationDraft } });
      setEditing(null);
      setStatusMessage('Education details saved to your account.');
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Unable to save education details.');
    } finally {
      setIsSaving(false);
    }
  }

  async function saveFinancial(e: React.FormEvent) {
    e.preventDefault();
    setIsSaving(true);
    setErrorMessage(null);
    try {
      await saveProfileToBackend({ overrideProfile: { ...profile, financial: financialDraft } });
      setEditing(null);
      setStatusMessage('Financial preferences updated privately (restricted to your account).');
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Unable to save financial settings.');
    } finally {
      setIsSaving(false);
    }
  }

  async function saveSkills(e: React.FormEvent) {
    e.preventDefault();
    const total =
      skillsDraft.technical.length +
      skillsDraft.nonTechnical.length +
      skillsDraft.custom.length;
    if (total === 0) {
      setErrorMessage('Select or add at least 1 skill.');
      return;
    }
    setIsSaving(true);
    setErrorMessage(null);
    try {
      await saveProfileToBackend({ overrideProfile: { ...profile, skills: skillsDraft } });
      setEditing(null);
      setStatusMessage('Skills and interests saved to your account.');
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Unable to save skills.');
    } finally {
      setIsSaving(false);
    }
  }

  async function savePreferences(e: React.FormEvent) {
    e.preventDefault();
    if (
      prefDraft.opportunityTypes.length === 0 ||
      prefDraft.workModes.length === 0 ||
      !prefDraft.preferredLocations.trim()
    ) {
      setErrorMessage('Select at least 1 opportunity type, 1 work mode, and preferred cities.');
      return;
    }
    setIsSaving(true);
    setErrorMessage(null);
    try {
      await saveProfileToBackend({
        overrideProfile: { ...profile, preferences: prefDraft },
      });
      setEditing(null);
      setStatusMessage('Career preferences saved to your account.');
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Unable to save career preferences.');
    } finally {
      setIsSaving(false);
    }
  }

  function addCustomSkillToDraft() {
    const trimmed = customSkillInput.trim();
    if (!trimmed) return;
    const all = [...skillsDraft.technical, ...skillsDraft.nonTechnical, ...skillsDraft.custom];
    if (!all.some((s) => s.toLowerCase() === trimmed.toLowerCase())) {
      setSkillsDraft((prev) => ({ ...prev, custom: [...prev.custom, trimmed] }));
    }
    setCustomSkillInput('');
  }

  const allSkills = [
    ...profile.skills.technical,
    ...profile.skills.nonTechnical,
    ...profile.skills.custom,
  ];

  return (
    <AppShell>
      {/* Profile Summary Header */}
      <Card padding="lg" className="p-gutter-md sm:p-gutter-lg flex flex-col gap-gutter-md">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-gutter-md">
          <div className="flex items-start sm:items-center gap-gutter-md min-w-0">
            <span className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-brand-navy text-brand-white flex items-center justify-center font-headline text-headline-sm sm:text-headline-md shrink-0">
              {user?.initials ?? 'AM'}
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-headline text-headline-md sm:text-headline-lg text-brand-navy break-words">
                  {profile.personal.fullName || user?.fullName}
                </h1>
                <Badge variant={completion.percentage === 100 ? 'success' : 'primary'} mono>
                  {completion.percentage}% Complete
                </Badge>
              </div>
              <p className="font-body text-body-sm text-light-on-surface-variant break-words">
                {user?.email} • {profile.education.course} {profile.education.branch} •{' '}
                {profile.personal.city}, {profile.personal.state}
              </p>
            </div>
          </div>

          <Link
            to="/onboarding/personal"
            className="inline-flex items-center gap-1.5 px-gutter-md py-2 rounded-DEFAULT bg-light-surface-container-low border border-light-outline-variant text-brand-navy hover:border-brand-violet font-label text-label-md self-start md:self-auto"
          >
            <MaterialIcon name="route" className="text-label-md text-light-primary" />
            <span>Open Guided Onboarding</span>
          </Link>
        </div>

        <div className="flex flex-col gap-1.5">
          <div className="flex justify-between text-label-sm">
            <span className="font-label text-brand-navy">
              Profile Strength ({completion.completedSectionsCount} of {completion.totalSections}{' '}
              sections ready)
            </span>
            <span className="font-mono text-light-primary tabular-nums">
              {completion.percentage}%
            </span>
          </div>
          <ProgressBar
            value={completion.percentage}
            tone={completion.percentage === 100 ? 'success' : 'primary'}
            label="Profile completion"
          />
        </div>

        {statusMessage && (
          <div
            role="status"
            className="p-3 rounded-DEFAULT bg-light-success-container text-light-on-success-container font-body text-body-sm flex items-center gap-2"
          >
            <MaterialIcon name="check_circle" className="text-title-md shrink-0" />
            <span>{statusMessage}</span>
          </div>
        )}
        {errorMessage && (
          <div
            role="alert"
            className="p-3 rounded-DEFAULT bg-light-error-container text-light-on-error-container font-body text-body-sm flex items-center gap-2"
          >
            <MaterialIcon name="error" className="text-title-md shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}
      </Card>

      {/* Section 1: Personal Information */}
      <Card padding="lg" className="flex flex-col gap-gutter-md">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-gutter-sm border-b border-light-outline-variant">
          <div className="flex items-center gap-2">
            <MaterialIcon name="person" className="text-title-md text-light-primary" />
            <h2 className="font-headline text-headline-sm text-brand-navy">
              Personal Information
            </h2>
          </div>
          <div className="flex items-center gap-3">
            <Link
              to="/onboarding/personal"
              className="font-label text-label-sm text-light-on-surface-variant hover:text-light-primary"
            >
              Step 1
            </Link>
            {editing !== 'personal' && (
              <Button variant="secondary" size="sm" onClick={() => openSection('personal')}>
                Edit
              </Button>
            )}
          </div>
        </div>

        {editing === 'personal' ? (
          <form onSubmit={savePersonal} className="flex flex-col gap-gutter-md">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-sm">
              {(['student', 'graduate', 'job_seeker'] as UserPersonaType[]).map((ut) => (
                <button
                  key={ut}
                  type="button"
                  onClick={() => setPersonalDraft((p) => ({ ...p, userType: ut }))}
                  className={`p-3 rounded-DEFAULT border font-label text-label-md capitalize ${
                    personalDraft.userType === ut
                      ? 'border-brand-violet bg-primary-95 text-light-primary'
                      : 'border-light-outline-variant text-brand-navy'
                  }`}
                >
                  {ut.replace('_', ' ')}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
              <Input
                id="prof-name"
                label="Full Name"
                value={personalDraft.fullName}
                onChange={(e) => setPersonalDraft((p) => ({ ...p, fullName: e.target.value }))}
                required
              />
              <Input
                id="prof-dob"
                label="Date of Birth"
                type="date"
                value={personalDraft.dateOfBirth}
                onChange={(e) => setPersonalDraft((p) => ({ ...p, dateOfBirth: e.target.value }))}
                required
              />
              <Select
                id="prof-state"
                label="State / Union Territory"
                value={personalDraft.state}
                onChange={(e) => setPersonalDraft((p) => ({ ...p, state: e.target.value }))}
              >
                {INDIAN_STATES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </Select>
              <Input
                id="prof-city"
                label="City / District"
                value={personalDraft.city}
                onChange={(e) => setPersonalDraft((p) => ({ ...p, city: e.target.value }))}
                required
              />
              <Input
                id="prof-phone"
                label="Phone Number"
                optionalLabel="Optional"
                value={personalDraft.phone ?? ''}
                onChange={(e) => setPersonalDraft((p) => ({ ...p, phone: e.target.value }))}
              />
              <Select
                id="prof-gender"
                label="Gender"
                optionalLabel="Optional"
                value={personalDraft.gender ?? ''}
                onChange={(e) => setPersonalDraft((p) => ({ ...p, gender: e.target.value }))}
              >
                <option value="">Prefer not to say</option>
                <option value="Female">Female</option>
                <option value="Male">Male</option>
                <option value="Non-binary">Non-binary</option>
              </Select>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="secondary" size="sm" onClick={() => setEditing(null)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" size="sm" disabled={isSaving}>
                Save Personal Info
              </Button>
            </div>
          </form>
        ) : (
          <dl className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md font-body text-body-sm">
            <div>
              <dt className="font-label text-label-sm text-light-on-surface-variant">Profile Type</dt>
              <dd className="text-brand-navy capitalize">
                {profile.personal.userType.replace('_', ' ')}
              </dd>
            </div>
            <div>
              <dt className="font-label text-label-sm text-light-on-surface-variant">Full Name</dt>
              <dd className="text-brand-navy">{profile.personal.fullName || 'Not set'}</dd>
            </div>
            <div>
              <dt className="font-label text-label-sm text-light-on-surface-variant">
                Date of Birth
              </dt>
              <dd className="text-brand-navy tabular-nums">
                {profile.personal.dateOfBirth || 'Not set'}
              </dd>
            </div>
            <div>
              <dt className="font-label text-label-sm text-light-on-surface-variant">Location</dt>
              <dd className="text-brand-navy">
                {profile.personal.city}, {profile.personal.state}
              </dd>
            </div>
            <div>
              <dt className="font-label text-label-sm text-light-on-surface-variant">
                Phone (Optional)
              </dt>
              <dd className="text-brand-navy">{profile.personal.phone || 'Not provided'}</dd>
            </div>
            <div>
              <dt className="font-label text-label-sm text-light-on-surface-variant">
                Gender (Optional)
              </dt>
              <dd className="text-brand-navy">{profile.personal.gender || 'Prefer not to say'}</dd>
            </div>
          </dl>
        )}
      </Card>

      {/* Section 2: Education Details */}
      <Card padding="lg" className="flex flex-col gap-gutter-md">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-gutter-sm border-b border-light-outline-variant">
          <div className="flex items-center gap-2">
            <MaterialIcon name="school" className="text-title-md text-light-primary" />
            <h2 className="font-headline text-headline-sm text-brand-navy">Education Details</h2>
          </div>
          <div className="flex items-center gap-3">
            <Link
              to="/onboarding/education"
              className="font-label text-label-sm text-light-on-surface-variant hover:text-light-primary"
            >
              Step 2
            </Link>
            {editing !== 'education' && (
              <Button variant="secondary" size="sm" onClick={() => openSection('education')}>
                Edit
              </Button>
            )}
          </div>
        </div>

        {editing === 'education' ? (
          <form onSubmit={saveEducation} className="flex flex-col gap-gutter-md">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
              <Select
                id="prof-acad-status"
                label="Academic Status"
                value={educationDraft.academicStatus}
                onChange={(e) =>
                  setEducationDraft((p) => ({
                    ...p,
                    academicStatus: e.target.value as AcademicStatus,
                  }))
                }
              >
                <option value="current_student">Current Student</option>
                <option value="graduate_alumni">Graduate / Alumni</option>
              </Select>
              <Select
                id="prof-edu-level"
                label="Education Level"
                value={educationDraft.educationLevel}
                onChange={(e) =>
                  setEducationDraft((p) => ({ ...p, educationLevel: e.target.value }))
                }
              >
                {!EDUCATION_LEVEL_OPTIONS.includes(educationDraft.educationLevel) &&
                  educationDraft.educationLevel.trim() && (
                    <option value={educationDraft.educationLevel}>
                      {educationDraft.educationLevel}
                    </option>
                  )}
                {EDUCATION_LEVEL_OPTIONS.map((lvl) => (
                  <option key={lvl} value={lvl}>
                    {lvl}
                  </option>
                ))}
              </Select>
              <Combobox
                id="prof-inst"
                label="Institution / University"
                value={educationDraft.institution}
                onChange={(institution) => setEducationDraft((p) => ({ ...p, institution }))}
                options={INDIAN_INSTITUTIONS}
                placeholder="Search college or university..."
                customOptionLabel="Other / Not Listed"
                customInputLabel="Enter your institution or university name"
                customInputPlaceholder="e.g. Your College or University Name"
              />
              <Combobox
                id="prof-course"
                label="Degree / Course"
                value={educationDraft.course}
                onChange={(course) => setEducationDraft((p) => ({ ...p, course }))}
                options={DEGREE_COURSES}
                placeholder="Search degree or course..."
                customOptionLabel="Other"
                customInputLabel="Enter your degree or course name"
                customInputPlaceholder="e.g. B.Des, LL.B., B.Arch"
              />
              <Combobox
                id="prof-branch"
                label="Branch / Specialization"
                value={educationDraft.branch}
                onChange={(branch) => setEducationDraft((p) => ({ ...p, branch }))}
                options={getBranchesForCourse(educationDraft.course)}
                placeholder="Search branch or specialization..."
                customOptionLabel="Other"
                customInputLabel="Enter your branch or specialization"
                customInputPlaceholder="e.g. Aerospace Engineering, Bioinformatics"
              />
              <div className="flex gap-2 items-end">
                <Select
                  id="prof-scale"
                  label="Score Scale"
                  value={educationDraft.scoreScale}
                  onChange={(e) =>
                    setEducationDraft((p) => ({ ...p, scoreScale: e.target.value as ScoreScale }))
                  }
                >
                  <option value="cgpa">CGPA</option>
                  <option value="percentage">% Marks</option>
                </Select>
                <Input
                  id="prof-score"
                  label="Score"
                  value={educationDraft.scoreValue}
                  onChange={(e) => setEducationDraft((p) => ({ ...p, scoreValue: e.target.value }))}
                />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="secondary" size="sm" onClick={() => setEditing(null)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" size="sm" disabled={isSaving}>
                Save Education
              </Button>
            </div>
          </form>
        ) : (
          <dl className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md font-body text-body-sm">
            <div>
              <dt className="font-label text-label-sm text-light-on-surface-variant">
                Academic Level
              </dt>
              <dd className="text-brand-navy">{profile.education.educationLevel}</dd>
            </div>
            <div>
              <dt className="font-label text-label-sm text-light-on-surface-variant">Institution</dt>
              <dd className="text-brand-navy">{profile.education.institution || 'Not set'}</dd>
            </div>
            <div>
              <dt className="font-label text-label-sm text-light-on-surface-variant">
                Course &amp; Branch
              </dt>
              <dd className="text-brand-navy">
                {profile.education.course} • {profile.education.branch}
              </dd>
            </div>
            <div>
              <dt className="font-label text-label-sm text-light-on-surface-variant">Year</dt>
              <dd className="text-brand-navy">{profile.education.academicOrGraduationYear}</dd>
            </div>
            <div>
              <dt className="font-label text-label-sm text-light-on-surface-variant">
                Marks / CGPA
              </dt>
              <dd className="text-brand-navy tabular-nums">
                {profile.education.scoreValue
                  ? `${profile.education.scoreValue} ${profile.education.scoreScale === 'cgpa' ? 'CGPA' : '%'}`
                  : 'Not set'}
              </dd>
            </div>
          </dl>
        )}
      </Card>

      {/* Section 3: Financial Background (Privacy-Protected) */}
      <Card padding="lg" className="flex flex-col gap-gutter-md">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-gutter-sm border-b border-light-outline-variant">
          <div className="flex items-center gap-2">
            <MaterialIcon name="shield_lock" className="text-title-md text-light-primary" />
            <h2 className="font-headline text-headline-sm text-brand-navy">
              Financial Background
            </h2>
            <Badge variant="neutral">Optional • Private</Badge>
          </div>
          <div className="flex items-center gap-3">
            <Link
              to="/onboarding/financial"
              className="font-label text-label-sm text-light-on-surface-variant hover:text-light-primary"
            >
              Step 3
            </Link>
            {editing !== 'financial' && (
              <Button variant="secondary" size="sm" onClick={() => openSection('financial')}>
                Update Privately
              </Button>
            )}
          </div>
        </div>

        <div className="p-3 rounded-lg bg-light-surface-container-low border border-light-outline-variant flex items-start gap-2.5">
          <MaterialIcon name="lock" className="text-label-md text-light-primary shrink-0 mt-0.5" />
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Income and category brackets are masked from dashboard summaries and never shared with
            third parties. FindMyBenefit never collects Aadhaar, PAN, or bank details.
          </p>
        </div>

        {editing === 'financial' ? (
          <form onSubmit={saveFinancial} className="flex flex-col gap-gutter-md">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
              <Select
                id="prof-income"
                label="Annual Family Income Range"
                optionalLabel="Optional"
                value={financialDraft.annualFamilyIncomeRange ?? ''}
                onChange={(e) =>
                  setFinancialDraft((p) => ({ ...p, annualFamilyIncomeRange: e.target.value }))
                }
              >
                {INCOME_RANGES.map((r) => (
                  <option key={r || 'none'} value={r}>
                    {r || 'Prefer not to specify'}
                  </option>
                ))}
              </Select>
              <Select
                id="prof-soc-cat"
                label="Social / Income Category"
                optionalLabel="Optional"
                value={financialDraft.socialCategory ?? ''}
                onChange={(e) =>
                  setFinancialDraft((p) => ({ ...p, socialCategory: e.target.value }))
                }
              >
                {SOCIAL_CATEGORIES.map((c) => (
                  <option key={c || 'none'} value={c}>
                    {c || 'Prefer not to specify'}
                  </option>
                ))}
              </Select>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
              {FINANCIAL_AID_OPTIONS.map((opt) => (
                <Checkbox
                  key={opt}
                  cardStyle
                  checked={financialDraft.financialAidInterests.includes(opt)}
                  onChange={() => {
                    const exists = financialDraft.financialAidInterests.includes(opt);
                    setFinancialDraft((p) => ({
                      ...p,
                      financialAidInterests: exists
                        ? p.financialAidInterests.filter((x) => x !== opt)
                        : [...p.financialAidInterests, opt],
                    }));
                  }}
                  label={opt}
                />
              ))}
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="secondary" size="sm" onClick={() => setEditing(null)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" size="sm" disabled={isSaving}>
                Save Financial Preferences
              </Button>
            </div>
          </form>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-2 font-body text-body-sm">
            <span className="text-brand-navy">
              Income Bracket:{' '}
              <strong>
                {profile.financial.annualFamilyIncomeRange
                  ? 'Provided (hidden for privacy)'
                  : 'Not specified'}
              </strong>
            </span>
            <span className="text-light-on-surface-variant">
              Aid Interests:{' '}
              {profile.financial.financialAidInterests.length > 0
                ? profile.financial.financialAidInterests.join(', ')
                : 'None selected'}
            </span>
          </div>
        )}
      </Card>

      {/* Section 4: Skills & Interests */}
      <Card padding="lg" className="flex flex-col gap-gutter-md">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-gutter-sm border-b border-light-outline-variant">
          <div className="flex items-center gap-2">
            <MaterialIcon name="code" className="text-title-md text-light-primary" />
            <h2 className="font-headline text-headline-sm text-brand-navy">
              Skills &amp; Interests ({allSkills.length})
            </h2>
          </div>
          <div className="flex items-center gap-3">
            <Link
              to="/onboarding/skills"
              className="font-label text-label-sm text-light-on-surface-variant hover:text-light-primary"
            >
              Step 4
            </Link>
            {editing !== 'skills' && (
              <Button variant="secondary" size="sm" onClick={() => openSection('skills')}>
                Edit
              </Button>
            )}
          </div>
        </div>

        {editing === 'skills' ? (
          <form onSubmit={saveSkills} className="flex flex-col gap-gutter-md">
            <div>
              <p className="font-label text-label-sm text-brand-navy mb-2">Technical Skills</p>
              <div className="flex flex-wrap gap-2">
                {TECHNICAL_PRESETS.map((s) => {
                  const active = skillsDraft.technical.includes(s);
                  return (
                    <button
                      key={s}
                      type="button"
                      onClick={() =>
                        setSkillsDraft((p) => ({
                          ...p,
                          technical: active
                            ? p.technical.filter((x) => x !== s)
                            : [...p.technical, s],
                        }))
                      }
                      className={`px-3 py-1.5 rounded-full border font-label text-label-sm ${
                        active
                          ? 'border-brand-violet bg-primary-95 text-light-primary'
                          : 'border-light-outline-variant text-brand-navy'
                      }`}
                    >
                      {s}
                      {active ? ' ✓' : ''}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <p className="font-label text-label-sm text-brand-navy mb-2">Professional Skills</p>
              <div className="flex flex-wrap gap-2">
                {NONTECH_PRESETS.map((s) => {
                  const active = skillsDraft.nonTechnical.includes(s);
                  return (
                    <button
                      key={s}
                      type="button"
                      onClick={() =>
                        setSkillsDraft((p) => ({
                          ...p,
                          nonTechnical: active
                            ? p.nonTechnical.filter((x) => x !== s)
                            : [...p.nonTechnical, s],
                        }))
                      }
                      className={`px-3 py-1.5 rounded-full border font-label text-label-sm ${
                        active
                          ? 'border-brand-violet bg-primary-95 text-light-primary'
                          : 'border-light-outline-variant text-brand-navy'
                      }`}
                    >
                      {s}
                      {active ? ' ✓' : ''}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                value={customSkillInput}
                onChange={(e) => setCustomSkillInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addCustomSkillToDraft();
                  }
                }}
                placeholder="Add custom skill..."
                className="flex-1 rounded-DEFAULT border border-light-outline-variant bg-light-surface px-3 py-2 font-body text-body-sm text-brand-navy focus:border-brand-violet focus:outline-none"
              />
              <Button variant="secondary" size="sm" onClick={addCustomSkillToDraft}>
                Add
              </Button>
            </div>

            {skillsDraft.custom.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {skillsDraft.custom.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() =>
                      setSkillsDraft((p) => ({
                        ...p,
                        custom: p.custom.filter((x) => x !== s),
                      }))
                    }
                    className="px-3 py-1.5 rounded-full border border-brand-violet bg-primary-95 text-light-primary font-label text-label-sm"
                  >
                    {s} ✕
                  </button>
                ))}
              </div>
            )}

            <div className="flex justify-end gap-2">
              <Button variant="secondary" size="sm" onClick={() => setEditing(null)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" size="sm" disabled={isSaving}>
                Save Skills
              </Button>
            </div>
          </form>
        ) : (
          <div className="flex flex-wrap gap-2">
            {allSkills.map((s) => (
              <span
                key={s}
                className="px-3 py-1 rounded-full bg-primary-95 text-light-primary font-label text-label-sm"
              >
                {s}
              </span>
            ))}
          </div>
        )}
      </Card>

      {/* Section 5: Career Preferences */}
      <Card padding="lg" className="flex flex-col gap-gutter-md">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-gutter-sm border-b border-light-outline-variant">
          <div className="flex items-center gap-2">
            <MaterialIcon name="tune" className="text-title-md text-light-primary" />
            <h2 className="font-headline text-headline-sm text-brand-navy">Career Preferences</h2>
          </div>
          <div className="flex items-center gap-3">
            <Link
              to="/onboarding/preferences"
              className="font-label text-label-sm text-light-on-surface-variant hover:text-light-primary"
            >
              Step 5
            </Link>
            {editing !== 'preferences' && (
              <Button variant="secondary" size="sm" onClick={() => openSection('preferences')}>
                Edit
              </Button>
            )}
          </div>
        </div>

        {editing === 'preferences' ? (
          <form onSubmit={savePreferences} className="flex flex-col gap-gutter-md">
            <div>
              <p className="font-label text-label-sm text-brand-navy mb-2">Opportunity Types</p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {OPP_TYPES.map((t) => (
                  <Checkbox
                    key={t}
                    cardStyle
                    checked={prefDraft.opportunityTypes.includes(t)}
                    onChange={() => {
                      const exists = prefDraft.opportunityTypes.includes(t);
                      setPrefDraft((p) => ({
                        ...p,
                        opportunityTypes: exists
                          ? p.opportunityTypes.filter((x) => x !== t)
                          : [...p.opportunityTypes, t],
                      }));
                    }}
                    label={t}
                  />
                ))}
              </div>
            </div>

            <div>
              <p className="font-label text-label-sm text-brand-navy mb-2">Work Modes</p>
              <div className="flex flex-wrap gap-3">
                {WORK_MODES.map((m) => (
                  <Checkbox
                    key={m}
                    checked={prefDraft.workModes.includes(m)}
                    onChange={() => {
                      const exists = prefDraft.workModes.includes(m);
                      setPrefDraft((p) => ({
                        ...p,
                        workModes: exists
                          ? p.workModes.filter((x) => x !== m)
                          : [...p.workModes, m],
                      }));
                    }}
                    label={m}
                  />
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
              <Input
                id="prof-cities"
                label="Preferred Cities / Regions"
                value={prefDraft.preferredLocations}
                onChange={(e) =>
                  setPrefDraft((p) => ({ ...p, preferredLocations: e.target.value }))
                }
              />
              <Input
                id="prof-stipend"
                label="Minimum Stipend / Salary"
                optionalLabel="Optional"
                value={prefDraft.minimumStipendOrSalary ?? ''}
                onChange={(e) =>
                  setPrefDraft((p) => ({ ...p, minimumStipendOrSalary: e.target.value }))
                }
              />
            </div>

            <div>
              <label htmlFor="prof-goals" className="font-label text-label-md text-brand-navy block mb-1">
                Career Goals (Optional)
              </label>
              <textarea
                id="prof-goals"
                rows={2}
                value={prefDraft.careerGoals ?? ''}
                onChange={(e) => setPrefDraft((p) => ({ ...p, careerGoals: e.target.value }))}
                className="w-full rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 font-body text-body-sm text-brand-navy focus:border-brand-violet focus:outline-none"
              />
            </div>

            <div className="flex justify-end gap-2">
              <Button variant="secondary" size="sm" onClick={() => setEditing(null)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" size="sm" disabled={isSaving}>
                Save Preferences
              </Button>
            </div>
          </form>
        ) : (
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md font-body text-body-sm">
            <div>
              <dt className="font-label text-label-sm text-light-on-surface-variant">
                Opportunity Types
              </dt>
              <dd className="text-brand-navy">{profile.preferences.opportunityTypes.join(', ')}</dd>
            </div>
            <div>
              <dt className="font-label text-label-sm text-light-on-surface-variant">Work Mode</dt>
              <dd className="text-brand-navy">{profile.preferences.workModes.join(', ')}</dd>
            </div>
            <div>
              <dt className="font-label text-label-sm text-light-on-surface-variant">
                Preferred Locations
              </dt>
              <dd className="text-brand-navy">{profile.preferences.preferredLocations}</dd>
            </div>
            <div>
              <dt className="font-label text-label-sm text-light-on-surface-variant">
                Minimum Stipend / Salary
              </dt>
              <dd className="text-brand-navy">
                {profile.preferences.minimumStipendOrSalary || 'Any / No preference'}
              </dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="font-label text-label-sm text-light-on-surface-variant">
                Career Goals
              </dt>
              <dd className="text-brand-navy">
                {profile.preferences.careerGoals || 'Not specified'}
              </dd>
            </div>
          </dl>
        )}
      </Card>
    </AppShell>
  );
}
