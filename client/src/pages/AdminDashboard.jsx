import { useState, useMemo } from 'react';
import { Users, UserPlus, X, LayoutDashboard, ClipboardList, Trophy, Dumbbell, Plus, Edit3, Eye, EyeOff, History } from 'lucide-react';
import { apiFetch } from '../api/client.js';
import { normalizeFacility, normalizeUser, formatTimeRange12, formatTimes12, formatTimes24 } from '../utils.js';
import { CloudinaryImageUploader, ConfirmModal, ImageWithFallback, ModalFrame, PitchFormModal, StatusBadge } from '../components/Shared.jsx';
import FacilityCategoryIcon from '../components/FacilityCategoryIcon.jsx';

export default function AdminDashboardPage({
  currentUser,
  pitches,
  onSavePitch,
  facilities,
  setFacilities,
  bookings,
  users,
  setUsers,
  auditLogs,
  onBookingDecision,
  showToast,
}) {
  const [tab, setTab] = useState('overview');
  const [bookingStatusFilter, setBookingStatusFilter] = useState('all');

  const [decisionModal, setDecisionModal] = useState(null);
  const [decisionNote, setDecisionNote] = useState('');

  const [editingPitch, setEditingPitch] = useState(null);
  const [editingFacility, setEditingFacility] = useState(null);
  const [facilityHoursInput, setFacilityHoursInput] = useState('');
  const [facilitySaveError, setFacilitySaveError] = useState('');
  const [facilityToDelete, setFacilityToDelete] = useState(null);
  const [addingStaffModal, setAddingStaffModal] = useState(false);
  const [showStaffPassword, setShowStaffPassword] = useState(false);
  const [newStaffForm, setNewStaffForm] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    department: '',
    canManagePitches: false,
  });

  const stats = useMemo(
    () => ({
      pendingBookings: bookings.filter((b) => b.status === 'pending').length,
      approvedBookings: bookings.filter((b) => b.status === 'approved').length,
      activePitches: pitches.filter((p) => p.status === 'active').length,
      activeFacilities: facilities.filter((f) => f.isActive).length,
      totalUsers: users.length,
    }),
    [bookings, pitches, facilities, users]
  );

  const filteredBookings = useMemo(() => {
    if (bookingStatusFilter === 'all') return bookings;
    return bookings.filter((b) => b.status === bookingStatusFilter);
  }, [bookings, bookingStatusFilter]);

  const handleSavePitch = async (savedPitch) => {
    const result = await onSavePitch(savedPitch);
    if (result === true) setEditingPitch(null);
    return result;
  };

  const handleSaveFacility = async (e) => {
    e.preventDefault();
    setFacilitySaveError('');
    const isNew = editingFacility.isNew;
    const payload = {
      name: editingFacility.name,
      category: editingFacility.category,
      description: editingFacility.description,
      equipment: editingFacility.equipment || [],
      location: editingFacility.location,
      operatingHours: formatTimes24(facilityHoursInput),
      contactInfo: editingFacility.contactInfo || '',
      feeInfo: editingFacility.usageFee || '',
      isActive: editingFacility.isActive,
      imageUrl: editingFacility.image || '',
      imagePublicId: editingFacility.imagePublicId || '',
    };
    try {
      const result = await apiFetch(
        isNew ? '/api/facilities' : `/api/facilities/${encodeURIComponent(editingFacility.id)}`,
        { method: isNew ? 'POST' : 'PATCH', body: payload }
      );
      const facility = normalizeFacility(result);
      setFacilities((previous) => isNew
        ? [facility, ...previous]
        : previous.map((item) => item.id === facility.id ? facility : item));
      showToast(isNew ? 'New sports facility added to directory.' : 'Sports facility updated.', 'success');
      setEditingFacility(null);
    } catch (error) {
      setFacilitySaveError(error.message);
      showToast(`Could not save facility: ${error.message}`, 'error');
    }
  };

  const handleDeleteFacility = async () => {
    if (!facilityToDelete) return;
    try {
      await apiFetch(`/api/facilities/${encodeURIComponent(facilityToDelete.id)}`, { method: 'DELETE' });
      setFacilities((previous) => previous.filter((item) => item.id !== facilityToDelete.id));
      showToast('Sports facility deleted.', 'success');
      setFacilityToDelete(null);
    } catch (error) {
      showToast(`Could not delete facility: ${error.message}`, 'error');
    }
  };

  const updateUser = async (userId, changes, message) => {
    try {
      const result = await apiFetch(`/api/admin/users/${encodeURIComponent(userId)}`, {
        method: 'PATCH',
        body: changes,
      });
      const user = normalizeUser(result.user);
      setUsers((previous) => previous.map((item) => item.id === user.id ? user : item));
      showToast(message(user), 'success');
    } catch (error) {
      showToast(`Could not update user: ${error.message}`, 'error');
    }
  };

  const handleToggleUserStatus = (userId) => {
    if (userId === currentUser.id) {
      showToast('You cannot suspend your own active administrator account.', 'error');
      return;
    }
    const user = users.find((item) => item.id === userId);
    if (!user) return;
    const accountStatus = user.status === 'active' ? 'suspended' : 'active';
    updateUser(userId, { accountStatus }, () => 'User account status updated.');
  };

  const handleChangeUserRole = (userId, newRole) => {
    if (userId === currentUser.id) {
      showToast('You cannot demote your own administrator role here.', 'error');
      return;
    }
    updateUser(userId, { role: newRole }, (user) => `User role updated to ${user.role.toUpperCase()}.`);
  };

  const handleTogglePitchManagerPermission = (userId) => {
    const target = users.find((u) => u.id === userId);
    if (!target || target.role !== 'staff') return;
    const nextVal = !target.canManagePitches;
    updateUser(
      userId,
      { canManagePitches: nextVal },
      (user) => user.canManagePitches
        ? `${user.name} is now authorized to add and manage football pitches.`
        : `Pitch management authorization revoked for ${user.name}.`
    );
  };

  const handleCreateStaffAccount = async (e) => {
    e.preventDefault();
    const trimmedName = newStaffForm.name.trim();
    const trimmedEmail = newStaffForm.email.trim().toLowerCase();

    if (!trimmedName || !trimmedEmail) {
      showToast('Please enter both full name and official email for the staff member.', 'error');
      return;
    }
    if (newStaffForm.password && newStaffForm.password.length < 6) {
      showToast('Temporary password must contain at least 6 characters.', 'error');
      return;
    }

    try {
      const result = await apiFetch('/api/admin/users/staff', {
        method: 'POST',
        body: {
          fullName: trimmedName,
          email: trimmedEmail,
          password: newStaffForm.password,
          phone: newStaffForm.phone.trim(),
          department: newStaffForm.department.trim(),
          canManagePitches: Boolean(newStaffForm.canManagePitches),
        },
      });
      const staff = normalizeUser(result.user);
      setUsers((previous) => [staff, ...previous]);
      setNewStaffForm({ name: '', email: '', password: '', phone: '', department: '', canManagePitches: false });
      setAddingStaffModal(false);
      showToast(`Staff account created for ${staff.name}. Temporary password: ${result.temporaryPassword}`, 'success');
    } catch (error) {
      showToast(`Could not create staff account: ${error.message}`, 'error');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col lg:flex-row gap-8">
        <aside className="w-full lg:w-64 shrink-0">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sticky top-24">
            <div className="px-2 pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="text-[11px] font-bold uppercase tracking-wider text-teal-700 dark:text-emerald-400">
                Administrator Control
              </div>
              <div className="font-bold text-sm text-slate-900 dark:text-white mt-0.5">
                {currentUser.name}
              </div>
            </div>

            <nav className="mt-3 space-y-1">
              {[
                { id: 'overview', label: 'Overview & KPIs', icon: LayoutDashboard },
                {
                  id: 'bookings',
                  label: 'Booking Requests',
                  icon: ClipboardList,
                  badge: stats.pendingBookings,
                },
                { id: 'pitches', label: `Football Pitches (${pitches.length})`, icon: Trophy },
                { id: 'facilities', label: 'Sports Facilities CMS', icon: Dumbbell },
                { id: 'users', label: 'Users & Role Access', icon: Users },
                { id: 'audit', label: 'Booking Audit Logs', icon: History },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setTab(item.id)}
                    aria-pressed={tab === item.id}
                    className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition ${
                      tab === item.id
                        ? 'bg-teal-700 dark:bg-emerald-600 text-white shadow-xs'
                        : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="w-4 h-4" />
                      {item.label}
                    </span>
                    {item.badge > 0 && (
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold tabular-nums ${
                          tab === item.id
                            ? 'bg-white text-teal-800'
                            : 'bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>
        </aside>

        <div className="flex-1 min-w-0 space-y-6">
          {tab === 'overview' && (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
                {[
                  { label: 'Pending Bookings', val: stats.pendingBookings, accent: 'text-amber-600' },
                  { label: 'Approved Bookings', val: stats.approvedBookings, accent: 'text-emerald-600' },
                  { label: 'Active Pitches', val: `${stats.activePitches}/${pitches.length}`, accent: 'text-teal-700 dark:text-emerald-400' },
                  { label: 'Active Facilities', val: stats.activeFacilities, accent: 'text-slate-900 dark:text-white' },
                  { label: 'Registered Users', val: stats.totalUsers, accent: 'text-slate-900 dark:text-white' },
                ].map((k) => (
                  <div
                    key={k.label}
                    className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4"
                  >
                    <div className="text-xs font-medium text-slate-500">{k.label}</div>
                    <div className={`text-2xl font-extrabold mt-2 tabular-nums ${k.accent}`}>
                      {k.val}
                    </div>
                  </div>
                ))}
              </div>

              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-base font-bold">Recent Booking Activity & Audit Trail</h2>
                  <button
                    type="button"
                    onClick={() => setTab('bookings')}
                    className="text-xs font-bold text-teal-700 dark:text-emerald-400 hover:underline"
                  >
                    Manage All Bookings →
                  </button>
                </div>
                <div className="space-y-3">
                  {auditLogs.slice(0, 5).map((log) => (
                    <div
                      key={log.id}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 text-xs"
                    >
                      <div>
                        <span className="font-bold text-slate-900 dark:text-white">
                          {log.bookingId}
                        </span>{' '}
                        • <span className="font-semibold">{log.action}</span> by{' '}
                        <span>{log.actorName}</span> ({log.actorRole})
                        <p className="text-slate-500 mt-0.5">{formatTimes12(log.notes)}</p>
                      </div>
                      <span className="text-slate-400 tabular-nums shrink-0">{log.timestamp}</span>
                    </div>
                  ))}
                </div>
              </div>

              <section
                aria-labelledby="admin-project-information-heading"
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6"
              >
                <h2
                  id="admin-project-information-heading"
                  className="text-base font-bold text-slate-900 dark:text-white"
                >
                  Project Information
                </h2>
                <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-xs text-slate-500">System</p>
                    <p className="font-semibold text-slate-800 dark:text-slate-200 mt-1">
                      Franco Sports Facility and Pitch Booking System
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Developer</p>
                    <p className="font-semibold text-slate-800 dark:text-slate-200 mt-1">
                      Chinedu Gabriel Ebubechukwu
                    </p>
                  </div>
                </div>
              </section>
            </>
          )}

          {tab === 'bookings' && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
              <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold">Football Pitch Booking Moderation</h2>
                  <p className="text-xs text-slate-500">
                    Approve or reject Pending requests, or cancel Approved bookings.
                  </p>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {['all', 'pending', 'approved', 'rejected', 'cancelled'].map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setBookingStatusFilter(st)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize ${
                        bookingStatusFilter === st
                          ? 'bg-teal-700 dark:bg-emerald-600 text-white'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredBookings.map((b) => {
                  const pitch = pitches.find((p) => p.id === b.pitchId);
                  return (
                    <div
                      key={b.id}
                      className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xs font-bold px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 tabular-nums">
                            {b.id}
                          </span>
                          <span className="font-bold text-sm">{pitch?.name}</span>
                          <StatusBadge status={b.status} />
                        </div>
                        <div className="text-xs text-slate-600 dark:text-slate-300 tabular-nums">
                          <strong>Schedule:</strong> {b.date} | {formatTimeRange12(b.startHour, b.endHour)}
                        </div>
                        <div className="text-xs text-slate-600 dark:text-slate-300">
                          <strong>Customer:</strong> {b.customerName} ({b.customerEmail} •{' '}
                          {b.contactPhone})
                        </div>
                        <div className="text-xs text-slate-500">
                          <strong>Purpose:</strong> {b.purpose}
                        </div>
                        {b.adminNotes && (
                          <div className="text-xs text-teal-700 dark:text-emerald-400">
                            <strong>Admin Note:</strong> {formatTimes12(b.adminNotes)}
                          </div>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        {b.status === 'pending' && (
                          <>
                            <button
                              type="button"
                              onClick={() => {
                                setDecisionNote('');
                                setDecisionModal({ booking: b, decision: 'approved' });
                              }}
                              className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition"
                            >
                              Approve
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setDecisionNote('');
                                setDecisionModal({ booking: b, decision: 'rejected' });
                              }}
                              className="px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition"
                            >
                              Reject
                            </button>
                          </>
                        )}
                        {b.status === 'approved' && (
                          <button
                            type="button"
                            onClick={() => {
                              setDecisionNote('');
                              setDecisionModal({ booking: b, decision: 'cancelled' });
                            }}
                            className="px-3.5 py-2 rounded-xl border border-rose-200 dark:border-rose-800 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-xs font-bold transition"
                          >
                            Cancel Approved Booking
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {tab === 'pitches' && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
              <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold">Manage Football Pitches ({pitches.length} Total)</h2>
                  <p className="text-xs text-slate-500">
                    Add new pitches, upload photos from local storage to Cloudinary, and manage operational states.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setEditingPitch({
                      isNew: true,
                      code: `PITCH-${String.fromCharCode(65 + pitches.length)}`,
                      name: `Pitch ${String.fromCharCode(65 + pitches.length)}`,
                      location: '',
                      surface: 'FIFA-Standard Synthetic Turf',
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
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {pitches.map((p) => (
                  <div
                    key={p.id}
                    className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-4">
                      <ImageWithFallback
                        src={p.image}
                        alt={p.name}
                        className="w-16 h-16 rounded-xl shrink-0"
                        fallbackLabel={p.code}
                      />
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800">
                            {p.code}
                          </span>
                          <h3 className="font-bold text-base">{p.name}</h3>
                          <StatusBadge status={p.status} />
                        </div>
                        <p className="text-xs text-slate-500 mt-0.5">{p.location}</p>
                        <p className="text-xs text-slate-400 mt-0.5">{p.rateLabel}</p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setEditingPitch({ ...p, isNew: false })}
                      className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-bold inline-flex items-center gap-1.5 self-start sm:self-center"
                    >
                      <Edit3 className="w-3.5 h-3.5" /> Edit Pitch & Photo
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'facilities' && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
              <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold">Sports Facilities Directory Management</h2>
                  <p className="text-xs text-slate-500">
                    Manage information-only listings for Basketball, Table Tennis, Lawn Tennis, Swimming Pools, and Gyms.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setFacilityHoursInput('');
                    setFacilitySaveError('');
                    setEditingFacility({
                      isNew: true,
                      name: '',
                      category: 'basketball',
                      location: '',
                      operatingHours: '',
                      contactInfo: '',
                      usageFee: '',
                      equipment: [],
                      description: '',
                      isActive: true,
                      image: '',
                      imagePublicId: '',
                    });
                  }}
                  className="px-4 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 dark:bg-emerald-600 text-white text-xs font-bold inline-flex items-center gap-1.5"
                >
                  <Plus className="w-4 h-4" /> Add New Facility
                </button>
              </div>

              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {facilities.map((fac) => (
                  <div
                    key={fac.id}
                    className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-4">
                      <ImageWithFallback
                        src={fac.image}
                        alt={fac.name}
                        className="w-16 h-16 rounded-xl shrink-0"
                        fallbackLabel={fac.name}
                      />
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-bold text-sm">{fac.name}</h3>
                          <StatusBadge status={fac.isActive ? 'active' : 'inactive'} />
                        </div>
                        <p className="mt-0.5 inline-flex items-center gap-1.5 text-xs font-semibold capitalize text-teal-700 dark:text-emerald-400">
                          <FacilityCategoryIcon category={fac.category} className="h-3.5 w-3.5" />
                          {fac.category.replace('_', ' ')}
                        </p>
                        <p className="text-xs text-slate-500 mt-0.5">{fac.location}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 self-start sm:self-center">
                      <button
                        type="button"
                        onClick={() => {
                          setFacilitySaveError('');
                          setFacilityHoursInput(formatTimes12(fac.operatingHours));
                          setEditingFacility({ ...fac, isNew: false });
                        }}
                        className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold hover:bg-slate-50 dark:hover:bg-slate-800"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          try {
                            const result = await apiFetch(`/api/facilities/${encodeURIComponent(fac.id)}`, {
                              method: 'PATCH',
                              body: { isActive: !fac.isActive },
                            });
                            const updated = normalizeFacility(result);
                            setFacilities((previous) => previous.map((item) => item.id === updated.id ? updated : item));
                            showToast(`Facility ${updated.isActive ? 'activated' : 'deactivated'}.`, 'info');
                          } catch (error) {
                            showToast(`Could not update facility: ${error.message}`, 'error');
                          }
                        }}
                        className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold hover:bg-slate-50 dark:hover:bg-slate-800"
                      >
                        {fac.isActive ? 'Deactivate' : 'Activate'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setFacilityToDelete(fac)}
                        className="px-3.5 py-2 rounded-xl border border-rose-200 dark:border-rose-800 text-rose-600 dark:text-rose-400 text-xs font-bold hover:bg-rose-50 dark:hover:bg-rose-950/40"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'users' && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
              <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold">User Accounts & Role Permissions</h2>
                  <p className="text-xs text-slate-500">
                    Add new Staff members, suspend/reactivate accounts, assign protected roles, and delegate Pitch Management authorization.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setNewStaffForm({
                      name: '',
                      email: '',
                      password: '',
                      phone: '',
                      department: '',
                      canManagePitches: false,
                    });
                    setAddingStaffModal(true);
                  }}
                  className="px-4 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 dark:bg-emerald-600 text-white text-xs font-bold inline-flex items-center gap-1.5"
                >
                  <UserPlus className="w-4 h-4" /> Add New Staff Member
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 dark:bg-slate-800/70 text-slate-500 uppercase font-bold">
                    <tr>
                      <th className="px-4 py-3">User & Department</th>
                      <th className="px-4 py-3">Role</th>
                      <th className="px-4 py-3">Pitch Creation Auth</th>
                      <th className="px-4 py-3">Account Status</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {users.map((u) => (
                      <tr key={u.id}>
                        <td className="px-4 py-3.5">
                          <div className="font-bold text-slate-900 dark:text-white">{u.name}</div>
                          <div className="text-slate-500">{u.email}</div>
                          {u.department && (
                            <div className="text-[11px] text-slate-400 mt-0.5">{u.department}</div>
                          )}
                        </td>
                        <td className="px-4 py-3.5">
                          <select
                            value={u.role}
                            disabled={u.id === currentUser.id}
                            onChange={(e) => handleChangeUserRole(u.id, e.target.value)}
                            className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 capitalize disabled:opacity-50"
                          >
                            <option value="customer">Customer</option>
                            <option value="staff">Staff</option>
                            <option value="admin">Admin</option>
                          </select>
                        </td>
                        <td className="px-4 py-3.5">
                          {u.role === 'staff' ? (
                            <button
                              type="button"
                              onClick={() => handleTogglePitchManagerPermission(u.id)}
                              className={`px-2.5 py-1.5 rounded-lg font-semibold border ${
                                u.canManagePitches
                                  ? 'border-emerald-200 text-emerald-700 dark:border-emerald-800 dark:text-emerald-400'
                                  : 'border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-300'
                              }`}
                            >
                              {u.canManagePitches ? 'Authorized' : 'View Only'}
                            </button>
                          ) : (
                            <span className="text-slate-400">{u.role === 'admin' ? 'Full access' : '—'}</span>
                          )}
                        </td>
                        <td className="px-4 py-3.5">
                          <StatusBadge status={u.status} />
                        </td>
                        <td className="px-4 py-3.5 text-right">
                          <button
                            type="button"
                            disabled={u.id === currentUser.id}
                            onClick={() => handleToggleUserStatus(u.id)}
                            className={`px-3 py-1.5 rounded-lg font-semibold border transition ${
                              u.id === currentUser.id
                                ? 'opacity-40 cursor-not-allowed border-slate-200'
                                : u.status === 'active'
                                ? 'border-rose-200 text-rose-600 hover:bg-rose-50 dark:border-rose-800 dark:text-rose-400'
                                : 'border-emerald-200 text-emerald-700 hover:bg-emerald-50 dark:border-emerald-800 dark:text-emerald-400'
                            }`}
                          >
                            {u.status === 'active' ? 'Suspend' : 'Reactivate'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 'audit' && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
              <div className="p-5 border-b border-slate-200 dark:border-slate-800">
                <h2 className="text-lg font-bold">Immutable Booking Audit Logs</h2>
                <p className="text-xs text-slate-500">
                  Chronological record of all booking submissions, approvals, rejections, and cancellations.
                </p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 dark:bg-slate-800/70 text-slate-500 uppercase font-bold">
                    <tr>
                      <th className="px-4 py-3">Timestamp</th>
                      <th className="px-4 py-3">Booking</th>
                      <th className="px-4 py-3">Action</th>
                      <th className="px-4 py-3">Actor</th>
                      <th className="px-4 py-3">Transition</th>
                      <th className="px-4 py-3">Notes</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {auditLogs.map((log) => (
                      <tr key={log.id}>
                        <td className="px-4 py-3.5 tabular-nums text-slate-500">{log.timestamp}</td>
                        <td className="px-4 py-3.5 font-bold tabular-nums">{log.bookingId}</td>
                        <td className="px-4 py-3.5 font-bold">{log.action}</td>
                        <td className="px-4 py-3.5">
                          {log.actorName}{' '}
                          <span className="text-slate-400 capitalize">({log.actorRole})</span>
                        </td>
                        <td className="px-4 py-3.5 capitalize">
                          {log.previousStatus} → <strong>{log.newStatus}</strong>
                        </td>
                        <td className="px-4 py-3.5 text-slate-500 max-w-xs">{formatTimes12(log.notes)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>

      <ConfirmModal
        isOpen={Boolean(decisionModal)}
        title={`Confirm Booking ${decisionModal?.decision?.toUpperCase()}`}
        message={`Update booking ${decisionModal?.booking?.id} (${decisionModal?.booking?.customerName}) to "${decisionModal?.decision}"? This decision will be recorded in the audit log.`}
        confirmLabel={`Confirm ${decisionModal?.decision || ''}`}
        confirmVariant={decisionModal?.decision === 'approved' ? 'primary' : 'danger'}
        onConfirm={() => {
          onBookingDecision(
            decisionModal.booking.id,
            decisionModal.decision,
            decisionNote.trim()
          );
          setDecisionModal(null);
        }}
        onCancel={() => setDecisionModal(null)}
      >
        <div>
          <label className="block text-xs font-semibold mb-1.5">
            Administrative Decision Note (Optional)
          </label>
          <input
            type="text"
            value={decisionNote}
            onChange={(e) => setDecisionNote(e.target.value)}
            placeholder="Optional note for this decision"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
          />
        </div>
      </ConfirmModal>

      <ConfirmModal
        isOpen={Boolean(facilityToDelete)}
        title="Delete Sports Facility?"
        message={`Delete ${facilityToDelete?.name}? This action cannot be undone.`}
        confirmLabel="Delete Facility"
        confirmVariant="danger"
        onConfirm={handleDeleteFacility}
        onCancel={() => setFacilityToDelete(null)}
      />

      {editingPitch && (
        <PitchFormModal
          pitch={editingPitch}
          onClose={() => setEditingPitch(null)}
          onSave={handleSavePitch}
        />
      )}

      {addingStaffModal && (
        <ModalFrame
          titleId="new-staff-title"
          onClose={() => setAddingStaffModal(false)}
          panelClassName="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-xl border border-slate-200 bg-white p-4 shadow-2xl dark:border-slate-700 dark:bg-slate-900 sm:p-6"
        >
          <form
            onSubmit={handleCreateStaffAccount}
            className="space-y-4"
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 id="new-staff-title" className="text-lg font-bold text-slate-900 dark:text-white">
                  Add New Staff Member
                </h3>
                <p className="text-xs text-slate-500">
                  Create an institutional Staff account (public registration is restricted to Customers).
                </p>
              </div>
              <button type="button" aria-label="Close new staff form" onClick={() => setAddingStaffModal(false)}>
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Full Name *</label>
              <input
                type="text"
                value={newStaffForm.name}
                onChange={(e) => setNewStaffForm({ ...newStaffForm, name: e.target.value })}
                placeholder="Enter full name"
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Official Email Address *</label>
              <input
                type="email"
                value={newStaffForm.email}
                onChange={(e) => setNewStaffForm({ ...newStaffForm, email: e.target.value })}
                placeholder="Enter official email address"
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Temporary Password (Optional)</label>
              <div className="relative">
                <input
                  type={showStaffPassword ? 'text' : 'password'}
                  minLength={6}
                  value={newStaffForm.password}
                  onChange={(e) => setNewStaffForm({ ...newStaffForm, password: e.target.value })}
                  autoComplete="new-password"
                  className="w-full px-3.5 py-2.5 pr-11 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowStaffPassword((visible) => !visible)}
                  aria-label={showStaffPassword ? 'Hide temporary password' : 'Show temporary password'}
                  aria-pressed={showStaffPassword}
                  className="absolute inset-y-0 right-0 flex items-center px-3 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                >
                  {showStaffPassword
                    ? <EyeOff className="w-4 h-4" aria-hidden="true" />
                    : <Eye className="w-4 h-4" aria-hidden="true" />}
                </button>
              </div>
              <p className="text-[11px] text-slate-500 mt-1">Leave blank to use the server-generated temporary password.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Phone Number</label>
                <input
                  type="tel"
                  value={newStaffForm.phone}
                  onChange={(e) => setNewStaffForm({ ...newStaffForm, phone: e.target.value })}
                  placeholder="Enter phone number"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Unit / Department</label>
                <input
                  type="text"
                  value={newStaffForm.department}
                  onChange={(e) =>
                    setNewStaffForm({ ...newStaffForm, department: e.target.value })
                  }
                  placeholder="Enter unit or department"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
                />
              </div>
            </div>

            <label className="flex items-start gap-3 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={newStaffForm.canManagePitches}
                onChange={(e) =>
                  setNewStaffForm({ ...newStaffForm, canManagePitches: e.target.checked })
                }
                className="mt-0.5 rounded border-slate-300 text-teal-700 focus:ring-teal-600"
              />
              <div className="text-xs">
                <span className="font-bold text-slate-900 dark:text-white block">
                  Authorize Football Pitch Management
                </span>
                <span className="text-slate-500 dark:text-slate-400">
                  Allows this staff member to add new pitches, upload pitch photos to Cloudinary, and update pitch statuses. Booking approvals remain Admin-only.
                </span>
              </div>
            </label>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setAddingStaffModal(false)}
                className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 dark:bg-emerald-600 text-white text-xs font-bold"
              >
                Create Staff Account
              </button>
            </div>
          </form>
        </ModalFrame>
      )}

      {editingFacility && (
        <ModalFrame
          titleId="facility-form-title"
          onClose={() => setEditingFacility(null)}
          panelClassName="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl border border-slate-200 bg-white p-4 shadow-2xl dark:border-slate-700 dark:bg-slate-900 sm:p-6"
        >
          <form
            onSubmit={handleSaveFacility}
            className="space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 id="facility-form-title" className="text-lg font-bold">
                {editingFacility.isNew ? 'Add Sports Facility' : 'Edit Sports Facility'}
              </h3>
              <button type="button" aria-label="Close facility form" onClick={() => setEditingFacility(null)}>
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>

            <div>
              <label htmlFor="facility-name" className="block text-xs font-semibold mb-1">Facility Name *</label>
              <input
                id="facility-name"
                type="text"
                value={editingFacility.name}
                onChange={(e) => setEditingFacility({ ...editingFacility, name: e.target.value })}
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
              />
            </div>

            <div>
              <label htmlFor="facility-category" className="mb-1 inline-flex items-center gap-1.5 text-xs font-semibold">
                <FacilityCategoryIcon category={editingFacility.category} className="h-3.5 w-3.5" />
                Sport Category *
              </label>
              <select
                id="facility-category"
                value={editingFacility.category}
                onChange={(e) =>
                  setEditingFacility({ ...editingFacility, category: e.target.value })
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
              >
                <option value="basketball">Basketball Courts</option>
                <option value="table_tennis">Table Tennis</option>
                <option value="lawn_tennis">Lawn Tennis Courts</option>
                <option value="swimming_pool">Swimming Pools</option>
                <option value="gym">Gyms</option>
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="facility-form-location" className="block text-xs font-semibold mb-1">Location *</label>
                <input
                  id="facility-form-location"
                  type="text"
                  value={editingFacility.location}
                  onChange={(e) =>
                    setEditingFacility({ ...editingFacility, location: e.target.value })
                  }
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
                />
              </div>
              <div>
                <label htmlFor="facility-hours" className="block text-xs font-semibold mb-1">Operating Hours *</label>
                <input
                  id="facility-hours"
                  type="text"
                  value={facilityHoursInput}
                  onChange={(e) => setFacilityHoursInput(e.target.value)}
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
                />
                <p className="mt-1 text-[11px] text-slate-500">Enter hours using AM/PM; saved values remain in the existing 24-hour format.</p>
              </div>
            </div>

            <div>
              <label htmlFor="facility-usage" className="block text-xs font-semibold mb-1">Contact & Usage Fee Info</label>
              <input
                id="facility-usage"
                type="text"
                value={editingFacility.usageFee}
                onChange={(e) =>
                  setEditingFacility({ ...editingFacility, usageFee: e.target.value })
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
              />
            </div>

            <CloudinaryImageUploader
              folder="facilities"
              currentImage={editingFacility.image}
              currentPublicId={editingFacility.imagePublicId}
              onUploaded={({ imageUrl, imagePublicId }) =>
                setEditingFacility({
                  ...editingFacility,
                  image: imageUrl,
                  imagePublicId,
                })
              }
            />

            <div>
              <label htmlFor="facility-description" className="block text-xs font-semibold mb-1">Description *</label>
              <textarea
                id="facility-description"
                rows={3}
                value={editingFacility.description}
                onChange={(e) =>
                  setEditingFacility({ ...editingFacility, description: e.target.value })
                }
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
              />
            </div>

            {facilitySaveError && (
              <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300">
                {facilitySaveError}
              </div>
            )}

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingFacility(null)}
                className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-teal-700 dark:bg-emerald-600 text-white text-xs font-bold"
              >
                Save Facility
              </button>
            </div>
          </form>
        </ModalFrame>
      )}
    </div>
  );
}

// ============================================================================
// 12. DETAIL MODALS & INSTITUTIONAL FOOTER
// ============================================================================
