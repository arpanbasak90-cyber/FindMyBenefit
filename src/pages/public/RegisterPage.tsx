import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BrandLogo } from '@/components/domain';
import { Button, Card, Checkbox, Input, MaterialIcon } from '@/components/ui';
import { useAuth } from '@/context/AuthContext';
import { useOnboarding } from '@/context/OnboardingContext';

interface RegisterErrors {
  fullName?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
  terms?: string;
}

export function RegisterPage() {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [ssoNotice, setSsoNotice] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [errors, setErrors] = useState<RegisterErrors>({});

  const { register } = useAuth();
  const { initializeForNewUser } = useOnboarding();
  const navigate = useNavigate();

  function validate(): boolean {
    const next: RegisterErrors = {};
    if (!fullName.trim() || fullName.trim().length < 2) {
      next.fullName = 'Please enter your full name.';
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = 'Please enter a valid email address.';
    }
    if (!password || password.length < 8 || !/[A-Za-z]/.test(password) || !/\d/.test(password)) {
      next.password = 'Use at least 8 characters with a mix of letters and numbers.';
    }
    if (password !== confirmPassword) {
      next.confirmPassword = 'Passwords do not match. Please re-enter them.';
    }
    if (!acceptedTerms) {
      next.terms = 'Please accept the Terms of Use and Privacy Notice to continue.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError('');
    if (!validate()) return;
    setIsSubmitting(true);
    try {
      await register(fullName.trim(), email.trim(), password);
      initializeForNewUser(fullName.trim());
      navigate('/onboarding/personal');
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to create account.');
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleGoogleNotice() {
    setSsoNotice((v) => !v);
  }

  return (
    <div className="min-h-screen flex flex-col lg:grid lg:grid-cols-12 bg-light-surface">
      {/* Left Brand Panel (Desktop) — faithful to account_creation.html */}
      <aside className="lg:col-span-5 bg-brand-navy text-brand-white p-gutter-lg md:p-gutter-xl lg:p-12 flex flex-col justify-between gap-gutter-xl">
        <div className="flex flex-col gap-gutter-xl">
          <BrandLogo to="/" variant="dark-surface" size="md" />

          <div className="flex flex-col gap-gutter-md">
            <span className="inline-flex items-center gap-1.5 self-start px-3 py-1 rounded-full bg-secondary-20 text-primary-80 font-label text-label-sm">
              <MaterialIcon name="auto_awesome" filled className="text-label-sm" />
              <span>AI-Powered Opportunity Discovery</span>
            </span>
            <h2 className="font-display text-display-md-mobile md:text-display-md text-brand-white text-balance">
              Opportunities shouldn&apos;t be difficult to find.
            </h2>
            <p className="font-body text-body-md text-secondary-90 text-pretty max-w-prose">
              Join Indian students, fresh graduates, and job seekers discovering scholarships,
              internships, and schemes matched to their real eligibility.
            </p>
          </div>

          <ul className="flex flex-col gap-gutter-md">
            <li className="flex items-start gap-gutter-sm">
              <span className="w-6 h-6 rounded-full bg-secondary-20 text-primary-80 flex items-center justify-center shrink-0 mt-0.5">
                <MaterialIcon name="check" className="text-label-md" />
              </span>
              <div>
                <p className="font-label text-label-lg text-brand-white">
                  Personalized match scores
                </p>
                <p className="font-body text-body-sm text-secondary-90">
                  See why you qualify before spending time on an application.
                </p>
              </div>
            </li>
            <li className="flex items-start gap-gutter-sm">
              <span className="w-6 h-6 rounded-full bg-secondary-20 text-primary-80 flex items-center justify-center shrink-0 mt-0.5">
                <MaterialIcon name="check" className="text-label-md" />
              </span>
              <div>
                <p className="font-label text-label-lg text-brand-white">
                  Timely deadline reminders
                </p>
                <p className="font-body text-body-sm text-secondary-90">
                  Track closing dates for scholarships, stipends, and skill cohorts.
                </p>
              </div>
            </li>
            <li className="flex items-start gap-gutter-sm">
              <span className="w-6 h-6 rounded-full bg-secondary-20 text-primary-80 flex items-center justify-center shrink-0 mt-0.5">
                <MaterialIcon name="check" className="text-label-md" />
              </span>
              <div>
                <p className="font-label text-label-lg text-brand-white">Privacy-first profile</p>
                <p className="font-body text-body-sm text-secondary-90">
                  Never asks for sensitive financial documents during onboarding.
                </p>
              </div>
            </li>
          </ul>
        </div>

        <p className="font-body text-label-sm text-secondary-90 hidden lg:block">
          Free for students, graduates, and job seekers across India.
        </p>
      </aside>

      {/* Right Registration Form */}
      <main className="lg:col-span-7 flex items-center justify-center p-gutter-md sm:p-gutter-xl">
        <Card padding="xl" className="w-full max-w-md flex flex-col gap-gutter-lg">
          <div className="flex flex-col gap-gutter-xs">
            <h1 className="font-headline text-headline-lg text-brand-navy text-balance">
              Let&apos;s find opportunities made for you
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
              Create your free student account to get matched in under 3 minutes.
            </p>
          </div>

          {/* Google Sign-in Option */}
          <button
            type="button"
            onClick={handleGoogleNotice}
            className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3 rounded-DEFAULT bg-light-surface-container-lowest text-brand-navy border border-light-outline-variant hover:bg-primary-95 hover:border-brand-violet focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-violet transition-colors duration-state-change ease-state-change"
          >
            <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
              />
              <path
                fill="#FBBC05"
                d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
              />
            </svg>
            <span className="font-label text-label-lg">Continue with Google</span>
          </button>

          {ssoNotice && (
            <div
              role="status"
              className="p-3 rounded-DEFAULT bg-light-surface-container-low border border-light-outline-variant font-body text-body-sm text-brand-navy"
            >
              Google OAuth is not enabled in this release. Please create your account with email
              and password below.
            </div>
          )}

          <div className="flex items-center gap-gutter-md">
            <div className="h-px flex-1 bg-light-outline-variant" />
            <span className="font-label text-label-sm text-light-on-surface-variant">
              or register with email
            </span>
            <div className="h-px flex-1 bg-light-outline-variant" />
          </div>

          {/* Email Registration Form */}
          <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md" noValidate>
            <Input
              id="full-name"
              name="fullName"
              type="text"
              autoComplete="name"
              label="Full Name"
              placeholder="e.g. Aarav Mehta"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              errorText={errors.fullName}
              required
            />

            <Input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              label="Email Address"
              placeholder="e.g. aarav.mehta@college.ac.in"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              errorText={errors.email}
              required
            />

            <Input
              id="password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              label="Password"
              placeholder="Create a strong password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              helperText="Use at least 8 characters with a mix of letters and numbers."
              errorText={errors.password}
              trailingSlot={
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="p-1 text-light-on-surface-variant hover:text-brand-navy rounded-sm"
                >
                  <MaterialIcon
                    name={showPassword ? 'visibility_off' : 'visibility'}
                    className="text-title-md"
                  />
                </button>
              }
              required
            />

            <Input
              id="confirm-password"
              name="confirmPassword"
              type={showConfirmPassword ? 'text' : 'password'}
              autoComplete="new-password"
              label="Confirm Password"
              placeholder="Re-enter your password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              errorText={errors.confirmPassword}
              trailingSlot={
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((v) => !v)}
                  aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                  className="p-1 text-light-on-surface-variant hover:text-brand-navy rounded-sm"
                >
                  <MaterialIcon
                    name={showConfirmPassword ? 'visibility_off' : 'visibility'}
                    className="text-title-md"
                  />
                </button>
              }
              required
            />

            <div className="flex flex-col gap-1">
              <Checkbox
                id="accept-terms"
                checked={acceptedTerms}
                onChange={(e) => setAcceptedTerms(e.target.checked)}
                label="I accept the Terms of Use and Privacy Notice"
              />
              {errors.terms && (
                <p className="font-body text-body-sm text-light-error" role="alert">
                  {errors.terms}
                </p>
              )}
            </div>

            {formError && (
              <div
                role="alert"
                className="p-3 rounded-DEFAULT bg-light-error-container text-light-on-error-container font-body text-body-sm"
              >
                {formError}
              </div>
            )}

            <Button
              type="submit"
              variant="primary"
              size="lg"
              fullWidth
              disabled={isSubmitting}
              className="mt-gutter-xs"
            >
              <span>{isSubmitting ? 'Creating account...' : 'Create Account'}</span>
              <MaterialIcon name="arrow_forward" className="text-title-md" />
            </Button>
          </form>

          <p className="text-center font-body text-body-sm text-light-on-surface-variant">
            Already have an account?{' '}
            <Link to="/login" className="font-label text-label-md text-light-primary hover:underline">
              Login
            </Link>
          </p>
        </Card>
      </main>
    </div>
  );
}
