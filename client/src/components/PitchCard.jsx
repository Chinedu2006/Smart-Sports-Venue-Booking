import { Calendar, Info, MapPin } from 'lucide-react';
import { ImageWithFallback, StatusBadge } from './Shared.jsx';

export default function PitchCard({
  pitch,
  onInspect,
  onBook,
  featured = false,
  upcomingCount = 0,
}) {
  const isBookable = pitch.status === 'active';

  return (
    <article className={`bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-xs ${featured ? 'hover:shadow-md' : ''} transition flex flex-col`}>
      <div className={`relative ${featured ? 'h-48' : 'h-44'}`}>
        <ImageWithFallback src={pitch.image} alt={pitch.name} className="w-full h-full" fallbackLabel={pitch.name} />
        {!featured && (
          <div className="absolute top-3 left-3">
            <span className="px-2.5 py-1 rounded-lg bg-slate-950/75 text-white text-xs font-bold backdrop-blur-xs">{pitch.code}</span>
          </div>
        )}
        <div className="absolute top-3 right-3">
          <StatusBadge status={pitch.status} />
        </div>
      </div>

      <div className="p-5 flex-1 flex flex-col">
        {featured ? (
          <>
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">{pitch.name}</h3>
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">{pitch.capacity}</span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5 mt-1.5">
              <MapPin className="w-3.5 h-3.5 text-teal-700 dark:text-emerald-400 shrink-0" />
              {pitch.location}
            </p>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-3 line-clamp-2 flex-1">{pitch.description}</p>
          </>
        ) : (
          <>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">{pitch.name}</h3>
            <p className="text-xs font-medium text-teal-700 dark:text-emerald-400 mt-0.5">{pitch.surface} • {pitch.capacity}</p>
            <div className="mt-3 space-y-1.5 text-xs text-slate-600 dark:text-slate-400 flex-1">
              <div className="flex items-start gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                <span>{pitch.location}</span>
              </div>
              <div className="flex items-start gap-1.5">
                <Info className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                <span>{pitch.rateLabel}</span>
              </div>
              <div className="flex items-center gap-1.5 pt-1 text-slate-500">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                <span className="tabular-nums">{upcomingCount} active/pending slot(s) scheduled</span>
              </div>
            </div>
          </>
        )}

        <div className={`mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2 ${featured ? 'gap-2.5' : ''}`}>
          <button
            type="button"
            onClick={() => onInspect(pitch)}
            className="flex-1 py-2.5 px-3 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition"
          >
            View Details
          </button>
          <button
            type="button"
            disabled={!featured && !isBookable}
            onClick={() => onBook(pitch.id)}
            className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-semibold transition ${
              !featured && !isBookable
                ? 'bg-slate-100 dark:bg-slate-800 text-slate-400 cursor-not-allowed'
                : 'bg-teal-700 hover:bg-teal-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white'
            }`}
          >
            {!featured && !isBookable ? 'Unavailable' : 'Book Pitch'}
          </button>
        </div>
      </div>
    </article>
  );
}
