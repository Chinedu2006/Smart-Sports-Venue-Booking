import { useEffect, useRef, useState } from 'react';
import { Clock, CheckCircle2, XCircle, AlertCircle, Ban, X, Upload, AlertTriangle } from 'lucide-react';
import { apiFetch } from '../api/client.js';
import { formatTimes12, TODAY_STR } from '../utils.js';
import FacilityCategoryIcon from './FacilityCategoryIcon.jsx';

export const FrancoLogo = ({ size = 'md' }) => {
  const dims = size === 'sm' ? 'w-8 h-8' : 'w-10 h-10';
  return (
    <div className="flex items-center gap-3 select-none">
      <img
        src="/unn-logo.png"
        alt="University of Nigeria, Nsukka"
        className={`${dims} object-contain rounded-full bg-white p-0.5 shadow-sm`}
      />
      <div className="leading-tight">
        <span className="block text-base font-bold tracking-tight text-slate-900 dark:text-white sm:text-lg">
          FRANCO <span className="text-teal-700 dark:text-emerald-400">SPORTS</span>
        </span>
        <span className="text-[10px] uppercase tracking-widest font-semibold text-slate-500 dark:text-slate-400 block">
          University of Nigeria, Nsukka
        </span>
      </div>
    </div>
  );
};

export const StatusBadge = ({ status }) => {
  const normalized = (status || '').toLowerCase();
  const styles = {
    pending:
      'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30',
    maintenance:
      'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30',
    approved:
      'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30',
    active:
      'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30',
    rejected:
      'bg-rose-50 text-rose-800 border-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/30',
    suspended:
      'bg-rose-50 text-rose-800 border-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/30',
    cancelled:
      'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
    inactive:
      'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
  };

  const icons = {
    pending: <Clock className="w-3.5 h-3.5" />,
    maintenance: <AlertTriangle className="w-3.5 h-3.5" />,
    approved: <CheckCircle2 className="w-3.5 h-3.5" />,
    active: <CheckCircle2 className="w-3.5 h-3.5" />,
    rejected: <XCircle className="w-3.5 h-3.5" />,
    suspended: <Ban className="w-3.5 h-3.5" />,
    cancelled: <Ban className="w-3.5 h-3.5" />,
    inactive: <Ban className="w-3.5 h-3.5" />,
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border capitalize ${
        styles[normalized] || styles.inactive
      }`}
    >
      {icons[normalized] && <span aria-hidden="true">{icons[normalized]}</span>}
      {status}
    </span>
  );
};

export const ModalFrame = ({ titleId, onClose, panelClassName, children }) => {
  const panelRef = useRef(null);
  const closeRef = useRef(onClose);

  useEffect(() => {
    closeRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    const panel = panelRef.current;
    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const focusable = () => panel?.querySelectorAll(
      'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
    );
    const first = focusable()?.[0];
    (first || panel)?.focus();

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeRef.current?.();
        return;
      }
      if (event.key !== 'Tab') return;
      const items = [...(focusable() || [])];
      if (!items.length) {
        event.preventDefault();
        panel?.focus();
        return;
      }
      const firstItem = items[0];
      const lastItem = items[items.length - 1];
      if (event.shiftKey && document.activeElement === firstItem) {
        event.preventDefault();
        lastItem.focus();
      } else if (!event.shiftKey && document.activeElement === lastItem) {
        event.preventDefault();
        firstItem.focus();
      }
    };
    panel?.addEventListener('keydown', handleKeyDown);
    return () => {
      panel?.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
      if (previousFocus instanceof HTMLElement) previousFocus.focus();
    };
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-3 sm:p-4">
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className={panelClassName}
      >
        {children}
      </div>
    </div>
  );
};

export const ImageWithFallback = ({ src, alt, className = '', fallbackLabel = 'Franco Sports' }) => {
  const [failedSrc, setFailedSrc] = useState(null);

  if (!src || failedSrc === src) {
    return (
      <div
        role="img"
        aria-label={`${alt || fallbackLabel}. Image unavailable.`}
        className={`flex flex-col items-center justify-center bg-[#153d2d] p-4 text-white/85 ${className}`}
      >
        <span className="text-xs font-semibold text-center">{fallbackLabel}</span>
        <span className="mt-1 text-[11px] text-white/70">Image unavailable</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      onError={() => setFailedSrc(src)}
      className={`object-cover ${className}`}
    />
  );
};

export const ConfirmModal = ({ isOpen, title, message, confirmLabel, confirmVariant = 'danger', onConfirm, onCancel, children }) => {
  if (!isOpen) return null;
  const btnColors =
    confirmVariant === 'danger'
      ? 'bg-rose-600 hover:bg-rose-700 text-white'
      : 'bg-teal-700 hover:bg-teal-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white';

  return (
    <ModalFrame
      titleId="confirm-modal-title"
      onClose={onCancel}
      panelClassName="w-full max-w-md rounded-xl border border-slate-200 bg-white p-5 shadow-2xl dark:border-slate-700 dark:bg-slate-900 sm:p-6"
    >
        <h3 id="confirm-modal-title" className="text-lg font-bold text-slate-900 dark:text-white">{title}</h3>
        <p className="text-sm text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">{message}</p>
        {children && <div className="mt-4">{children}</div>}
        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2.5 rounded-xl text-sm font-medium border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`px-4 py-2.5 rounded-xl text-sm font-semibold shadow-sm transition ${btnColors}`}
          >
            {confirmLabel}
          </button>
        </div>
    </ModalFrame>
  );
};

// Reusable uploader for the existing Express image-upload route.
export const CloudinaryImageUploader = ({ folder = 'facilities', currentImage, currentPublicId, onUploaded }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [localFileName, setLocalFileName] = useState('');

  const processLocalFile = async (file) => {
    setUploadError('');
    if (!file) return;

    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      setUploadError('Invalid file format. Please upload a JPEG, PNG, or WebP image.');
      return;
    }

    const maxBytes = 5 * 1024 * 1024; // 5 MB limit
    if (file.size > maxBytes) {
      setUploadError('File exceeds the 5MB maximum upload limit.');
      return;
    }

    setLocalFileName(file.name);
    setUploading(true);

    const formData = new FormData();
    formData.append('image', file);
    formData.append('folder', folder);
    try {
      const result = await apiFetch('/api/upload', { method: 'POST', body: formData });
      onUploaded({
        imageUrl: result.imageUrl,
        imagePublicId: result.imagePublicId,
      });
    } catch (error) {
      setUploadError(error.message || 'Image upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer?.files?.[0];
    processLocalFile(file);
  };

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between">
        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
          Pitch Photo
        </label>
        <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-sky-50 text-sky-700 border border-sky-200 dark:bg-sky-500/15 dark:text-sky-300 dark:border-sky-500/30">
          Express upload route
        </span>
      </div>

      {currentImage && (
        <div className="relative rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800">
          <ImageWithFallback
            src={currentImage}
            alt="Preview"
            className="w-full h-36 object-cover"
            fallbackLabel="Cloudinary Media Preview"
          />
          <div className="px-3 py-2 bg-slate-900/90 text-slate-200 text-[11px] flex items-center justify-between gap-2">
            <span className="truncate font-mono text-[10px] text-emerald-300">
              {currentPublicId ? `public_id: ${currentPublicId}` : 'Cloudinary ID is not available'}
            </span>
            {localFileName && (
              <span className="text-[10px] text-slate-400 shrink-0 truncate max-w-[130px]">
                {localFileName}
              </span>
            )}
          </div>
        </div>
      )}

      <label
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={`flex min-h-28 flex-col items-center justify-center rounded-lg border-2 border-dashed p-4 text-center transition focus-within:ring-2 focus-within:ring-teal-700 ${
          isDragging
            ? 'border-teal-600 bg-teal-50/70 dark:border-emerald-400 dark:bg-emerald-500/10'
            : 'border-slate-300 dark:border-slate-700 hover:border-teal-600 dark:hover:border-emerald-500 bg-slate-50/70 dark:bg-slate-800/40'
        }`}
      >
        <input
          id={`image-upload-${folder}`}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          aria-label="Choose an image to upload"
          className="sr-only"
          onChange={(e) => {
            const file = e.target.files?.[0];
            e.target.value = '';
            processLocalFile(file);
          }}
        />
        <Upload className="w-5 h-5 text-teal-700 dark:text-emerald-400 mb-1.5" />
        <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
          Choose photo from device or drag & drop here
        </span>
        <span className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
          JPEG, PNG, or WebP up to 5MB
        </span>
      </label>

      {uploading && (
        <div className="space-y-1" role="status" aria-live="polite">
          <div className="flex justify-between text-[11px] font-semibold text-teal-700 dark:text-emerald-400">
            <span>Uploading to Cloudinary...</span>
          </div>
          <progress aria-label="Image upload in progress" className="h-1.5 w-full accent-teal-700" />
        </div>
      )}

      {uploadError && (
        <div role="alert" className="p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs font-semibold flex items-center gap-1.5">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{uploadError}</span>
        </div>
      )}
    </div>
  );
};

// Reusable Modal for Adding or Editing Football Pitches (Accessible to Admins & Authorized Pitch Managers)
export const PitchFormModal = ({ pitch, onClose, onSave }) => {
  const [formData, setFormData] = useState({ ...pitch });
  const [saveError, setSaveError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaveError('');
    try {
      const result = await onSave(formData);
      if (typeof result === 'string') setSaveError(result);
    } catch (error) {
      setSaveError(error.message);
    }
  };

  return (
    <ModalFrame
      titleId="pitch-form-title"
      onClose={onClose}
      panelClassName="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl border border-slate-200 bg-white p-5 shadow-2xl dark:border-slate-700 dark:bg-slate-900 sm:p-6"
    >
      <form
        onSubmit={handleSubmit}
        className="space-y-4"
      >
        <div className="flex items-center justify-between">
          <div>
            <h3 id="pitch-form-title" className="text-lg font-bold text-slate-900 dark:text-white">
              {formData.isNew ? 'Add New Football Pitch' : `Edit ${formData.name}`}
            </h3>
            <p className="text-xs text-slate-500">
              Configure pitch details, operational availability, and Cloudinary photo.
            </p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close pitch form">
            <X className="w-5 h-5 text-slate-400" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor="pitch-code" className="block text-xs font-semibold mb-1">Pitch Code *</label>
            <input
              id="pitch-code"
              type="text"
              value={formData.code}
              onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
              placeholder="e.g., PITCH-I"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
              required
            />
          </div>
          <div>
            <label htmlFor="pitch-name" className="block text-xs font-semibold mb-1">Pitch Name *</label>
            <input
              id="pitch-name"
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="e.g., Pitch I"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
              required
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor="pitch-status" className="block text-xs font-semibold mb-1">Operational Status *</label>
            <select
              id="pitch-status"
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
            >
              <option value="active">Active (Open for Online Booking)</option>
              <option value="maintenance">Maintenance (Bookings Blocked)</option>
              <option value="inactive">Inactive (Offline)</option>
            </select>
          </div>
          <div>
            <label htmlFor="pitch-capacity" className="block text-xs font-semibold mb-1">Pitch Capacity / Format *</label>
            <input
              id="pitch-capacity"
              type="text"
              value={formData.capacity}
              onChange={(e) => setFormData({ ...formData, capacity: e.target.value })}
              placeholder="e.g., 11-a-side Full Pitch"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
              required
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor="pitch-surface" className="block text-xs font-semibold mb-1">Turf / Surface Type *</label>
            <input
              id="pitch-surface"
              type="text"
              value={formData.surface}
              onChange={(e) => setFormData({ ...formData, surface: e.target.value })}
              placeholder="e.g., FIFA Synthetic Turf"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
              required
            />
          </div>
          <div>
            <label htmlFor="pitch-location" className="block text-xs font-semibold mb-1">Campus Location Label *</label>
            <input
              id="pitch-location"
              type="text"
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              placeholder="e.g., North Stadium Complex"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
              required
            />
          </div>
        </div>

        <div>
          <label htmlFor="pitch-rate-label" className="block text-xs font-semibold mb-1">Pricing / Usage Policy Label</label>
          <input
            id="pitch-rate-label"
            type="text"
            value={formData.rateLabel}
            onChange={(e) => setFormData({ ...formData, rateLabel: e.target.value })}
            placeholder="Enter the approved usage policy"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
          />
        </div>

        <CloudinaryImageUploader
          folder="pitches"
          currentImage={formData.image}
          currentPublicId={formData.imagePublicId}
          onUploaded={({ imageUrl, imagePublicId }) =>
            setFormData({ ...formData, image: imageUrl, imagePublicId })
          }
        />

        <div>
          <label htmlFor="pitch-description" className="block text-xs font-semibold mb-1">Description *</label>
          <textarea
            id="pitch-description"
            rows={3}
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            placeholder="Describe pitch lighting, surface quality, and permitted match formats..."
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
            required
          />
        </div>

        {saveError && (
          <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300">
            {saveError}
          </div>
        )}

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 dark:bg-emerald-600 text-white text-xs font-bold"
          >
            {formData.isNew ? 'Create Football Pitch' : 'Save Pitch Changes'}
          </button>
        </div>
      </form>
    </ModalFrame>
  );
};

// ============================================================================

export function PitchDetailModal({ pitch, bookings, onClose, onBook }) {
  const upcoming = bookings.filter(
    (b) =>
      b.pitchId === pitch.id &&
      b.date >= TODAY_STR &&
      (b.status === 'approved' || b.status === 'pending')
  );

  return (
    <ModalFrame titleId="pitch-detail-title" onClose={onClose} panelClassName="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900">
        <div className="relative h-56">
          <ImageWithFallback
            src={pitch.image}
            alt={pitch.name}
            className="w-full h-full"
            fallbackLabel={pitch.name}
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close pitch details"
            className="absolute top-4 right-4 p-2 rounded-full bg-slate-950/70 text-white hover:bg-slate-950"
          >
            <X className="w-4 h-4" />
          </button>
          <div className="absolute bottom-4 left-4">
            <StatusBadge status={pitch.status} />
          </div>
        </div>

        <div className="p-6 space-y-4">
          <div>
            <h3 id="pitch-detail-title" className="text-2xl font-extrabold text-slate-900 dark:text-white">{pitch.name}</h3>
            <p className="text-xs font-semibold text-teal-700 dark:text-emerald-400 mt-0.5">
              {pitch.surface} • {pitch.capacity}
            </p>
          </div>

          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            {pitch.description}
          </p>

          <div className="bg-slate-50 dark:bg-slate-800/60 rounded-2xl p-4 space-y-2 text-xs">
            <div>
              <strong>Location:</strong> {pitch.location}
            </div>
            <div>
              <strong>Fee Policy:</strong> {pitch.rateLabel}
            </div>
            <div>
              <strong>Scheduled Slots:</strong> {upcoming.length} upcoming Pending/Approved booking(s)
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold"
            >
              Close
            </button>
            {pitch.status === 'active' && (
              <button
                type="button"
                onClick={() => onBook(pitch.id)}
                className="px-5 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 dark:bg-emerald-600 text-white text-xs font-bold"
              >
                Book {pitch.name} Now
              </button>
            )}
          </div>
        </div>
    </ModalFrame>
  );
}

export function FacilityDetailModal({ facility, onClose }) {
  return (
    <ModalFrame titleId="facility-detail-title" onClose={onClose} panelClassName="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900">
        <div className="relative h-56">
          <ImageWithFallback
            src={facility.image}
            alt={facility.name}
            className="w-full h-full"
            fallbackLabel={facility.name}
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close facility details"
            className="absolute top-4 right-4 p-2 rounded-full bg-slate-950/70 text-white hover:bg-slate-950"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase text-teal-700 dark:text-emerald-400">
                <FacilityCategoryIcon category={facility.category} className="h-3.5 w-3.5" />
                {facility.category.replace('_', ' ')}
              </span>
              <h3 id="facility-detail-title" className="text-xl font-extrabold text-slate-900 dark:text-white mt-0.5">
                {facility.name}
              </h3>
            </div>
            <span className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-[11px] font-bold">
              Information-Only
            </span>
          </div>

          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            {facility.description}
          </p>

          <div className="bg-slate-50 dark:bg-slate-800/60 rounded-2xl p-4 space-y-2 text-xs">
            <div>
              <strong>Location:</strong> {facility.location}
            </div>
            <div>
              <strong>Operating Hours:</strong> {formatTimes12(facility.operatingHours)}
            </div>
            <div>
              <strong>Contact Desk:</strong> {facility.contactInfo}
            </div>
            <div>
              <strong>Usage Policy:</strong> {facility.usageFee}
            </div>
          </div>

          <div>
            <div className="text-xs font-bold mb-2">Available Equipment & Features:</div>
            <div className="flex flex-wrap gap-1.5">
              {facility.equipment.map((eq) => (
                <span
                  key={eq}
                  className="px-2.5 py-1 rounded-lg bg-teal-50 dark:bg-emerald-500/15 text-teal-800 dark:text-emerald-300 text-xs font-medium"
                >
                  {eq}
                </span>
              ))}
            </div>
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl bg-slate-900 dark:bg-slate-800 text-white text-xs font-bold"
            >
              Close Details
            </button>
          </div>
        </div>
    </ModalFrame>
  );
}
