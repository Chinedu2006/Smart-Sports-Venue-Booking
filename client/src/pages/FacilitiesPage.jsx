import { useState, useMemo } from 'react';
import { Search, Info, Dumbbell } from 'lucide-react';
import { FACILITY_CATEGORIES } from '../utils.js';
import FacilityCard from '../components/FacilityCard.jsx';
import FacilityCategoryIcon from '../components/FacilityCategoryIcon.jsx';

export default function FacilitiesDirectoryPage({ facilities, onInspectFacility }) {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [locationFilter, setLocationFilter] = useState('all');
  const [search, setSearch] = useState('');

  const activeFacilities = useMemo(
    () => facilities.filter((f) => f.isActive),
    [facilities]
  );

  const uniqueLocations = useMemo(() => {
    const locs = Array.from(new Set(activeFacilities.map((f) => f.location)));
    return locs;
  }, [activeFacilities]);

  const filteredFacilities = useMemo(() => {
    return activeFacilities.filter((f) => {
      const matchCat = selectedCategory === 'all' || f.category === selectedCategory;
      const matchLoc = locationFilter === 'all' || f.location === locationFilter;
      const matchQuery =
        f.name.toLowerCase().includes(search.toLowerCase()) ||
        f.description.toLowerCase().includes(search.toLowerCase()) ||
        f.equipment.some((eq) => eq.toLowerCase().includes(search.toLowerCase()));
      return matchCat && matchLoc && matchQuery;
    });
  }, [activeFacilities, selectedCategory, locationFilter, search]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-6">
        <span className="text-xs font-bold uppercase tracking-wider text-teal-700 dark:text-emerald-400">
          Campus Athletics Catalog
        </span>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-1">
          Other Sports Facilities Directory
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          Explore university Basketball courts, Table Tennis halls, Lawn Tennis courts, Swimming Pools, and Gyms.
        </p>
      </div>

      <div className="mb-8 bg-teal-50/80 dark:bg-emerald-950/30 border border-teal-200 dark:border-emerald-800/60 rounded-2xl p-4 flex items-start gap-3">
        <Info className="w-5 h-5 text-teal-700 dark:text-emerald-400 shrink-0 mt-0.5" />
        <div className="text-xs sm:text-sm text-teal-950 dark:text-emerald-200">
          <strong>Information-Only Directory:</strong> Basketball, Table Tennis, Lawn Tennis, Swimming Pool, and Gym facilities do not support online booking or online payment in Version 1.0. Please consult the listed operating hours and facility desk contacts for access.
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 mb-6">
        {FACILITY_CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setSelectedCategory(cat.id)}
            aria-pressed={selectedCategory === cat.id}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition border ${
              selectedCategory === cat.id
                ? 'bg-teal-700 dark:bg-emerald-600 text-white border-teal-700 dark:border-emerald-600 shadow-xs'
                : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            <FacilityCategoryIcon category={cat.id} className="mr-1.5 inline-block h-4 w-4 align-[-3px]" />
            {cat.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
        <div className="relative lg:col-span-2">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <label htmlFor="facility-search" className="sr-only">Search facilities</label>
          <input
            id="facility-search"
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by facility, equipment, or category..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
          />
        </div>
        <div>
          <label htmlFor="facility-location" className="sr-only">Filter by campus location</label>
          <select
            id="facility-location"
            value={locationFilter}
            onChange={(e) => setLocationFilter(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
          >
            <option value="all">All Campus Locations</option>
            {uniqueLocations.map((loc) => (
              <option key={loc} value={loc}>
                {loc}
              </option>
            ))}
          </select>
        </div>
      </div>

      {filteredFacilities.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-12 text-center">
          <Dumbbell className="w-10 h-10 text-slate-400 mx-auto mb-3" />
          <h3 className="text-base font-bold">No facilities match your filters</h3>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('all');
              setLocationFilter('all');
              setSearch('');
            }}
            className="mt-4 px-4 py-2 rounded-xl bg-teal-700 text-white text-xs font-semibold"
          >
            Clear All Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredFacilities.map((fac) => {
            const catLabel =
              FACILITY_CATEGORIES.find((c) => c.id === fac.category)?.label || fac.category;
            return (
              <FacilityCard
                key={fac.id}
                facility={fac}
                categoryLabel={catLabel}
                onInspect={onInspectFacility}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}

// ============================================================================
// 8. AUTHENTICATION PAGES (LOGIN, REGISTER [CUSTOMER ONLY], FORGOT PASSWORD)
// ============================================================================
