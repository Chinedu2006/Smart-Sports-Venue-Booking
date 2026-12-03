import { ArrowRight, CalendarDays, ChevronRight } from 'lucide-react';
import { FACILITY_CATEGORIES } from '../utils.js';
import { formatTimeRange12 } from '../utils.js';
import PitchCard from '../components/PitchCard.jsx';
import { ImageWithFallback } from '../components/Shared.jsx';
import FacilityCategoryIcon from '../components/FacilityCategoryIcon.jsx';

export default function HomePage({ pitches, navigateTo, onInspectPitch }) {
  const featuredPitches = pitches.filter((pitch) => pitch.status === 'active');
  const facilityCategories = FACILITY_CATEGORIES.filter((category) => category.id !== 'all');

  return (
    <div>
      <section className="bg-[#153d2d] text-white">
        <div className="mx-auto grid max-w-7xl items-stretch lg:grid-cols-[1.05fr_.95fr]">
          <div className="flex flex-col justify-center px-4 py-14 sm:px-6 sm:py-20 lg:px-10 lg:py-24">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#c8dfcf]">
              University of Nigeria, Nsukka · Sports Facilities
            </p>
            <h1 className="mt-4 max-w-xl text-4xl font-bold leading-tight sm:text-5xl">
              Campus pitches and sports facilities
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-white/85 sm:text-lg">
              Check football pitch availability, request a time slot, and find practical information
              for the university&apos;s other sports facilities.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => navigateTo('book')}
                className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-white px-5 py-3 text-sm font-bold text-[#153d2d] transition hover:bg-[#e9f1eb]"
              >
                <CalendarDays className="h-4 w-4" aria-hidden="true" />
                Request a football pitch
              </button>
              <button
                type="button"
                onClick={() => navigateTo('facilities')}
                className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-white/55 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                Browse facilities <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <p className="mt-6 text-sm text-white/75">
              Football requests are reviewed by an administrator. Other facility listings are informational only.
            </p>
          </div>
          <div className="relative min-h-64 bg-[#0d2b20] lg:min-h-[470px]">
            <ImageWithFallback
              src="https://images.unsplash.com/photo-1522778119026-d647f0596c20?auto=format&fit=crop&w=1800&q=80"
              alt="Football pitch and stadium seating"
              className="absolute inset-0 h-full w-full object-cover"
              fallbackLabel="Football pitches"
            />
            <div className="absolute bottom-0 left-0 right-0 bg-[#102e22]/90 px-4 py-3 text-xs font-medium text-white sm:px-6">
              Football pitch availability and booking requests
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="mb-7 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#286344] dark:text-[#a8d1b6]">
              Football · Online requests
            </p>
            <h2 className="mt-1 text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">
              Active football pitches
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-slate-600 dark:text-slate-300">
              Availability is checked against pending and approved bookings. A submitted request remains pending until reviewed.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigateTo('pitches')}
            className="inline-flex min-h-11 items-center gap-1 self-start text-sm font-bold text-[#286344] hover:underline dark:text-[#a8d1b6] sm:self-auto"
          >
            View all pitches <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {featuredPitches.length > 0 ? (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {featuredPitches.map((pitch) => (
              <PitchCard
                key={pitch.id}
                pitch={pitch}
                featured
                onInspect={onInspectPitch}
                onBook={(pitchId) => navigateTo('book', pitchId)}
              />
            ))}
          </div>
        ) : (
          <div className="border-y border-slate-200 py-7 text-sm text-slate-600 dark:border-slate-700 dark:text-slate-300">
            No active pitches are currently listed. Please check again later or contact the Sports Management Office.
          </div>
        )}
      </section>

      <section className="border-y border-slate-200 bg-[#eef3ef] dark:border-slate-800 dark:bg-[#18231c]">
        <div className="mx-auto max-w-7xl px-4 py-11 sm:px-6 sm:py-14 lg:px-8">
          <div className="grid gap-7 md:grid-cols-[0.8fr_1.2fr] md:items-start">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#286344] dark:text-[#a8d1b6]">
                Beyond football
              </p>
              <h2 className="mt-1 text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">
                Multi-sport facilities directory
              </h2>
            </div>
            <div>
              <p className="max-w-2xl text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                Find facility locations, operating hours, equipment, and contact details. These listings do not accept online bookings.
              </p>
              <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 border-t border-slate-300 pt-4 text-sm font-semibold text-slate-800 dark:border-slate-700 dark:text-slate-100">
                {facilityCategories.map((category) => (
                  <span key={category.id} className="inline-flex items-center gap-1.5">
                    <FacilityCategoryIcon category={category.id} className="h-4 w-4" />
                    {category.label}
                  </span>
                ))}
              </div>
              <button
                type="button"
                onClick={() => navigateTo('facilities')}
                className="mt-5 inline-flex min-h-11 items-center gap-1 text-sm font-bold text-[#286344] hover:underline dark:text-[#a8d1b6]"
              >
                Open the facilities directory <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-wider text-[#286344] dark:text-[#a8d1b6]">
            Booking process
          </p>
          <h2 className="mt-1 text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">
            From availability to decision
          </h2>
        </div>
        <ol className="mt-7 grid gap-6 border-t border-slate-200 pt-6 dark:border-slate-700 md:grid-cols-3">
          <li>
            <h3 className="font-bold text-slate-900 dark:text-white">Choose a pitch and time</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              Select an active pitch, a future date, and an available time between {formatTimeRange12(7, 21)}.
            </p>
          </li>
          <li>
            <h3 className="font-bold text-slate-900 dark:text-white">Send your request</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              Sign in as a customer and include a contact number and a short description of the event.
            </p>
          </li>
          <li>
            <h3 className="font-bold text-slate-900 dark:text-white">Track the decision</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              Review the request status in your dashboard. Pending requests can be cancelled by the customer.
            </p>
          </li>
        </ol>
      </section>
    </div>
  );
}
