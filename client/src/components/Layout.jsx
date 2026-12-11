import { useEffect } from 'react';
import { NavLink, Outlet, Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, ScanLine, History, LogOut, Loader2 } from 'lucide-react';
import Logo from './Logo.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useServerWaking } from '../api/wakeStore.js';

const LINKS = [
  { to: '/scan', label: 'New Scan', icon: ScanLine },
  { to: '/history', label: 'History', icon: History },
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
];

export function WakeBanner() {
  const waking = useServerWaking();
  if (!waking) return null;
  return (
    <div role="status" className="fixed inset-x-0 top-0 z-50 flex items-center justify-center gap-2 bg-earth-600 px-4 py-2 text-center text-sm font-medium text-white">
      <Loader2 className="h-4 w-4 shrink-0 animate-spin" aria-hidden="true" />
      Waking up the server, this can take up to a minute…
    </div>
  );
}

export default function Layout() {
  const { user, logout } = useAuth();
  const { pathname } = useLocation();

  // Each new page starts at the top (React Router keeps the old scroll position).
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="min-h-screen pb-24 md:pb-0">
      <WakeBanner />
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2">
        Skip to content
      </a>
      <header className="sticky top-0 z-30 border-b border-stone-200/70 bg-cream/85 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4">
          <Link to="/dashboard" aria-label="EARTHWORM home"><Logo /></Link>
          <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
            {LINKS.map(({ to, label, icon: Icon }) => (
              <NavLink key={to} to={to}
                className={({ isActive }) => `flex min-h-[44px] items-center gap-2 rounded-xl px-4 font-medium transition ${isActive ? 'bg-forest-700 text-white' : 'text-stone-700 hover:bg-forest-50'}`}>
                <Icon className="h-5 w-5" aria-hidden="true" />{label}
              </NavLink>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <span className="hidden text-sm text-stone-600 lg:inline">Hi, {user?.name?.split(' ')[0]}</span>
            <button type="button" onClick={logout}
              className="flex min-h-[44px] items-center gap-2 rounded-xl px-3 text-stone-700 transition hover:bg-stone-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest-600">
              <LogOut className="h-5 w-5" aria-hidden="true" /><span className="hidden sm:inline">Log out</span>
            </button>
          </div>
        </div>
      </header>

      <main id="main" className="mx-auto max-w-6xl px-4 py-6 sm:py-10">
        <Outlet />
      </main>

      {/* Mobile bottom navigation: big thumb-friendly targets */}
      <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-30 border-t border-stone-200 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden">
        <div className="grid grid-cols-3">
          {LINKS.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to}
              className={({ isActive }) => `flex min-h-[64px] flex-col items-center justify-center gap-1 text-xs font-semibold ${isActive ? 'text-forest-700' : 'text-stone-500'}`}>
              {({ isActive }) => (
                <>
                  <span className={`grid h-8 w-14 place-items-center rounded-full transition ${isActive ? 'bg-forest-100' : ''}`}>
                    <Icon className="h-6 w-6" aria-hidden="true" />
                  </span>
                  {label}
                </>
              )}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  );
}
