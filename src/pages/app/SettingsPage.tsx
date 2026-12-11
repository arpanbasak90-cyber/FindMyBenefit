import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AppShell } from '@/components/layout';
import { Badge, Button, Card, Input, MaterialIcon, Select } from '@/components/ui';
import { useAuth } from '@/context/AuthContext';
import { authApi, settingsApi, type UserSettingsDto } from '@/services/api';

const DEFAULT_SETTINGS: UserSettingsDto = {
  emailDeadlineAlerts: true,
  smsDeadlineAlerts: false,
  weeklyDigest: true,
  closingSoonAlerts: true,
  newScholarshipAlerts: true,
  newInternshipAlerts: true,
  reminderLeadDays: '3',
  useFinancialForMatching: true,
  maskSensitiveSummaries: true,
  showDemoLabels: true,
};

interface ToggleRowProps {
  id: string;
  title: string;
  description: string;
  checked: boolean;
  onChange: (next: boolean) => void;
}

function ToggleRow({ id, title, description, checked, onChange }: ToggleRowProps) {
  return (
    <div className="flex items-start justify-between gap-gutter-md py-2">
      <div>
        <label htmlFor={id} className="font-label text-label-md text-brand-navy cursor-pointer">
          {title}
        </label>
        <p className="font-body text-body-sm text-light-on-surface-variant">{description}</p>
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-violet ${
          checked ? 'bg-light-primary' : 'bg-light-surface-container-highest'
        }`}
      >
        <span
          className={`inline-block h-4 w-4 transform rounded-full bg-brand-white transition-transform duration-state-change ${
            checked ? 'translate-x-6' : 'translate-x-1'
          }`}
        />
      </button>
    </div>
  );
}

export function SettingsPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [savedSettings, setSavedSettings] = useState<UserSettingsDto>(DEFAULT_SETTINGS);
  const [draft, setDraft] = useState<UserSettingsDto>(DEFAULT_SETTINGS);
  const [isSavingSettings, setIsSavingSettings] = useState(false);
  const [saveBanner, setSaveBanner] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  // Authenticated password change state
  const [currentPw, setCurrentPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [confirmPw, setConfirmPw] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [isChangingPw, setIsChangingPw] = useState(false);
  const [pwError, setPwError] = useState('');
  const [pwNotice, setPwNotice] = useState('');

  useEffect(() => {
    let active = true;
    settingsApi
      .get()
      .then((res) => {
        if (active) {
          setSavedSettings(res.settings);
          setDraft(res.settings);
        }
      })
      .catch(() => {
        // Keep defaults if offline
      });
    return () => {
      active = false;
    };
  }, []);

  const isDirty = JSON.stringify(draft) !== JSON.stringify(savedSettings);

  async function handleSavePreferences() {
    setIsSavingSettings(true);
    setSaveError(null);
    try {
      const res = await settingsApi.update(draft);
      setSavedSettings(res.settings);
      setDraft(res.settings);
      setSaveBanner('Preferences saved to your account.');
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Unable to save preferences.');
    } finally {
      setIsSavingSettings(false);
    }
  }

  function handleCancelChanges() {
    setDraft(savedSettings);
    setSaveError(null);
    setSaveBanner('Unsaved changes reverted.');
  }

  async function handleResetDefaults() {
    setIsSavingSettings(true);
    setSaveError(null);
    try {
      const res = await settingsApi.update(DEFAULT_SETTINGS);
      setDraft(res.settings);
      setSavedSettings(res.settings);
      setSaveBanner('Settings restored to defaults.');
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Unable to reset settings.');
    } finally {
      setIsSavingSettings(false);
    }
  }

  async function handlePasswordSubmit(e: React.FormEvent) {
    e.preventDefault();
    setPwNotice('');
    if (!currentPw || !newPw || !confirmPw) {
      setPwError('Please fill out all password fields.');
      return;
    }
    if (newPw.length < 8 || !/[A-Za-z]/.test(newPw) || !/\d/.test(newPw)) {
      setPwError('Use at least 8 characters with letters and numbers.');
      return;
    }
    if (newPw !== confirmPw) {
      setPwError('New password and confirmation do not match.');
      return;
    }
    setPwError('');
    setIsChangingPw(true);
    try {
      const res = await authApi.changePassword({
        currentPassword: currentPw,
        newPassword: newPw,
      });
      setCurrentPw('');
      setNewPw('');
      setConfirmPw('');
      setPwNotice(res.message);
    } catch (err) {
      setPwError(err instanceof Error ? err.message : 'Unable to update password.');
    } finally {
      setIsChangingPw(false);
    }
  }

  return (
    <AppShell>
      {/* Header */}
      <Card
        padding="lg"
        className="p-gutter-md sm:p-gutter-lg flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md"
      >
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-headline text-headline-md sm:text-headline-lg text-brand-navy">
              Settings
            </h1>
            <Badge variant="primary">Prototype Preferences</Badge>
          </div>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Manage account details, deadline alert rules, privacy controls, and session preferences.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {isDirty && (
            <Button variant="secondary" size="sm" onClick={handleCancelChanges}>
              Cancel
            </Button>
          )}
          <Button variant="secondary" size="sm" onClick={handleResetDefaults} disabled={isSavingSettings}>
            Reset Defaults
          </Button>
          <Button variant="primary" size="sm" onClick={handleSavePreferences} disabled={isSavingSettings}>
            {isSavingSettings ? 'Saving...' : 'Save Preferences'}
          </Button>
        </div>
      </Card>

      {saveBanner && (
        <div
          role="status"
          className="p-3 rounded-DEFAULT bg-light-success-container text-light-on-success-container font-body text-body-sm flex items-center gap-2"
        >
          <MaterialIcon name="check_circle" className="text-title-md shrink-0" />
          <span>{saveBanner}</span>
        </div>
      )}
      {saveError && (
        <div
          role="alert"
          className="p-3 rounded-DEFAULT bg-light-error-container text-light-on-error-container font-body text-body-sm flex items-center gap-2"
        >
          <MaterialIcon name="error" className="text-title-md shrink-0" />
          <span>{saveError}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
        {/* Left 7 Columns */}
        <div className="lg:col-span-7 flex flex-col gap-gutter-lg min-w-0">
          {/* Account Information */}
          <Card padding="lg" className="p-gutter-md sm:p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-gutter-sm border-b border-light-outline-variant">
              <h2 className="font-headline text-headline-sm text-brand-navy">
                Account Information
              </h2>
              <Link to="/profile" className="font-label text-label-sm text-light-primary hover:underline">
                Edit Profile →
              </Link>
            </div>
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md font-body text-body-sm">
              <div className="min-w-0">
                <dt className="font-label text-label-sm text-light-on-surface-variant">
                  Account ID
                </dt>
                <dd className="font-mono text-mono-sm text-brand-navy">{user?.id ?? 'USR-1042'}</dd>
              </div>
              <div className="min-w-0">
                <dt className="font-label text-label-sm text-light-on-surface-variant">
                  Session Type
                </dt>
                <dd className="text-brand-navy">Prototype Mock Session</dd>
              </div>
              <div className="min-w-0">
                <dt className="font-label text-label-sm text-light-on-surface-variant">
                  Display Name
                </dt>
                <dd className="text-brand-navy break-words">
                  {user?.fullName ?? 'Aarav Mehta (Demo)'}
                </dd>
              </div>
              <div className="min-w-0">
                <dt className="font-label text-label-sm text-light-on-surface-variant">
                  Email Address
                </dt>
                <dd className="text-brand-navy break-all">
                  {user?.email ?? 'aarav.demo@student.in'}
                </dd>
              </div>
            </dl>
          </Card>

          {/* Notification & Opportunity Alert Preferences */}
          <Card padding="lg" className="p-gutter-md sm:p-gutter-lg flex flex-col gap-gutter-sm">
            <h2 className="font-headline text-headline-sm text-brand-navy pb-gutter-sm border-b border-light-outline-variant">
              Notifications &amp; Opportunity Alerts
            </h2>

            <ToggleRow
              id="sw-email-alerts"
              title="Email deadline alerts"
              description="Receive simulated reminder triggers before tracked opportunity closing dates."
              checked={draft.emailDeadlineAlerts}
              onChange={(v) => setDraft((p) => ({ ...p, emailDeadlineAlerts: v }))}
            />
            <ToggleRow
              id="sw-sms-alerts"
              title="SMS deadline reminders"
              description="Opt into text reminders when an optional phone number is saved in Profile."
              checked={draft.smsDeadlineAlerts}
              onChange={(v) => setDraft((p) => ({ ...p, smsDeadlineAlerts: v }))}
            />
            <ToggleRow
              id="sw-closing-soon"
              title="Urgent closing-soon alerts (≤ 5 days)"
              description="Highlight saved listings approaching submission deadlines."
              checked={draft.closingSoonAlerts}
              onChange={(v) => setDraft((p) => ({ ...p, closingSoonAlerts: v }))}
            />
            <ToggleRow
              id="sw-weekly-digest"
              title="Weekly matched digest"
              description="Summarize newly verified scholarships, internships, and schemes."
              checked={draft.weeklyDigest}
              onChange={(v) => setDraft((p) => ({ ...p, weeklyDigest: v }))}
            />
            <ToggleRow
              id="sw-sch-alerts"
              title="Scholarship &amp; grant updates"
              description="Prioritize merit and need-based education grants."
              checked={draft.newScholarshipAlerts}
              onChange={(v) => setDraft((p) => ({ ...p, newScholarshipAlerts: v }))}
            />
            <ToggleRow
              id="sw-int-alerts"
              title="Paid internship &amp; trainee cohorts"
              description="Alert when new listings match your technical skills."
              checked={draft.newInternshipAlerts}
              onChange={(v) => setDraft((p) => ({ ...p, newInternshipAlerts: v }))}
            />

            <div className="pt-2 border-t border-light-outline-variant">
              <Select
                id="lead-days"
                label="Default Reminder Lead Time"
                value={draft.reminderLeadDays}
                onChange={(e) =>
                  setDraft((p) => ({ ...p, reminderLeadDays: e.target.value as '1' | '3' | '7' }))
                }
              >
                <option value="1">1 day before deadline</option>
                <option value="3">3 days before deadline</option>
                <option value="7">7 days before deadline</option>
              </Select>
            </div>
          </Card>

          {/* Privacy Preferences */}
          <Card padding="lg" className="flex flex-col gap-gutter-sm">
            <h2 className="font-headline text-headline-sm text-brand-navy pb-gutter-sm border-b border-light-outline-variant">
              Privacy Preferences
            </h2>
            <ToggleRow
              id="sw-fin-match"
              title="Use optional income bracket for eligibility checks"
              description="Evaluates need-based scholarships deterministically without exposing raw income values."
              checked={draft.useFinancialForMatching}
              onChange={(v) => setDraft((p) => ({ ...p, useFinancialForMatching: v }))}
            />
            <ToggleRow
              id="sw-mask-fin"
              title="Mask sensitive attributes on summary cards"
              description="Keep financial category and income fields hidden unless explicitly edited."
              checked={draft.maskSensitiveSummaries}
              onChange={(v) => setDraft((p) => ({ ...p, maskSensitiveSummaries: v }))}
            />
            <ToggleRow
              id="sw-demo-badges"
              title="Show illustrative sample badges"
              description="Clearly label demo listings and prototype evaluation states."
              checked={draft.showDemoLabels}
              onChange={(v) => setDraft((p) => ({ ...p, showDemoLabels: v }))}
            />
          </Card>
        </div>

        {/* Right 5 Columns: Password Prototype & Session Controls */}
        <div className="lg:col-span-5 flex flex-col gap-gutter-lg">
          {/* Password Change */}
          <Card padding="lg" className="p-gutter-md sm:p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-headline-sm text-brand-navy">Change Password</h2>
              <Badge variant="primary">Account Security</Badge>
            </div>

            <div className="p-3 rounded-lg bg-light-surface-container-low border border-light-outline-variant font-body text-label-sm text-light-on-surface-variant">
              Update your account password securely. Your current password is verified before
              storing a new hashed password.
            </div>

            <form onSubmit={handlePasswordSubmit} className="flex flex-col gap-gutter-sm" noValidate>
              <Input
                id="pw-current"
                label="Current Password"
                type={showPw ? 'text' : 'password'}
                value={currentPw}
                onChange={(e) => setCurrentPw(e.target.value)}
                placeholder="Enter current password"
              />
              <Input
                id="pw-new"
                label="New Password"
                type={showPw ? 'text' : 'password'}
                value={newPw}
                onChange={(e) => setNewPw(e.target.value)}
                placeholder="At least 8 chars + number"
              />
              <Input
                id="pw-confirm"
                label="Confirm New Password"
                type={showPw ? 'text' : 'password'}
                value={confirmPw}
                onChange={(e) => setConfirmPw(e.target.value)}
                placeholder="Re-enter new password"
              />

              <button
                type="button"
                onClick={() => setShowPw((v) => !v)}
                className="self-start font-label text-label-sm text-light-primary hover:underline"
              >
                {showPw ? 'Hide passwords' : 'Show passwords'}
              </button>

              {pwError && (
                <p className="font-body text-body-sm text-light-error" role="alert">
                  {pwError}
                </p>
              )}
              {pwNotice && (
                <p
                  role="status"
                  className="p-2.5 rounded-DEFAULT bg-primary-95 border border-primary-90 font-body text-body-sm text-brand-navy"
                >
                  {pwNotice}
                </p>
              )}

              <Button type="submit" variant="secondary" size="md" fullWidth disabled={isChangingPw}>
                {isChangingPw ? 'Updating Password...' : 'Update Password'}
              </Button>
            </form>
          </Card>

          {/* Session Controls */}
          <Card padding="lg" className="p-gutter-md sm:p-gutter-lg flex flex-col gap-gutter-md">
            <h2 className="font-headline text-headline-sm text-brand-navy">Session Controls</h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Sign out to clear your HTTP-only authentication cookie and return to the public landing
              page.
            </p>

            <Button
              variant="danger"
              size="md"
              fullWidth
              onClick={async () => {
                await logout();
                navigate('/');
              }}
            >
              <MaterialIcon name="logout" className="text-title-md" />
              <span>Sign Out (Return to Landing)</span>
            </Button>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
