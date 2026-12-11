import { useEffect, useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { BrandLogo } from '@/components/domain';
import { MaterialIcon } from '@/components/ui';
import { ADMIN_NAV_ITEMS } from '@/config/navigation';
import { useAuth } from '@/context/AuthContext';

export interface AdminShellProps {
  searchQuery?: string;
  onSearchChange?: (value: string) => void;
  pendingVerificationCount?: number;
  children: ReactNode;
}

export function AdminShell({
  searchQuery = '',
  onSearchChange,
  pendingVerificationCount = 9,
  children,
}: AdminShellProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeHref, setActiveHref] = useState('#admin-overview');
  const navigate = useNavigate();
  const { user } = useAuth();

  useEffect(() => {
    if (!sidebarOpen) return;
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setSidebarOpen(false);
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [sidebarOpen]);

  function handleBackToUserDashboard() {
    navigate('/dashboard');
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

      {/* Dark Navy Admin Sidebar */}
      <aside
        aria-label="Admin sidebar"
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-brand-navy text-brand-white transform transition-transform duration-surface-enter flex flex-col justify-between min-h-screen shrink-0 lg:static lg:inset-auto lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex flex-col gap-gutter-md p-gutter-md">
          {/* Brand Header */}
          <div className="flex items-center justify-between px-2 py-2">
            <BrandLogo to="/admin" variant="dark-surface" subtitle="ADMIN CONSOLE" />
            <button
              type="button"
              aria-label="Close sidebar"
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden p-1.5 rounded-DEFAULT text-secondary-90 hover:bg-secondary-20 min-w-0"
            >
              <MaterialIcon name="close" className="text-title-md" />
            </button>
          </div>

          {/* Admin Navigation */}
          <nav className="flex flex-col gap-1">
            {ADMIN_NAV_ITEMS.map((item) => {
              const isActive = activeHref === item.href && item.label !== 'Reports & Insights';
              const badge =
                item.href === '#source-verification'
                  ? pendingVerificationCount
                  : item.badgeCount;
              return (
                <a
                  key={item.label}
                  href={item.href}
                  onClick={() => {
                    setActiveHref(item.href);
                    setSidebarOpen(false);
                  }}
                  className={`flex items-center justify-between px-3 rounded-DEFAULT font-label text-label-md transition-colors duration-state-change ${
                    isActive
                      ? 'py-2.5 bg-secondary-20 text-brand-white'
                      : 'py-2 text-secondary-90 hover:bg-secondary-20 hover:text-brand-white'
                  }`}
                >
                  <span className="flex items-center gap-gutter-sm">
                    <MaterialIcon
                      name={item.icon}
                      filled={isActive}
                      className={`text-title-md ${item.accentIcon ? 'text-primary-80' : ''}`}
                    />
                    <span>{item.label}</span>
                  </span>
                  {typeof badge === 'number' && badge > 0 && (
                    <span className="px-1.5 py-0.5 rounded-full bg-light-warning text-light-on-warning font-mono text-mono-sm tabular-nums">
                      {badge}
                    </span>
                  )}
                </a>
              );
            })}
          </nav>
        </div>

        {/* Back to User Dashboard */}
        <div className="p-gutter-md border-t border-secondary-20">
          <button
            type="button"
            onClick={handleBackToUserDashboard}
            className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-DEFAULT bg-secondary-20 text-brand-white hover:bg-secondary-30 font-label text-label-md transition-colors duration-state-change"
          >
            <MaterialIcon name="arrow_back" className="text-title-md" />
            <span>Back to User Dashboard</span>
          </button>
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
              <div className="relative flex-1 min-w-0">
                <MaterialIcon
                  name="search"
                  className="text-title-md text-light-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => onSearchChange?.(e.target.value)}
                  aria-label="Global admin search"
                  placeholder="Search opportunities, source URLs, demo users..."
                  className="w-full min-w-0 rounded-DEFAULT border border-light-outline-variant bg-light-surface pl-10 pr-3 sm:pr-4 py-2 font-body text-body-sm text-brand-navy placeholder:text-light-on-surface-variant focus:border-brand-violet focus-visible:ring-2 focus-visible:ring-brand-violet focus:outline-none"
                />
              </div>
            </div>

            <div className="flex items-center gap-gutter-sm">
              <a
                href="#alerts"
                aria-label="System alerts"
                className="relative inline-flex items-center justify-center w-10 h-10 rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-lowest text-brand-navy hover:bg-primary-95"
              >
                <MaterialIcon name="notifications" className="text-title-md" />
                <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-light-error" />
              </a>
              <div className="inline-flex items-center gap-2 pl-1.5 pr-3 py-1 rounded-full border border-light-outline-variant bg-light-surface-container-lowest">
                <span className="w-7 h-7 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center font-label text-label-sm">
                  {user?.initials ?? 'PN'}
                </span>
                <span className="hidden sm:inline font-label text-label-md text-brand-navy">
                  {user?.role === 'admin' ? user.fullName : 'Priya Nair (Admin)'}
                </span>
              </div>
            </div>
          </div>
        </header>

        <main
          id="admin-overview"
          className="flex-1 p-gutter-md sm:p-gutter-lg max-w-7xl w-full mx-auto flex flex-col gap-gutter-lg"
        >
          {children}
        </main>
      </div>
    </div>
  );
}
