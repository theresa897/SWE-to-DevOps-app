interface ViewSkeletonProps {
  label?: string;
}

export function ViewSkeleton({ label = 'Loading module...' }: ViewSkeletonProps) {
  return (
    <section
      className="space-y-6 animate-pulse"
      role="status"
      aria-live="polite"
      aria-label={label}
    >
      <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 p-6">
        <div className="h-4 w-36 rounded bg-zinc-200 dark:bg-zinc-800" />
        <div className="mt-3 h-8 w-3/4 max-w-md rounded bg-zinc-200 dark:bg-zinc-800" />
        <div className="mt-3 h-4 w-full max-w-2xl rounded bg-zinc-100 dark:bg-zinc-800/80" />
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3].map((idx) => (
          <div
            key={idx}
            className="h-48 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 p-5 flex flex-col justify-between"
          >
            <div className="space-y-2.5">
              <div className="h-5 w-28 rounded bg-zinc-200 dark:bg-zinc-800" />
              <div className="h-6 w-4/5 rounded bg-zinc-200 dark:bg-zinc-800" />
              <div className="h-4 w-full rounded bg-zinc-100 dark:bg-zinc-800/70" />
            </div>
            <div className="h-9 w-full rounded-xl bg-zinc-200 dark:bg-zinc-800" />
          </div>
        ))}
      </div>
      <span className="sr-only">{label}</span>
    </section>
  );
}
