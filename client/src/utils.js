export const normalizeUser = (user) => ({
  id: String(user?._id ?? user?.id ?? ''),
  name: user?.fullName ?? user?.name ?? '',
  email: user?.email ?? '',
  phone: user?.phone ?? '',
  department: user?.department ?? '',
  role: user?.role ?? 'customer',
  canManagePitches: Boolean(user?.canManagePitches),
  status: user?.accountStatus ?? user?.status ?? 'active',
  joinedAt: String(user?.createdAt ?? user?.joinedAt ?? '').slice(0, 10),
});

export const getEntityId = (value) => {
  if (value && typeof value === 'object') return String(value._id ?? value.id ?? '');
  return String(value ?? '');
};

export const normalizePitch = (pitch) => ({
  ...pitch,
  id: getEntityId(pitch),
  surface: pitch.surfaceType ?? pitch.surface ?? '',
  capacity: pitch.capacity ?? pitch.surfaceType ?? 'Football Pitch',
  rateLabel: pitch.pricingNote ?? pitch.rateLabel ?? '',
  image: pitch.imageUrl ?? pitch.image ?? '',
});

export const normalizeFacility = (facility) => ({
  ...facility,
  id: getEntityId(facility),
  usageFee: facility.feeInfo ?? facility.usageFee ?? '',
  image: facility.imageUrl ?? facility.image ?? '',
  equipment: Array.isArray(facility.equipment) ? facility.equipment : [],
});

export const normalizeBooking = (booking) => {
  const customer = booking.customerId && typeof booking.customerId === 'object'
    ? booking.customerId
    : null;
  return {
    ...booking,
    id: getEntityId(booking),
    pitchId: getEntityId(booking.pitchId),
    customerId: getEntityId(booking.customerId),
    customerName: customer?.fullName ?? booking.customerName ?? '',
    customerEmail: customer?.email ?? booking.customerEmail ?? '',
    contactPhone: booking.contactPhone ?? customer?.phone ?? '',
    date: booking.bookingDate ?? booking.date ?? '',
    startHour: Number(booking.startHour),
    endHour: Number(booking.endHour),
    createdAt: booking.createdAt
      ? new Date(booking.createdAt).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short', hour12: true })
      : formatTimes12(booking.createdAt ?? ''),
  };
};

export const normalizeAuditLog = (log) => ({
  ...log,
  id: getEntityId(log),
  previousStatus: log.previousStatus ?? '—',
  timestamp: log.createdAt
    ? new Date(log.createdAt).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short', hour12: true })
    : formatTimes12(log.timestamp ?? ''),
});

export const TODAY_STR = new Date().toISOString().split('T')[0];

const getFutureDate = (daysAhead) => {
  const date = new Date();
  date.setDate(date.getDate() + daysAhead);
  return date.toISOString().split('T')[0];
};

export const TOMORROW_STR = getFutureDate(1);

export const FACILITY_CATEGORIES = [
  { id: 'all', label: 'All Facilities' },
  { id: 'basketball', label: 'Basketball Courts' },
  { id: 'table_tennis', label: 'Table Tennis' },
  { id: 'lawn_tennis', label: 'Lawn Tennis Courts' },
  { id: 'swimming_pool', label: 'Swimming Pools' },
  { id: 'gym', label: 'Gyms' },
];

export const OPERATING_HOURS = [7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20];
export const formatHour12 = (hour) => {
  const hourOfDay = ((Number(hour) % 24) + 24) % 24;
  const period = hourOfDay < 12 ? 'AM' : 'PM';
  return `${hourOfDay % 12 || 12}:00 ${period}`;
};

export const formatTimeRange12 = (startHour, endHour) =>
  `${formatHour12(startHour)} – ${formatHour12(endHour)}`;

export const formatTimes12 = (value) =>
  String(value ?? '').replace(/\b(\d{1,2}):([0-5]\d)\s*(AM|PM)?\b/gi, (match, hourText, minute, suffix) => {
    let hour = Number(hourText);
    if (hour > 23) return match;
    if (suffix) hour = (hour % 12) + (suffix.toUpperCase() === 'PM' ? 12 : 0);
    return `${hour % 12 || 12}:${minute} ${hour < 12 ? 'AM' : 'PM'}`;
  });

export const formatTimes24 = (value) =>
  String(value ?? '').replace(/\b(\d{1,2}):([0-5]\d)\s*(AM|PM)\b/gi, (match, hourText, minute, suffix) => {
    const hour = (Number(hourText) % 12) + (suffix.toUpperCase() === 'PM' ? 12 : 0);
    return `${String(hour).padStart(2, '0')}:${minute}`;
  });
