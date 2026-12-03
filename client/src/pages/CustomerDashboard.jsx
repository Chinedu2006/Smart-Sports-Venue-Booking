import { useState, useMemo } from 'react';
import { Calendar, Clock, Plus } from 'lucide-react';
import { formatTimeRange12, formatTimes12 } from '../utils.js';
import { ConfirmModal, StatusBadge } from '../components/Shared.jsx';

export default function CustomerDashboardPage({
  currentUser,
  onProfileUpdate,
  bookings,
  pitches,
  onCancelBooking,
  navigateTo,
  showToast,
}) {
  const [activeTab, setActiveTab] = useState('bookings');
  const [statusFilter, setStatusFilter] = useState('all');
  const [cancelTargetId, setCancelTargetId] = useState(null);

  const [profileName, setProfileName] = useState(currentUser.name);
  const [profilePhone, setProfilePhone] = useState(currentUser.phone);

  const myBookings = useMemo(
    () => bookings.filter((b) => b.customerId === currentUser.id),
    [bookings, currentUser.id]
  );

  const counts = useMemo(
    () => ({
      pending: myBookings.filter((b) => b.status === 'pending').length,
      approved: myBookings.filter((b) => b.status === 'approved').length,
      rejected: myBookings.filter((b) => b.status === 'rejected').length,
      cancelled: myBookings.filter((b) => b.status === 'cancelled').length,
    }),
    [myBookings]
  );

  const filteredBookings = useMemo(() => {
    if (statusFilter === 'all') return myBookings;
    return myBookings.filter((b) => b.status === statusFilter);
  }, [myBookings, statusFilter]);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!profileName.trim()) return;
    try {
      await onProfileUpdate({ fullName: profileName.trim(), phone: profilePhone.trim() });
    } catch (error) {
      showToast(`Could not update profile: ${error.message}`, 'error');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-teal-700 dark:text-emerald-400">
            Customer Portal
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-1">
            Welcome, {currentUser.name}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">
            Track your football pitch booking requests, cancel pending slots, or update your contact details.
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigateTo('book')}
          className="px-5 py-3 rounded-xl bg-teal-700 hover:bg-teal-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white text-sm font-bold inline-flex items-center gap-2 self-start sm:self-auto transition"
        >
          <Plus className="w-4 h-4" />
          New Pitch Booking
        </button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Pending Review', count: counts.pending, status: 'pending' },
          { label: 'Approved Bookings', count: counts.approved, status: 'approved' },
          { label: 'Rejected Requests', count: counts.rejected, status: 'rejected' },
          { label: 'Cancelled Bookings', count: counts.cancelled, status: 'cancelled' },
        ].map((card) => (
          <div
            key={card.label}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                {card.label}
              </span>
              <StatusBadge status={card.status} />
            </div>
            <div className="text-3xl font-extrabold text-slate-900 dark:text-white mt-3 tabular-nums">
              {card.count}
            </div>
          </div>
        ))}
      </div>

      <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 mb-6">
        <button
          type="button"
          onClick={() => setActiveTab('bookings')}
          aria-pressed={activeTab === 'bookings'}
          className={`px-4 py-3 text-sm font-bold border-b-2 transition ${
            activeTab === 'bookings'
              ? 'border-teal-700 dark:border-emerald-400 text-teal-700 dark:text-emerald-400'
              : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          My Bookings & History ({myBookings.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('profile')}
          aria-pressed={activeTab === 'profile'}
          className={`px-4 py-3 text-sm font-bold border-b-2 transition ${
            activeTab === 'profile'
              ? 'border-teal-700 dark:border-emerald-400 text-teal-700 dark:text-emerald-400'
              : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          Profile Information
        </button>
      </div>

      {activeTab === 'bookings' ? (
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-5">
            {['all', 'pending', 'approved', 'rejected', 'cancelled'].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                aria-pressed={statusFilter === st}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold capitalize border transition ${
                  statusFilter === st
                    ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 border-transparent'
                    : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800'
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          {filteredBookings.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-12 text-center">
              <Calendar className="w-10 h-10 text-slate-400 mx-auto mb-3" />
              <h3 className="text-base font-bold">No bookings found under this filter</h3>
              <p className="text-xs text-slate-500 mt-1">
                Submit a football pitch reservation request to get started.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredBookings.map((b) => {
                const pitch = pitches.find((p) => p.id === b.pitchId);
                return (
                  <div
                    key={b.id}
                    className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
                  >
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="text-xs font-bold px-2.5 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 tabular-nums">
                          {b.id}
                        </span>
                        <h3 className="text-base font-bold text-slate-900 dark:text-white">
                          {pitch?.name || b.pitchId}
                        </h3>
                        <StatusBadge status={b.status} />
                      </div>

                      <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600 dark:text-slate-400 tabular-nums">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5" /> {b.date}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" /> {formatTimeRange12(b.startHour, b.endHour)}
                        </span>
                      </div>

                      <p className="text-xs text-slate-600 dark:text-slate-300">
                        <strong>Purpose:</strong> {b.purpose}
                      </p>

                      {b.adminNotes && (
                        <p className="text-xs text-teal-700 dark:text-emerald-400 bg-teal-50/70 dark:bg-emerald-500/10 px-3 py-1.5 rounded-lg inline-block">
                          <strong>Admin Decision Note:</strong> {formatTimes12(b.adminNotes)}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      {b.status === 'pending' && (
                        <button
                          type="button"
                          onClick={() => setCancelTargetId(b.id)}
                          className="px-4 py-2 rounded-xl border border-rose-200 dark:border-rose-800 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-xs font-bold transition"
                        >
                          Cancel Pending Request
                        </button>
                      )}
                      {b.status === 'approved' && (
                        <span className="text-[11px] text-slate-500 dark:text-slate-400 italic">
                          Confirmed — Contact Admin to cancel
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      ) : (
        <form
          onSubmit={handleSaveProfile}
          className="max-w-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4"
        >
          <h3 className="text-lg font-bold">Permitted Profile Details</h3>
          <div>
            <label htmlFor="profile-email" className="block text-xs font-semibold mb-1.5">Email Address (Read-Only)</label>
            <input
              id="profile-email"
              type="email"
              value={currentUser.email}
              disabled
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800/50 text-sm text-slate-500"
            />
          </div>
          <div>
            <label htmlFor="profile-name" className="block text-xs font-semibold mb-1.5">Full Name</label>
            <input
              id="profile-name"
              type="text"
              value={profileName}
              onChange={(e) => setProfileName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
              required
            />
          </div>
          <div>
            <label htmlFor="profile-phone" className="block text-xs font-semibold mb-1.5">Contact Phone Number</label>
            <input
              id="profile-phone"
              type="tel"
              value={profilePhone}
              onChange={(e) => setProfilePhone(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
            />
          </div>
          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 dark:bg-emerald-600 text-white text-xs font-bold"
          >
            Save Profile Changes
          </button>
        </form>
      )}

      <ConfirmModal
        isOpen={Boolean(cancelTargetId)}
        title="Cancel Pending Booking Request?"
        message="Are you sure you want to cancel this pending request? The time slot will immediately be released for other university teams."
        confirmLabel="Yes, Cancel Request"
        confirmVariant="danger"
        onConfirm={() => {
          onCancelBooking(cancelTargetId);
          setCancelTargetId(null);
        }}
        onCancel={() => setCancelTargetId(null)}
      />
    </div>
  );
}

// ============================================================================
// 10. STAFF DASHBOARD (READ-ONLY BOOKINGS + OPTIONAL DELEGATED PITCH MANAGER)
// ============================================================================
