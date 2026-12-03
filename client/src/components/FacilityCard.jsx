import { ChevronRight, Clock, MapPin } from 'lucide-react';
import { formatTimes12 } from '../utils.js';
import { ImageWithFallback } from './Shared.jsx';
import FacilityCategoryIcon from './FacilityCategoryIcon.jsx';

export default function FacilityCard({ facility, categoryLabel, onInspect }) {
  return (
    <article className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-xs flex flex-col">
      <div className="relative h-48">
        <ImageWithFallback src={facility.image} alt={facility.name} className="w-full h-full" fallbackLabel={facility.name} />
        <div className="absolute top-3 left-3">
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-950/80 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur-xs">
            <FacilityCategoryIcon category={facility.category} className="h-3.5 w-3.5" />
            {categoryLabel}
          </span>
        </div>
        <div className="absolute bottom-3 right-3">
          <span className="px-2.5 py-1 rounded-lg bg-white/95 dark:bg-slate-900/95 text-slate-800 dark:text-slate-200 text-[11px] font-bold shadow-xs">Information-Only</span>
        </div>
      </div>

      <div className="p-5 flex-1 flex flex-col">
        <h3 className="text-lg font-bold text-slate-900 dark:text-white">{facility.name}</h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 flex items-start gap-1.5 mt-1.5">
          <MapPin className="w-3.5 h-3.5 text-teal-700 dark:text-emerald-400 shrink-0 mt-0.5" />
          <span>{facility.location}</span>
        </p>
        <p className="text-xs text-slate-500 dark:text-slate-400 flex items-start gap-1.5 mt-1">
          <Clock className="w-3.5 h-3.5 text-teal-700 dark:text-emerald-400 shrink-0 mt-0.5" />
          <span>{formatTimes12(facility.operatingHours)}</span>
        </p>
        <p className="text-sm text-slate-600 dark:text-slate-300 mt-3 line-clamp-2 flex-1">{facility.description}</p>
        <div className="mt-4 flex flex-wrap gap-1.5">
          {facility.equipment.slice(0, 3).map((equipment) => (
            <span key={equipment} className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-[11px] font-medium">
              {equipment}
            </span>
          ))}
        </div>
        <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800">
          <button
            type="button"
            onClick={() => onInspect(facility)}
            className="w-full py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 text-white text-xs font-semibold transition flex items-center justify-center gap-1.5"
          >
            View Facility Information <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </article>
  );
}
