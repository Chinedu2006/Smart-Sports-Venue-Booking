import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { apiFetch, AUTH_TOKEN_KEY } from '../api/client.js';
import {
  normalizeAuditLog,
  normalizeBooking,
  normalizeFacility,
  normalizePitch,
  normalizeUser,
} from '../utils.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem(AUTH_TOKEN_KEY));
  const [theme, setTheme] = useState('light');
  const [route, setRoute] = useState('home');
  const [selectedPitchId, setSelectedPitchId] = useState(null);
  const [pitches, setPitches] = useState([]);
  const [facilities, setFacilities] = useState([]);
  const [availabilityBookings, setAvailabilityBookings] = useState([]);
  const [roleBookings, setRoleBookings] = useState([]);
  const [users, setUsers] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [toast, setToast] = useState(null);
  const [inspectedPitch, setInspectedPitch] = useState(null);
  const [inspectedFacility, setInspectedFacility] = useState(null);

  const bookings = useMemo(() => {
    const merged = new Map(availabilityBookings.map((booking) => [booking.id, booking]));
    roleBookings.forEach((booking) => merged.set(booking.id, booking));
    return [...merged.values()];
  }, [availabilityBookings, roleBookings]);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
    window.setTimeout(() => setToast(null), 4000);
  }, []);

  const refreshAvailability = useCallback(async () => {
    const slots = await apiFetch('/api/bookings/availability');
    setAvailabilityBookings(slots.map(normalizeBooking));
  }, []);

  const loadPublicData = useCallback(async () => {
    const requests = [
      apiFetch('/api/pitches'),
      apiFetch('/api/facilities'),
      apiFetch('/api/bookings/availability'),
    ];
    const results = await Promise.allSettled(requests);
    const errors = [];
    if (results[0].status === 'fulfilled') {
      setPitches(results[0].value.map(normalizePitch));
    } else {
      errors.push(`Pitches: ${results[0].reason.message}`);
    }
    if (results[1].status === 'fulfilled') {
      setFacilities(results[1].value.map(normalizeFacility));
    } else {
      errors.push(`Facilities: ${results[1].reason.message}`);
    }
    if (results[2].status === 'fulfilled') {
      setAvailabilityBookings(results[2].value.map(normalizeBooking));
    } else {
      errors.push(`Booking availability: ${results[2].reason.message}`);
    }
    if (errors.length) showToast(errors.join(' '), 'error');
  }, [showToast]);

  const loadAuthenticatedData = useCallback(async (authenticatedUser) => {
    const jobs = [['Bookings', () => apiFetch('/api/bookings')]];
    if (authenticatedUser.role === 'admin') {
      jobs.push(
        ['Users', () => apiFetch('/api/admin/users')],
        ['Audit logs', () => apiFetch('/api/admin/audit-logs')]
      );
    }

    const results = await Promise.allSettled(jobs.map(([, request]) => request()));
    const errors = [];
    results.forEach((result, index) => {
      if (result.status === 'rejected') {
        errors.push(`${jobs[index][0]}: ${result.reason.message}`);
      } else if (index === 0) {
        setRoleBookings(result.value.map(normalizeBooking));
      } else if (jobs[index][0] === 'Users') {
        setUsers(result.value.map(normalizeUser));
      } else if (jobs[index][0] === 'Audit logs') {
        setAuditLogs(result.value.map(normalizeAuditLog));
      }
    });
    if (errors.length) showToast(errors.join(' '), 'error');
  }, [showToast]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      loadPublicData().catch((error) => showToast(`Could not load public data: ${error.message}`, 'error'));
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loadPublicData, showToast]);

  useEffect(() => {
    let active = true;
    if (!localStorage.getItem(AUTH_TOKEN_KEY)) return () => { active = false; };

    const restoreSession = async () => {
      try {
        const result = await apiFetch('/api/auth/me');
        if (!active) return;
        const restoredUser = normalizeUser(result.user);
        setUser(restoredUser);
        await loadAuthenticatedData(restoredUser);
      } catch (error) {
        if (!active) return;
        if (error.status === 401 || error.status === 403) {
          localStorage.removeItem(AUTH_TOKEN_KEY);
          setToken(null);
        }
        showToast(`Could not restore your session: ${error.message}`, 'error');
      }
    };

    restoreSession();
    return () => { active = false; };
  }, [loadAuthenticatedData, showToast]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  const navigate = useCallback((nextRoute, pitchId = null) => {
    if (pitchId) setSelectedPitchId(pitchId);

    if (nextRoute === 'dashboard' && (!user || user.role !== 'customer')) {
      showToast('Please log in with a Customer account to access the Customer Dashboard.', 'error');
      setRoute('login');
      return;
    }
    if (nextRoute === 'staff' && (!user || user.role !== 'staff')) {
      showToast('Restricted Area: Authorized Staff credentials required.', 'error');
      setRoute('login');
      return;
    }
    if (nextRoute === 'admin' && (!user || user.role !== 'admin')) {
      showToast('Restricted Area: Authorized Administrator credentials required.', 'error');
      setRoute('login');
      return;
    }
    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [showToast, user]);

  const handleAuthenticate = useCallback(async (mode, credentials) => {
    const result = await apiFetch(`/api/auth/${mode}`, { method: 'POST', body: credentials });
    localStorage.setItem(AUTH_TOKEN_KEY, result.token);
    setToken(result.token);
    const authenticatedUser = normalizeUser(result.user);
    setUser(authenticatedUser);
    setRoute(authenticatedUser.role === 'admin' ? 'admin' : authenticatedUser.role === 'staff' ? 'staff' : 'dashboard');
    showToast(mode === 'login' ? `Welcome back, ${authenticatedUser.name}!` : 'Customer account registered successfully!', 'success');
    await loadAuthenticatedData(authenticatedUser);
    return authenticatedUser;
  }, [loadAuthenticatedData, showToast]);

  const handleLogout = useCallback(() => {
    localStorage.removeItem(AUTH_TOKEN_KEY);
    setToken(null);
    setUser(null);
    setUsers([]);
    setRoleBookings([]);
    setAuditLogs([]);
    setRoute('home');
    showToast('You have been logged out.', 'info');
    refreshAvailability().catch((error) => showToast(`Could not refresh availability: ${error.message}`, 'error'));
  }, [refreshAvailability, showToast]);

  const handleCreateBooking = useCallback(async ({ pitchId, date, startHour, endHour, contactPhone, purpose }) => {
    if (!user || user.role !== 'customer') {
      return { ok: false, error: 'You must be logged in as a Customer to request a pitch.' };
    }
    try {
      const result = await apiFetch('/api/bookings', {
        method: 'POST',
        body: { pitchId, bookingDate: date, startHour, endHour, contactPhone, purpose },
      });
      const booking = normalizeBooking(result);
      setRoleBookings((previous) => [booking, ...previous.filter((item) => item.id !== booking.id)]);
      showToast('Booking request submitted! Status is Pending Administrator review.', 'success');
      refreshAvailability().catch((error) => showToast(`Could not refresh availability: ${error.message}`, 'error'));
      return { ok: true, booking };
    } catch (error) {
      const message = error.status === 409
        ? `Slot unavailable: ${error.message.replace(/^Slot unavailable:\s*/i, '')}`
        : error.message;
      return { ok: false, error: message };
    }
  }, [refreshAvailability, showToast, user]);

  const handleCustomerCancelBooking = useCallback(async (bookingId) => {
    try {
      const result = await apiFetch(`/api/bookings/${encodeURIComponent(bookingId)}/cancel`, { method: 'PATCH' });
      const booking = normalizeBooking(result);
      setRoleBookings((previous) => previous.map((item) => item.id === booking.id ? booking : item));
      showToast(`Booking ${bookingId} has been cancelled.`, 'info');
      refreshAvailability().catch((error) => showToast(`Could not refresh availability: ${error.message}`, 'error'));
    } catch (error) {
      showToast(`Could not cancel booking: ${error.message}`, 'error');
    }
  }, [refreshAvailability, showToast]);

  const handleAdminBookingDecision = useCallback(async (bookingId, decision, adminNotes = '') => {
    try {
      const result = await apiFetch(`/api/bookings/${encodeURIComponent(bookingId)}/decision`, {
        method: 'PATCH',
        body: { decision, adminNotes },
      });
      const booking = normalizeBooking(result);
      setRoleBookings((previous) => previous.map((item) => item.id === booking.id ? booking : item));
      const logs = await apiFetch('/api/admin/audit-logs');
      setAuditLogs(logs.map(normalizeAuditLog));
      showToast(`Booking ${bookingId} marked as ${decision.toUpperCase()}.`, 'success');
      refreshAvailability().catch((error) => showToast(`Could not refresh availability: ${error.message}`, 'error'));
    } catch (error) {
      showToast(`Could not update booking: ${error.message}`, 'error');
    }
  }, [refreshAvailability, showToast]);

  const handleSavePitch = useCallback(async (pitch) => {
    const { isNew, ...form } = pitch;
    const payload = {
      code: form.code,
      name: form.name,
      location: form.location,
      surfaceType: form.surface,
      description: form.description,
      pricingNote: form.rateLabel,
      status: form.status,
      imageUrl: form.image,
      imagePublicId: form.imagePublicId,
    };
    try {
      const result = await apiFetch(
        isNew ? '/api/pitches' : `/api/pitches/${encodeURIComponent(form.id)}`,
        { method: isNew ? 'POST' : 'PATCH', body: payload }
      );
      const savedPitch = normalizePitch(result);
      setPitches((previous) => isNew
        ? [...previous, savedPitch]
        : previous.map((item) => item.id === savedPitch.id ? savedPitch : item));
      showToast(`${savedPitch.name} ${isNew ? 'added' : 'updated'} successfully.`, 'success');
      return true;
    } catch (error) {
      showToast(`Could not save pitch: ${error.message}`, 'error');
      return error.message;
    }
  }, [showToast]);

  const handleProfileUpdate = useCallback(async (profile) => {
    const result = await apiFetch('/api/auth/profile', { method: 'PATCH', body: profile });
    const updatedUser = normalizeUser(result.user);
    setUser(updatedUser);
    setUsers((previous) => previous.map((item) => item.id === updatedUser.id ? updatedUser : item));
    showToast('Profile information updated.', 'success');
  }, [showToast]);

  const value = {
    user,
    setUser,
    token,
    theme,
    setTheme,
    route,
    setRoute,
    selectedPitchId,
    setSelectedPitchId,
    pitches,
    setPitches,
    facilities,
    setFacilities,
    bookings,
    roleBookings,
    setRoleBookings,
    users,
    setUsers,
    auditLogs,
    setAuditLogs,
    toast,
    setToast,
    inspectedPitch,
    setInspectedPitch,
    inspectedFacility,
    setInspectedFacility,
    showToast,
    navigate,
    refreshAvailability,
    loadPublicData,
    loadAuthenticatedData,
    handleAuthenticate,
    handleLogout,
    handleCreateBooking,
    handleCustomerCancelBooking,
    handleAdminBookingDecision,
    handleSavePitch,
    handleProfileUpdate,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// The context hook is intentionally exported alongside its provider.
// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider.');
  return context;
}
