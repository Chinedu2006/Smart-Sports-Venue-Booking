import { useState, useMemo } from 'react';
import { Clock, AlertCircle, Info, Lock } from 'lucide-react';
import { OPERATING_HOURS, TODAY_STR, TOMORROW_STR, formatHour12, formatTimeRange12 } from '../utils.js';
import { StatusBadge } from '../components/Shared.jsx';

export default function PitchBookingPage({
  pitches,
  bookings,
  currentUser,
  initialPitchId,
  onSubmitBooking,
  navigateTo,
}) {
  const activePitches = useMemo(() => pitches.filter((p) => p.status === 'active'), [pitches]);

  const [pitchId, setPitchId] = useState(initialPitchId || '');
  const effectivePitchId = pitches.some((p) => p.id === pitchId && p.status === 'active')
    ? pitchId
    : pitches.find((p) => p.id === initialPitchId && p.status === 'active')?.id
      || activePitches[0]?.id
      || '';
  const [date, setDate] = useState(TOMORROW_STR);
  const [startHour, setStartHour] = useState(10);
  const [endHour, setEndHour] = useState(11);
  const [contactPhone, setContactPhone] = useState(currentUser?.phone || '');
  const [purpose, setPurpose] = useState('');
  const [formError, setFormError] = useState('');
  const [submittedBooking, setSubmittedBooking] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const selectedPitch = pitches.find((p) => p.id === effectivePitchId) || activePitches[0];

  const dayBookings = useMemo(() => {
    return bookings.filter(
      (b) =>
        b.pitchId === effectivePitchId &&
        b.date === date &&
        (b.status === 'pending' || b.status === 'approved')
    );
  }, [bookings, effectivePitchId, date]);

  const getHourOccupant = (hour) => {
    return dayBookings.find((b) => hour >= b.startHour && hour < b.endHour) || null;
  };

  const selectionHasConflict = useMemo(() => {
    if (endHour <= startHour) return true;
    for (let h = startHour; h < endHour; h++) {
      if (dayBookings.some((booking) => h >= booking.startHour && h < booking.endHour)) return true;
    }
    return false;
  }, [startHour, endHour, dayBookings]);

  const handleSlotChipClick = (hour) => {
    if (getHourOccupant(hour)) return;
    setStartHour(hour);
    setEndHour(hour + 1);
    setFormError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!currentUser) {
      navigateTo('login');
      return;
    }

    if (!contactPhone.trim()) {
      setFormError('Please provide a valid contact phone number.');
      return;
    }
    if (!purpose.trim() || purpose.trim().length < 5) {
      setFormError('Please enter a clear booking purpose (e.g., Departmental friendly match).');
      return;
    }

    setSubmitting(true);
    try {
      const result = await onSubmitBooking({
        pitchId: effectivePitchId,
        date,
        startHour: Number(startHour),
        endHour: Number(endHour),
        contactPhone: contactPhone.trim(),
        purpose: purpose.trim(),
      });

      if (!result.ok) {
        setFormError(result.error);
      } else {
        setSubmittedBooking(result.booking);
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedBooking) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-14">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 text-center shadow-sm">
          <div className="w-16 h-16 rounded-2xl bg-amber-50 dark:bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center mx-auto mb-5">
            <Clock className="w-8 h-8" />
          </div>
          <StatusBadge status="pending" />
          <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white mt-4">
            Booking Request Submitted
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-2 max-w-md mx-auto leading-relaxed">
            Reference <span className="font-bold tabular-nums">{submittedBooking.id}</span> has been
            recorded and is now awaiting <strong>Administrator approval</strong>. Your selected time
            slot is held against overlapping requests.
          </p>

          <div className="mt-6 bg-slate-50 dark:bg-slate-800/60 rounded-2xl p-5 text-left text-sm space-y-2.5 border border-slate-200/70 dark:border-slate-700">
            <div className="flex justify-between">
              <span className="text-slate-500 dark:text-slate-400">Pitch:</span>
              <span className="font-bold">{selectedPitch?.name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500 dark:text-slate-400">Date:</span>
              <span className="font-bold tabular-nums">{submittedBooking.date}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500 dark:text-slate-400">Time Slot:</span>
              <span className="font-bold tabular-nums">
                {formatTimeRange12(submittedBooking.startHour, submittedBooking.endHour)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500 dark:text-slate-400">Purpose:</span>
              <span className="font-medium text-right max-w-xs">{submittedBooking.purpose}</span>
            </div>
          </div>

          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => navigateTo('dashboard')}
              className="w-full sm:w-auto px-6 py-3 rounded-xl bg-teal-700 hover:bg-teal-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white text-sm font-semibold transition"
            >
              Track in My Dashboard
            </button>
            <button
              type="button"
              onClick={() => {
                setSubmittedBooking(null);
                setPurpose('');
              }}
              className="w-full sm:w-auto px-6 py-3 rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 transition"
            >
              Submit Another Request
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <span className="text-xs font-bold uppercase tracking-wider text-teal-700 dark:text-emerald-400">
          Football Pitch Reservation
        </span>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-1">
          Request a Football Pitch Slot
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          Only football pitches A–H are available for online booking. All requests require Administrator approval.
        </p>
      </div>

      {!currentUser && (
        <div className="mb-8 bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <Lock className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <div>
              <h3 className="text-sm font-bold text-amber-950 dark:text-amber-200">
                Authentication Required to Submit a Booking
              </h3>
              <p className="text-xs text-amber-800 dark:text-amber-300/80 mt-0.5">
                You can inspect live pitch availability below, but you must sign in as a Customer to submit a booking request.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => navigateTo('login')}
            className="px-4 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold shrink-0 transition"
          >
            Log In / Register
          </button>
        </div>
      )}

      {currentUser && currentUser.role !== 'customer' && (
        <div className="mb-8 bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-2xl p-4 flex items-center gap-3 text-sm">
          <Info className="w-5 h-5 text-teal-700 dark:text-emerald-400 shrink-0" />
          <span>
            You are currently signed in as <strong>{currentUser.role.toUpperCase()}</strong>. Only{' '}
            <strong>Customer</strong> accounts submit pitch booking requests.
          </span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        <form onSubmit={handleSubmit} aria-busy={submitting} className="lg:col-span-2 space-y-6">
          {/* Step 1: Select Active Pitch */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6">
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-teal-700 dark:bg-emerald-600 text-white text-xs flex items-center justify-center font-bold">
                1
              </span>
              Select Active Football Pitch
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Pitches currently in Maintenance or Inactive status are excluded from selection.
            </p>

            <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 gap-3">
              {pitches.map((p) => {
                const disabled = p.status !== 'active';
                const selected = p.id === effectivePitchId;
                return (
                  <button
                    key={p.id}
                    type="button"
                    disabled={disabled}
                    onClick={() => {
                      setPitchId(p.id);
                      setFormError('');
                    }}
                    className={`p-3.5 rounded-xl border text-left transition ${
                      disabled
                        ? 'opacity-50 cursor-not-allowed bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800'
                        : selected
                        ? 'border-teal-700 dark:border-emerald-500 bg-teal-50/70 dark:bg-emerald-500/15 ring-1 ring-teal-700 dark:ring-emerald-500'
                        : 'border-slate-200 dark:border-slate-700 hover:border-slate-400'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-sm text-slate-900 dark:text-white">{p.name}</span>
                      {disabled && (
                        <span className="text-[10px] font-semibold uppercase text-amber-600 dark:text-amber-400">
                          {p.status}
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 truncate">
                      {p.capacity}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step 2: Date & Visual Slot Availability */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6">
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-teal-700 dark:bg-emerald-600 text-white text-xs flex items-center justify-center font-bold">
                2
              </span>
              Select Date & Inspect Slot Availability
            </h2>

            <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label htmlFor="booking-date" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Booking Date (Future Dates Only)
                </label>
                <input
                  id="booking-date"
                  type="date"
                  min={TODAY_STR}
                  value={date}
                  onChange={(e) => {
                    setDate(e.target.value);
                    setFormError('');
                  }}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm tabular-nums"
                  required
                />
              </div>

              <div>
                <label htmlFor="booking-start-time" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Start Time
                </label>
                <select
                  id="booking-start-time"
                  value={startHour}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    setStartHour(val);
                    if (endHour <= val) setEndHour(val + 1);
                    setFormError('');
                  }}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm tabular-nums"
                >
                  {OPERATING_HOURS.map((h) => (
                    <option key={h} value={h}>
                      {formatHour12(h)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="booking-end-time" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  End Time
                </label>
                <select
                  id="booking-end-time"
                  value={endHour}
                  onChange={(e) => {
                    setEndHour(Number(e.target.value));
                    setFormError('');
                  }}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm tabular-nums"
                >
                  {OPERATING_HOURS.filter((h) => h >= startHour).map((h) => (
                    <option key={h + 1} value={h + 1}>
                      {formatHour12(h + 1)} ({h + 1 - startHour} hr{h + 1 - startHour > 1 ? 's' : ''})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mt-6">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  {selectedPitch?.name} Hourly Availability on {date}:
                </span>
                <div className="flex items-center gap-3 text-[11px] font-medium">
                  <span className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-xs bg-emerald-500 inline-block" /> Available
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-xs bg-amber-500 inline-block" /> Pending Hold
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-xs bg-rose-500 inline-block" /> Approved / Booked
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2">
                {OPERATING_HOURS.map((hour) => {
                  const occupant = getHourOccupant(hour);
                  const isSelected = !occupant && hour >= startHour && hour < endHour;

                  let slotStyle =
                    'bg-emerald-50/70 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/30 text-emerald-900 dark:text-emerald-200 hover:border-emerald-500 cursor-pointer';
                  let statusText = 'Open';

                  if (occupant?.status === 'approved') {
                    slotStyle =
                      'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800/60 text-rose-700 dark:text-rose-300 cursor-not-allowed opacity-80';
                    statusText = 'Approved';
                  } else if (occupant?.status === 'pending') {
                    slotStyle =
                      'bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800/60 text-amber-800 dark:text-amber-300 cursor-not-allowed opacity-85';
                    statusText = 'Pending';
                  } else if (isSelected) {
                    slotStyle =
                      'bg-teal-700 dark:bg-emerald-600 border-teal-800 dark:border-emerald-400 text-white font-bold shadow-xs';
                    statusText = 'Selected';
                  }

                  return (
                    <button
                      key={hour}
                      type="button"
                      disabled={Boolean(occupant)}
                      aria-pressed={isSelected}
                      aria-label={`${formatHour12(hour)}: ${statusText}${occupant ? ', unavailable' : ', available'}`}
                      onClick={() => handleSlotChipClick(hour)}
                      className={`p-2.5 rounded-xl border text-center transition ${slotStyle}`}
                    >
                      <div className="text-xs font-bold tabular-nums">
                        {formatHour12(hour)}
                      </div>
                      <div className="text-[10px] mt-0.5 font-medium">{statusText}</div>
                    </button>
                  );
                })}
              </div>

              {selectionHasConflict && (
                <div role="status" aria-live="polite" className="mt-3 text-xs text-rose-600 dark:text-rose-400 font-semibold flex items-center gap-1.5">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  Your selected time window overlaps an already Pending or Approved slot. Choose open hours above.
                </div>
              )}
            </div>
          </div>

          {/* Step 3: Contact & Booking Purpose */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6">
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-teal-700 dark:bg-emerald-600 text-white text-xs flex items-center justify-center font-bold">
                3
              </span>
              Contact & Match Details
            </h2>

            <div className="mt-4 space-y-4">
              <div>
                <label htmlFor="booking-contact-phone" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Contact Phone Number *
                </label>
                <input
                  id="booking-contact-phone"
                  type="tel"
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  placeholder="Enter contact phone number"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
                  required
                />
              </div>

              <div>
                <label htmlFor="booking-purpose" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Booking Purpose / Event Description *
                </label>
                <textarea
                  id="booking-purpose"
                  rows={3}
                  value={purpose}
                  onChange={(e) => setPurpose(e.target.value)}
                  placeholder="Briefly describe your team, event, or training session."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
                  required
                />
              </div>
            </div>

            {formError && (
              <div id="booking-form-error" role="alert" aria-live="assertive" className="mt-4 p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs font-semibold flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{formError}</span>
              </div>
            )}
          </div>
        </form>

        {/* RIGHT COLUMN: STICKY REVIEW & SUBMIT CARD */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sticky top-24 shadow-xs">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">Booking Summary</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Review details carefully before submitting.
          </p>

          <div className="mt-5 space-y-3 text-sm border-y border-slate-100 dark:border-slate-800 py-4">
            <div className="flex justify-between">
              <span className="text-slate-500 dark:text-slate-400">Selected Pitch</span>
              <span className="font-bold text-slate-900 dark:text-white">{selectedPitch?.name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500 dark:text-slate-400">Location</span>
              <span className="font-medium text-right max-w-[180px] text-xs">
                {selectedPitch?.location}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500 dark:text-slate-400">Date</span>
              <span className="font-bold tabular-nums">{date}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500 dark:text-slate-400">Time Window</span>
              <span className="font-bold tabular-nums text-teal-700 dark:text-emerald-400">
                {formatTimeRange12(startHour, endHour)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500 dark:text-slate-400">Duration</span>
              <span className="font-semibold tabular-nums">
                {Math.max(1, endHour - startHour)} Hour(s)
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500 dark:text-slate-400">Fee Policy</span>
              <span className="text-xs font-medium text-right max-w-[170px]">
                {selectedPitch?.rateLabel}
              </span>
            </div>
          </div>

          <div className="mt-4 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 text-xs text-slate-600 dark:text-slate-300 flex items-start gap-2">
            <Info className="w-4 h-4 text-teal-700 dark:text-emerald-400 shrink-0 mt-0.5" />
            <span>
              No online payment is collected. Your request will enter as <strong>Pending</strong> until approved by an Administrator.
            </span>
          </div>

          <button
            type="button"
            disabled={submitting || selectionHasConflict || (currentUser && currentUser.role !== 'customer')}
            onClick={handleSubmit}
            className={`mt-5 w-full py-3.5 px-4 rounded-xl font-bold text-sm shadow-sm transition ${
              submitting || selectionHasConflict || (currentUser && currentUser.role !== 'customer')
                ? 'bg-slate-200 dark:bg-slate-800 text-slate-400 cursor-not-allowed'
                : 'bg-teal-700 hover:bg-teal-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white'
            }`}
          >
            {!currentUser ? 'Log In to Submit Request' : submitting ? 'Submitting Request...' : 'Submit Booking Request'}
          </button>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 7. SPORTS FACILITIES DIRECTORY (INFORMATION-ONLY — 5 CATEGORIES)
// ============================================================================
