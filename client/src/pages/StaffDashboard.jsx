import { useState } from 'react';
import { ShieldCheck, Calendar, Trophy, Dumbbell, Plus, Edit3, Eye } from 'lucide-react';
import { formatTimeRange12, formatTimes12 } from '../utils.js';
import { ImageWithFallback, PitchFormModal, StatusBadge } from '../components/Shared.jsx';

export default function StaffDashboardPage({
  currentUser,
  pitches,
  onSavePitch,
  facilities,
  bookings,
  onInspectFacility,
  showToast,
}) {
  const [section, setSection] = useState('bookings');
  const [pitchModalData, setPitchModalData] = useState(null);

  const canManagePitches = Boolean(currentUser?.canManagePitches);

  const handleSavePitch = async (savedPitch) => {
    if (!canManagePitches) {
      const message = 'Unauthorized: You do not have Pitch Management permission.';
      showToast(message, 'error');
      return message;
    }
    const result = await onSavePitch(savedPitch);
    if (result === true) setPitchModalData(null);
    return result;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col md:flex-row gap-8">
        <aside className="w-full md:w-64 shrink-0 space-y-2">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
              Staff Operations
            </div>
            <div className="font-bold text-sm text-slate-900 dark:text-white">{currentUser.name}</div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                <Eye className="w-3.5 h-3.5" /> Bookings View-Only
              </span>
              {canManagePitches && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-500/15 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-500/30">
                  <ShieldCheck className="w-3.5 h-3.5" /> Authorized Pitch Manager
                </span>
              )}
            </div>

            <nav className="mt-5 space-y-1">
              {[
                { id: 'bookings', label: 'Booking Schedules', icon: Calendar },
                {
                  id: 'pitches',
                  label: canManagePitches ? 'Manage Pitches' : 'Football Pitches',
                  icon: Trophy,
                },
                { id: 'facilities', label: 'Active Facilities', icon: Dumbbell },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSection(item.id)}
                    aria-pressed={section === item.id}
                    className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition ${
                      section === item.id
                        ? 'bg-teal-700 dark:bg-emerald-600 text-white'
                        : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    {item.label}
                  </button>
                );
              })}
            </nav>
          </div>
        </aside>

        <div className="flex-1 space-y-6">
          <div className="bg-amber-50/80 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 rounded-2xl p-4 text-xs text-amber-900 dark:text-amber-200 flex items-center gap-2.5">
            <ShieldCheck className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" />
            <span>
              <strong>Staff Permission Policy:</strong> Approving, rejecting, or cancelling bookings is strictly restricted to Administrators.{' '}
              {canManagePitches
                ? 'Your account has been authorized by an Administrator to add and update football pitches.'
                : 'Pitch records are currently view-only for your account.'}
            </span>
          </div>

          {section === 'bookings' && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
              <div className="p-5 border-b border-slate-200 dark:border-slate-800">
                <h2 className="text-lg font-bold">All Pitch Booking Requests (View-Only)</h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <caption className="sr-only">Pitch booking requests and current approval status</caption>
                  <thead className="bg-slate-50 dark:bg-slate-800/70 text-slate-500 uppercase font-bold">
                    <tr>
                      <th scope="col" className="px-4 py-3">Ref</th>
                      <th scope="col" className="px-4 py-3">Pitch</th>
                      <th scope="col" className="px-4 py-3">Date & Time</th>
                      <th scope="col" className="px-4 py-3">Requester</th>
                      <th scope="col" className="px-4 py-3">Purpose</th>
                      <th scope="col" className="px-4 py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {bookings.length === 0 ? (
                      <tr><td colSpan={6} className="px-4 py-8 text-center text-slate-500">No booking requests have been submitted.</td></tr>
                    ) : bookings.map((b) => {
                      const pitch = pitches.find((p) => p.id === b.pitchId);
                      return (
                        <tr key={b.id}>
                          <td className="px-4 py-3.5 font-bold tabular-nums">{b.id}</td>
                          <td className="px-4 py-3.5 font-semibold">{pitch?.name}</td>
                          <td className="px-4 py-3.5 tabular-nums">
                            {b.date} • {formatTimeRange12(b.startHour, b.endHour)}
                          </td>
                          <td className="px-4 py-3.5">{b.customerName}</td>
                          <td className="px-4 py-3.5 max-w-xs truncate">{b.purpose}</td>
                          <td className="px-4 py-3.5">
                            <StatusBadge status={b.status} />
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {section === 'pitches' && (
            <div className="space-y-4">
              {canManagePitches && (
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-base font-bold">Football Pitch Inventory ({pitches.length})</h2>
                    <p className="text-xs text-slate-500">
                      Add new football pitches or upload updated pitch photography to Cloudinary.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setPitchModalData({
                        isNew: true,
                        code: `PITCH-${String.fromCharCode(65 + pitches.length)}`,
                        name: `Pitch ${String.fromCharCode(65 + pitches.length)}`,
                        location: '',
                        surface: 'Natural Grass',
                        capacity: '11-a-side Full Pitch',
                        rateLabel: '',
                        status: 'active',
                        description: '',
                        image: '',
                        imagePublicId: '',
                      })
                    }
                    className="px-4 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 dark:bg-emerald-600 text-white text-xs font-bold inline-flex items-center gap-1.5"
                  >
                    <Plus className="w-4 h-4" /> Add New Pitch
                  </button>
                </div>
              )}

              {pitches.length === 0 ? (
                <p className="rounded-lg border border-slate-200 p-5 text-sm text-slate-600 dark:border-slate-700 dark:text-slate-300">No football pitches are listed.</p>
              ) : <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {pitches.map((p) => (
                  <div
                    key={p.id}
                    className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 flex items-start justify-between gap-4"
                  >
                    <div className="flex items-start gap-3.5">
                      <ImageWithFallback
                        src={p.image}
                        alt={p.name}
                        className="w-14 h-14 rounded-xl shrink-0"
                        fallbackLabel={p.code}
                      />
                      <div>
                        <div className="font-bold text-base">{p.name}</div>
                        <div className="text-xs text-slate-500 mt-0.5">{p.location}</div>
                        <div className="text-xs text-slate-400 mt-1">{p.surface}</div>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <StatusBadge status={p.status} />
                      {canManagePitches && (
                        <button
                          type="button"
                          onClick={() => setPitchModalData({ ...p, isNew: false })}
                          className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold inline-flex items-center gap-1"
                        >
                          <Edit3 className="w-3 h-3" /> Edit
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>}
            </div>
          )}

          {section === 'facilities' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {facilities.filter((f) => f.isActive).length === 0 ? (
                <p className="rounded-lg border border-slate-200 p-5 text-sm text-slate-600 dark:border-slate-700 dark:text-slate-300">No active facilities are listed.</p>
              ) : facilities
                .filter((f) => f.isActive)
                .map((f) => (
                  <div
                    key={f.id}
                    className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 flex flex-col justify-between"
                  >
                    <div>
                      <span className="text-[11px] font-bold uppercase text-teal-700 dark:text-emerald-400">
                        {f.category.replace('_', ' ')}
                      </span>
                      <h3 className="font-bold text-base mt-1">{f.name}</h3>
                      <p className="text-xs text-slate-500 mt-1">{formatTimes12(f.operatingHours)}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onInspectFacility(f)}
                      className="mt-4 text-xs font-bold text-teal-700 dark:text-emerald-400 hover:underline self-start"
                    >
                      View Operational Details →
                    </button>
                  </div>
                ))}
            </div>
          )}
        </div>
      </div>

      {pitchModalData && (
        <PitchFormModal
          pitch={pitchModalData}
          onClose={() => setPitchModalData(null)}
          onSave={handleSavePitch}
        />
      )}
    </div>
  );
}

// ============================================================================
// 11. ADMINISTRATOR DASHBOARD (FULL MANAGEMENT CONSOLE)
// ============================================================================
