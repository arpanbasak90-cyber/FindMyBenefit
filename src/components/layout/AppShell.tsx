import { useEffect, useState, type ReactNode } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { BrandLogo } from '@/components/domain';
import { MaterialIcon } from '@/components/ui';
import {
  APP_ACCOUNT_NAV,
  APP_PRIMARY_NAV,
  APP_SECONDARY_NAV,
  type NavItem,
} from '@/config/navigation';
import { useAuth } from '@/context/AuthContext';
import { useOnboarding } from '@/context/OnboardingContext';
import { useUserWorkspace } from '@/context/UserWorkspaceContext';

export interface AppShellProps {
  searchPlaceholder?: string;
  savedCount?: number;
  applicationsCount?: number;
  children: ReactNode;
}

export function AppShell({
  searchPlaceholder = 'Search opportunities, scholarships, internships...',
  savedCount,
  applicationsCount,
  children,
}: AppShellProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [searchValue, setSearchValue] = useState('');
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { profile } = useOnboarding();
  const { savedOpportunities, trackedApplications } = useUserWorkspace();

  const resolvedSavedCount = savedCount ?? savedOpportunities.length;
  const resolvedAppsCount = applicationsCount ?? trackedApplications.length;

  useEffect(() => {
    if (!sidebarOpen && !profileMenuOpen) return;
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setSidebarOpen(false);
        setProfileMenuOpen(false);
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [sidebarOpen, profileMenuOpen]);

  function isNavActive(item: NavItem): boolean {
    const currentFull = `${location.pathname}${location.search}`;
    if (item.exact) {
      return location.pathname === item.to && !location.search;
    }
    if (item.to.includes('?')) {
      return currentFull === item.to;
    }
    return location.pathname === item.to || location.pathname.startsWith(`${item.to}/`);
  }

  function renderNavLink(item: NavItem, count?: number) {
    const active = isNavActive(item);
    const linkClass = active
      ? 'bg-primary-95 text-light-primary py-2.5'
      : 'text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-brand-navy py-2';

    return (
      <Link
        key={item.to}
        to={item.to}
        onClick={() => setSidebarOpen(false)}
        className={`flex items-center justify-between px-3 rounded-DEFAULT font-label text-label-md transition-colors duration-state-change ${linkClass}`}
      >
        <span className="flex items-center gap-gutter-sm min-w-0">
          <MaterialIcon
            name={item.icon}
            filled={active}
            className={`text-title-md shrink-0 ${item.accentIcon && !active ? 'text-light-primary' : ''}`}
          />
          <span className="truncate">{item.label}</span>
        </span>
        {typeof count === 'number' && (
          <span
            className={`font-mono text-mono-sm tabular-nums ${
              active ? 'text-light-primary' : 'text-light-on-surface-variant'
            }`}
          >
            {count}
          </span>
        )}
      </Link>
    );
  }

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    const q = searchValue.trim();
    navigate(q ? `/discover?q=${encodeURIComponent(q)}` : '/discover');
  }

  return (
    <div className="min-h-screen flex bg-light-surface">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          aria-hidden="true"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-brand-navy/40 lg:hidden"
        />
      )}

      {/* White Left Sidebar */}
      <aside
        aria-label="Main sidebar"
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-light-surface-container-lowest border-r border-light-outline-variant transform transition-transform duration-surface-enter flex flex-col justify-between min-h-screen shrink-0 lg:static lg:inset-auto lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex flex-col gap-gutter-md p-gutter-md">
          {/* Brand Header */}
          <div className="flex items-center justify-between px-2 py-2">
            <BrandLogo to="/" />
            <button
              type="button"
              aria-label="Close sidebar"
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden p-1.5 rounded-DEFAULT text-light-on-surface-variant hover:bg-primary-95 min-w-0"
            >
              <MaterialIcon name="close" className="text-title-md" />
            </button>
          </div>

          {/* Primary & Secondary Navigation */}
          <nav className="flex flex-col gap-1">
            {APP_PRIMARY_NAV.map((item) => renderNavLink(item))}

            <div className="my-2 border-t border-light-outline-variant" />

            {APP_SECONDARY_NAV.map((item) => {
              const count =
                item.label === 'Saved Opportunities'
                  ? resolvedSavedCount
                  : item.label === 'My Applications'
                    ? resolvedAppsCount
                    : undefined;
              return renderNavLink(item, count);
            })}

            <div className="my-2 border-t border-light-outline-variant" />

            {APP_ACCOUNT_NAV.map((item) => renderNavLink(item))}
          </nav>
        </div>

        {/* Sidebar Bottom Profile Pill */}
        <div className="p-gutter-md border-t border-light-outline-variant">
          <Link
            to="/profile"
            onClick={() => setSidebarOpen(false)}
            className="p-gutter-sm rounded-lg bg-light-surface-container-low border border-light-outline-variant hover:border-brand-violet transition-colors duration-state-change flex items-center gap-2.5"
          >
            <span className="w-8 h-8 rounded-full bg-brand-navy text-brand-white flex items-center justify-center font-label text-label-sm shrink-0">
              {user?.initials ?? 'AM'}
            </span>
            <div className="min-w-0">
              <p className="font-label text-label-md text-brand-navy truncate">
                {user?.fullName ?? 'Aarav Mehta (Demo)'}
              </p>
              <p className="font-body text-label-sm text-light-on-surface-variant truncate">
                {profile.education.course || 'Student'} • {profile.personal.city || profile.personal.state}
              </p>
            </div>
          </Link>
        </div>
      </aside>

      {/* Main Content Shell */}
      <div className="flex-1 flex flex-col min-w-0 overflow-x-hidden">
        {/* Top Navigation */}
        <header className="sticky top-0 z-30 bg-light-surface-container-lowest border-b border-light-outline-variant">
          <div className="px-gutter-md sm:px-gutter-lg h-16 flex items-center justify-between gap-2 sm:gap-gutter-md">
            <div className="flex items-center gap-gutter-sm flex-1 min-w-0 max-w-xl">
              <button
                type="button"
                aria-label="Open sidebar"
                aria-expanded={sidebarOpen}
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden shrink-0 inline-flex items-center justify-center w-10 h-10 rounded-DEFAULT border border-light-outline-variant text-brand-navy hover:bg-primary-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-violet"
              >
                <MaterialIcon name="menu" className="text-title-md" />
              </button>
              <form onSubmit={handleSearchSubmit} className="relative flex-1 min-w-0">
                <MaterialIcon
                  name="search"
                  className="text-title-md text-light-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                />
                <input
                  type="search"
                  value={searchValue}
                  onChange={(e) => setSearchValue(e.target.value)}
                  aria-label="Search opportunities"
                  placeholder={searchPlaceholder}
                  className="w-full min-w-0 rounded-DEFAULT border border-light-outline-variant bg-light-surface pl-10 pr-3 sm:pr-4 py-2 font-body text-body-sm text-brand-navy placeholder:text-light-on-surface-variant focus:border-brand-violet focus-visible:ring-2 focus-visible:ring-brand-violet focus:ring-2 focus:ring-primary-90 focus:outline-none"
                />
              </form>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-gutter-sm relative shrink-0">
              <Link
                to="/my-opportunities"
                aria-label="Notifications"
                className="relative inline-flex items-center justify-center w-10 h-10 rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-lowest text-brand-navy hover:bg-primary-95 transition-colors duration-state-change"
              >
                <MaterialIcon name="notifications" className="text-title-md" />
                <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-brand-violet" />
              </Link>
              <Link
                to="/assistant"
                aria-label="Help and eligibility guide"
                className="hidden sm:inline-flex items-center justify-center w-10 h-10 rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-lowest text-brand-navy hover:bg-primary-95 transition-colors duration-state-change"
              >
                <MaterialIcon name="help_outline" className="text-title-md" />
              </Link>
              <button
                type="button"
                aria-label="Open profile menu"
                aria-expanded={profileMenuOpen}
                onClick={() => setProfileMenuOpen((v) => !v)}
                className="inline-flex items-center gap-2 pl-1.5 pr-2.5 py-1 rounded-full border border-light-outline-variant bg-light-surface-container-lowest hover:border-brand-violet transition-colors duration-state-change"
              >
                <span className="w-7 h-7 rounded-full bg-brand-navy text-brand-white flex items-center justify-center font-label text-label-sm">
                  {user?.initials ?? 'AM'}
                </span>
                <span className="hidden sm:inline font-label text-label-md text-brand-navy">
                  {user?.displayName ?? 'Aarav'}
                </span>
                <MaterialIcon name="expand_more" className="text-label-md text-light-on-surface-variant" />
              </button>

              {profileMenuOpen && (
                <div className="absolute right-0 top-12 w-56 bg-light-surface-container-lowest border border-light-outline-variant rounded-lg shadow-md p-2 flex flex-col gap-1 z-50">
                  <div className="px-3 py-1.5 border-b border-light-outline-variant">
                    <p className="font-label text-label-sm text-brand-navy truncate">
                      {user?.fullName}
                    </p>
                    <p className="font-mono text-mono-sm text-light-primary">
                      {user?.role === 'admin' ? 'Admin Session' : 'Authenticated Session'}
                    </p>
                  </div>
                  <Link
                    to="/profile"
                    onClick={() => setProfileMenuOpen(false)}
                    className="px-3 py-2 rounded-DEFAULT font-label text-label-sm text-brand-navy hover:bg-primary-95"
                  >
                    My Profile
                  </Link>
                  <Link
                    to="/settings"
                    onClick={() => setProfileMenuOpen(false)}
                    className="px-3 py-2 rounded-DEFAULT font-label text-label-sm text-brand-navy hover:bg-primary-95"
                  >
                    Settings
                  </Link>
                  {user?.role === 'admin' && (
                    <Link
                      to="/admin"
                      onClick={() => setProfileMenuOpen(false)}
                      className="px-3 py-2 rounded-DEFAULT font-label text-label-sm text-light-primary hover:bg-primary-95"
                    >
                      Admin Console
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={async () => {
                      await logout();
                      setProfileMenuOpen(false);
                      navigate('/');
                    }}
                    className="text-left px-3 py-2 rounded-DEFAULT font-label text-label-sm text-light-error hover:bg-light-error-container/50"
                  >
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 p-gutter-md sm:p-gutter-lg max-w-7xl w-full mx-auto flex flex-col gap-gutter-lg">
          {children}
        </main>
      </div>
    </div>
  );
}
