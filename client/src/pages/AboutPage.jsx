export default function AboutPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <header className="max-w-3xl border-b border-slate-200 pb-8 dark:border-slate-700">
        <p className="text-xs font-bold uppercase tracking-wider text-[#286344] dark:text-[#a8d1b6]">
          About the platform
        </p>
        <h1 className="mt-2 text-3xl font-bold text-slate-900 dark:text-white sm:text-4xl">
          Franco Sports — UNN
        </h1>
        <p className="mt-4 text-base leading-relaxed text-slate-600 dark:text-slate-300">
          Franco Sports brings football pitch requests and university sports facility information
          together in one place for students, staff, and sports administrators.
        </p>
      </header>

      <div className="grid gap-8 py-8 md:grid-cols-2 lg:gap-16">
        <section>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">What the platform supports</h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            Customers can review pitch availability and submit a request for administrator review.
            Pending requests may be cancelled from the customer dashboard. Administrators manage
            booking decisions, while authorized staff may manage pitch details when that permission
            has been granted.
          </p>
        </section>
        <section>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">Facility information</h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            The basketball, table tennis, lawn tennis, swimming pool, and gym listings provide
            location and operating information only. They are not online booking services.
          </p>
        </section>
      </div>

      <section className="border-t border-slate-200 pt-6 dark:border-slate-700">
        <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          Developer
        </p>
        <h2 className="mt-2 text-lg font-bold text-slate-900 dark:text-white">
          Chinedu Gabriel Ebubechukwu
        </h2>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          Franco Sports Facility and Pitch Booking System
        </p>
      </section>
    </div>
  );
}
