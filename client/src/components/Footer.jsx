import { useAuth } from '../context/AuthContext.jsx';
import { formatTimeRange12 } from '../utils.js';

export default function Footer() {
  const { navigate } = useAuth();
  const links = [
    ['home', 'Home'],
    ['pitches', 'Pitches'],
    ['facilities', 'Facilities'],
    ['about', 'About'],
  ];

  return (
    <footer className="mt-auto border-t border-slate-200 bg-white text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
      <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-3 text-xs sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <div className="sm:min-w-0">
          <div className="font-semibold text-slate-900 dark:text-white">Franco Sports — UNN</div>
          <div className="text-slate-500 dark:text-slate-400">University sports facilities and pitch booking</div>
        </div>
        <nav aria-label="Footer navigation" className="flex flex-wrap gap-x-4 gap-y-1">
          {links.map(([page, label]) => (
            <button key={page} type="button" onClick={() => navigate(page)} className="hover:text-teal-700 dark:hover:text-emerald-400">
              {label}
            </button>
          ))}
        </nav>
        <div className="sm:text-right">
          <div>Operating hours: {formatTimeRange12(7, 21)}</div>
          <div className="text-slate-500 dark:text-slate-400">© {new Date().getFullYear()} Franco Sports</div>
        </div>
      </div>
    </footer>
  );
}
