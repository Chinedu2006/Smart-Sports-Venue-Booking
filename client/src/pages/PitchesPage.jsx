import { useState, useMemo } from 'react';
import { Search, Trophy } from 'lucide-react';
import { TODAY_STR } from '../utils.js';
import PitchCard from '../components/PitchCard.jsx';

export default function PitchesDirectoryPage({ pitches, bookings, navigateTo, onInspectPitch }) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const filteredPitches = useMemo(() => {
    return pitches.filter((p) => {
      const matchesStatus = statusFilter === 'all' || p.status === statusFilter;
      const matchesQuery =
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.location.toLowerCase().includes(search.toLowerCase()) ||
        p.surface.toLowerCase().includes(search.toLowerCase());
      return matchesStatus && matchesQuery;
    });
  }, [pitches, search, statusFilter]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-teal-700 dark:text-emerald-400">
            Online Booking Enabled
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-1">
            Football Pitches ({pitches.length} Pitches)
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Select an Active pitch to view availability schedules or submit an online booking request.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <label htmlFor="pitch-search" className="sr-only">Search football pitches</label>
            <input
              id="pitch-search"
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by pitch, surface, or location..."
              className="pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm w-full sm:w-64 focus:outline-none focus:ring-2 focus:ring-teal-600"
            />
          </div>

          <div className="flex items-center gap-1.5 bg-white dark:bg-slate-900 p-1 rounded-xl border border-slate-200 dark:border-slate-800">
            {[
              { id: 'all', label: `All (${pitches.length})` },
              { id: 'active', label: 'Active' },
              { id: 'maintenance', label: 'Maintenance' },
              { id: 'inactive', label: 'Inactive' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                aria-pressed={statusFilter === tab.id}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                  statusFilter === tab.id
                    ? 'bg-teal-700 dark:bg-emerald-600 text-white'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {filteredPitches.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-12 text-center">
          <Trophy className="w-10 h-10 text-slate-400 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-900 dark:text-white">No matching football pitches</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Adjust your search query or reset the operational status filter.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setStatusFilter('all');
            }}
            className="mt-4 px-4 py-2 rounded-xl bg-teal-700 text-white text-xs font-semibold"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {filteredPitches.map((pitch) => {
            const upcomingCount = bookings.filter(
              (booking) =>
                booking.pitchId === pitch.id &&
                booking.date >= TODAY_STR &&
                (booking.status === 'approved' || booking.status === 'pending')
            ).length;
            return (
              <PitchCard
                key={pitch.id}
                pitch={pitch}
                upcomingCount={upcomingCount}
                onInspect={onInspectPitch}
                onBook={(pitchId) => navigateTo('book', pitchId)}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}

// ============================================================================
// 6. FOOTBALL PITCH BOOKING PAGE (CONFLICT-AWARE INTERACTIVE FLOW)
// ============================================================================
