export default function DirectorioLoading() {
  return (
    <div className="min-h-screen bg-neutral-50 py-10 dark:bg-brand-950">
      <div className="container-page space-y-8">
        <div className="space-y-3">
          <div className="h-4 w-32 animate-pulse rounded bg-neutral-200 dark:bg-brand-800" />
          <div className="h-10 w-72 animate-pulse rounded bg-neutral-200 dark:bg-brand-800" />
          <div className="h-5 w-96 max-w-full animate-pulse rounded bg-neutral-200 dark:bg-brand-800" />
        </div>

        <div className="h-20 w-full animate-pulse rounded-2xl border border-neutral-200 bg-white dark:border-white/10 dark:bg-brand-900" />

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="overflow-hidden rounded-2xl border border-neutral-200 bg-white dark:border-white/10 dark:bg-brand-900"
            >
              <div className="aspect-[16/10] w-full animate-pulse bg-neutral-200 dark:bg-brand-800" />
              <div className="space-y-3 p-5">
                <div className="h-4 w-24 animate-pulse rounded bg-neutral-200 dark:bg-brand-800" />
                <div className="h-5 w-48 animate-pulse rounded bg-neutral-200 dark:bg-brand-800" />
                <div className="h-4 w-full animate-pulse rounded bg-neutral-200 dark:bg-brand-800" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
