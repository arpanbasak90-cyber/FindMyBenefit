import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button, LinkButton, MaterialIcon } from '@/components/ui';
import { BrandLogo } from '@/components/domain';
import { useAuth } from '@/context/AuthContext';
import { useOnboarding } from '@/context/OnboardingContext';

export function PublicHeader() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { isAuthenticated, user, logout } = useAuth();
  const { lastStepPath } = useOnboarding();
  const dashboardTarget =
    user?.role === 'admin'
      ? '/admin'
      : user?.onboardingCompleted
        ? '/dashboard'
        : lastStepPath || '/onboarding/personal';

  return (
    <header className="sticky top-0 z-40 bg-light-surface-container-lowest border-b border-light-outline-variant">
      <div className="max-w-7xl mx-auto px-gutter-md sm:px-page-margin">
        <div className="flex items-center justify-between h-16 md:h-20 gap-gutter-md">
          <BrandLogo to="/" size="md" />

          {/* Desktop Nav Links */}
          <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-gutter-xl">
            <a
              href="#home"
              className="font-label text-label-lg text-brand-navy hover:text-light-primary transition-colors duration-state-change ease-state-change"
            >
              Home
            </a>
            <a
              href="#explore"
              className="font-label text-label-lg text-light-on-surface-variant hover:text-light-primary transition-colors duration-state-change ease-state-change"
            >
              Explore Opportunities
            </a>
            <a
              href="#how-it-works"
              className="font-label text-label-lg text-light-on-surface-variant hover:text-light-primary transition-colors duration-state-change ease-state-change"
            >
              How It Works
            </a>
            <a
              href="#about"
              className="font-label text-label-lg text-light-on-surface-variant hover:text-light-primary transition-colors duration-state-change ease-state-change"
            >
              About
            </a>
          </nav>

          {/* Desktop Auth Actions */}
          <div className="hidden md:flex items-center gap-gutter-sm">
            {isAuthenticated ? (
              <>
                <Button
                  variant="tertiary"
                  size="lg"
                  className="px-gutter-md py-2.5"
                  onClick={logout}
                >
                  Sign Out
                </Button>
                <LinkButton to={dashboardTarget} variant="primary" size="lg" className="px-gutter-lg py-2.5">
                  {user?.onboardingCompleted ? 'Open Dashboard' : 'Resume Onboarding'}
                </LinkButton>
              </>
            ) : (
              <>
                <LinkButton to="/login" variant="tertiary" size="lg" className="px-gutter-md py-2.5">
                  Login
                </LinkButton>
                <LinkButton to="/register" variant="primary" size="lg" className="px-gutter-lg py-2.5">
                  Get Started
                </LinkButton>
              </>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            aria-controls="public-mobile-menu"
            onClick={() => setMobileOpen((v) => !v)}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-DEFAULT text-brand-navy bg-light-surface-container-lowest border border-light-outline-variant hover:bg-primary-95 hover:text-light-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-violet transition-colors duration-state-change ease-state-change"
          >
            <MaterialIcon name={mobileOpen ? 'close' : 'menu'} className="text-title-md" />
          </button>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileOpen && (
          <div
            id="public-mobile-menu"
            className="lg:hidden pb-gutter-lg pt-gutter-sm border-t border-light-outline-variant"
          >
            <nav aria-label="Mobile navigation" className="flex flex-col gap-gutter-sm">
              <a
                href="#home"
                onClick={() => setMobileOpen(false)}
                className="px-gutter-sm py-2 rounded-DEFAULT font-label text-label-lg text-brand-navy hover:bg-primary-95"
              >
                Home
              </a>
              <a
                href="#explore"
                onClick={() => setMobileOpen(false)}
                className="px-gutter-sm py-2 rounded-DEFAULT font-label text-label-lg text-light-on-surface-variant hover:bg-primary-95"
              >
                Explore Opportunities
              </a>
              <a
                href="#how-it-works"
                onClick={() => setMobileOpen(false)}
                className="px-gutter-sm py-2 rounded-DEFAULT font-label text-label-lg text-light-on-surface-variant hover:bg-primary-95"
              >
                How It Works
              </a>
              <a
                href="#about"
                onClick={() => setMobileOpen(false)}
                className="px-gutter-sm py-2 rounded-DEFAULT font-label text-label-lg text-light-on-surface-variant hover:bg-primary-95"
              >
                About
              </a>
              <div className="flex flex-col sm:flex-row gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant">
                {isAuthenticated ? (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        logout();
                        setMobileOpen(false);
                      }}
                      className="inline-flex items-center justify-center px-gutter-md py-2.5 rounded-DEFAULT border border-light-outline-variant text-brand-navy font-label text-label-lg hover:bg-primary-95"
                    >
                      Sign Out
                    </button>
                    <Link
                      to={dashboardTarget}
                      onClick={() => setMobileOpen(false)}
                      className="inline-flex items-center justify-center px-gutter-lg py-2.5 rounded-DEFAULT bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-primary-40"
                    >
                      {user?.onboardingCompleted ? 'Open Dashboard' : 'Resume Onboarding'}
                    </Link>
                  </>
                ) : (
                  <>
                    <Link
                      to="/login"
                      onClick={() => setMobileOpen(false)}
                      className="inline-flex items-center justify-center px-gutter-md py-2.5 rounded-DEFAULT border border-light-outline-variant text-brand-navy font-label text-label-lg hover:bg-primary-95"
                    >
                      Login
                    </Link>
                    <Link
                      to="/register"
                      onClick={() => setMobileOpen(false)}
                      className="inline-flex items-center justify-center px-gutter-lg py-2.5 rounded-DEFAULT bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-primary-40"
                    >
                      Get Started
                    </Link>
                  </>
                )}
              </div>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}
