import { useState } from 'react';
import { LogOut, Menu, Moon, Sun, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { FrancoLogo } from './Shared.jsx';

const NavItem = ({ active, onClick, children, mobile = false }) => (
  <button
    type="button"
    onClick={onClick}
    aria-current={active ? 'page' : undefined}
    className={`${mobile ? 'block min-h-11 w-full text-left px-3.5 py-2.5' : 'px-3.5 py-2'} rounded-xl text-sm font-semibold transition ${
      active
        ? 'bg-teal-50 text-teal-800 dark:bg-emerald-500/15 dark:text-emerald-300'
        : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70'
    }`}
  >
    {children}
  </button>
);

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user, route, navigate, theme, setTheme, handleLogout } = useAuth();
  const go = (page) => {
    setMobileMenuOpen(false);
    navigate(page);
  };
  const links = [
    ['home', 'Home'],
    ['about', 'About'],
    ['pitches', 'Football Pitches'],
    ['facilities', 'Sports Facilities'],
    ...(!user || user.role === 'customer' ? [['book', 'Book a Pitch']] : []),
    ...(user?.role === 'customer' ? [['dashboard', 'My Dashboard']] : []),
    ...(user?.role === 'staff' ? [['staff', 'Staff Console']] : []),
    ...(user?.role === 'admin' ? [['admin', 'Admin Console']] : []),
  ];

  return (
    <header
      onKeyDown={(event) => {
        if (event.key === 'Escape') setMobileMenuOpen(false);
      }}
      className="sticky top-0 z-30 border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <button type="button" onClick={() => go('home')} className="text-left">
          <FrancoLogo />
        </button>
        <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-1">
          {links.map(([page, label]) => (
            <NavItem key={page} active={route === page} onClick={() => go(page)}>{label}</NavItem>
          ))}
        </nav>
        <div className="flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            aria-pressed={theme === 'dark'}
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white p-0 leading-none text-slate-600 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
          </button>
          {!user ? (
            <div className="hidden lg:flex items-center gap-2">
              <button type="button" onClick={() => go('login')} className="rounded-lg border border-slate-200 bg-slate-100 px-4 py-2.5 text-sm font-semibold text-slate-800 transition hover:bg-teal-100 dark:border-slate-600 dark:bg-slate-700 dark:text-white dark:hover:bg-slate-600">
                Log In
              </button>
              <button type="button" onClick={() => go('register')} className="px-4 py-2 rounded-xl text-sm font-semibold bg-teal-700 hover:bg-teal-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white shadow-xs transition">
                Register
              </button>
            </div>
          ) : (
            <div className="hidden lg:flex items-center gap-2.5">
              <div className="text-right">
                <div className="text-xs font-bold text-slate-900 dark:text-white leading-none">{user.name}</div>
              <div className="mt-1 inline-flex items-center gap-1 rounded bg-teal-50 px-1.5 py-0.5 text-[11px] font-semibold capitalize text-teal-800 dark:bg-emerald-500/15 dark:text-emerald-300">
                {user.role}{user.role === 'staff' && user.canManagePitches ? ' · Pitch manager' : ''}
              </div>
              </div>
              <button type="button" onClick={handleLogout} aria-label="Log out" className="min-h-11 min-w-11 rounded-lg border border-slate-200 text-slate-600 transition hover:bg-rose-50 hover:text-rose-600 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-rose-950/40 dark:hover:text-rose-400">
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          )}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="min-h-11 min-w-11 rounded-lg border border-slate-200 text-slate-700 dark:border-slate-700 dark:text-slate-200 lg:hidden"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-primary-navigation"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>
      <div id="mobile-primary-navigation" hidden={!mobileMenuOpen} className="border-t border-slate-200 bg-white px-4 py-4 dark:border-slate-800 dark:bg-slate-900 lg:hidden">
          <nav aria-label="Mobile navigation" className="space-y-2">
            {links.map(([page, label]) => (
              <NavItem key={page} mobile active={route === page} onClick={() => go(page)}>{label}</NavItem>
            ))}
          </nav>
          <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center gap-2">
            {!user ? (
              <>
                <button type="button" onClick={() => go('login')} className="flex-1 rounded-lg border border-slate-200 bg-slate-100 px-4 py-2.5 text-sm font-semibold text-slate-800 transition hover:bg-teal-100 dark:border-slate-600 dark:bg-slate-700 dark:text-white dark:hover:bg-slate-600">Log In</button>
                <button type="button" onClick={() => go('register')} className="flex-1 py-2.5 rounded-xl bg-teal-700 dark:bg-emerald-600 text-white text-sm font-semibold">Register</button>
              </>
            ) : (
              <button type="button" onClick={() => { handleLogout(); setMobileMenuOpen(false); }} className="w-full py-2.5 rounded-xl bg-rose-600 text-white text-sm font-semibold">
                Log Out ({user.name})
              </button>
            )}
          </div>
      </div>
    </header>
  );
}
