// Placeholder shapes that match the real layout, so the page doesn't jump
// when data arrives. Uses a soft pulse and respects reduced-motion settings.

const block = "bg-ink-800 rounded motion-safe:animate-pulse";

export function GameCardSkeleton() {
  return (
    <div className="card overflow-hidden" aria-hidden="true">
      <div className={`${block} aspect-[3/2] rounded-none`} />
      <div className="p-4 space-y-3">
        <div className={`${block} h-4 w-3/4`} />
        <div className={`${block} h-3 w-1/2`} />
        <div className="flex justify-between pt-1">
          <div className={`${block} h-3 w-14`} />
          <div className={`${block} h-3 w-8`} />
        </div>
      </div>
    </div>
  );
}

export function GameGridSkeleton({ count = 9 }) {
  return (
    <div role="status" aria-live="polite">
      <span className="sr-only">Loading games…</span>
      <div className="grid grid-cols-1 min-[480px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
        {Array.from({ length: count }, (_, i) => (
          <GameCardSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}

export function GameDetailSkeleton() {
  return (
    <div role="status">
      <span className="sr-only">Loading game details…</span>
      <div aria-hidden="true">
        {/* Hero */}
        <div className="bg-ink-900/60 border-b border-ink-800">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 sm:pt-16 pb-8 sm:pb-10 grid gap-8 lg:grid-cols-[1fr,380px] lg:items-end">
            <div className="space-y-4">
              <div className="flex gap-2">
                <div className={`${block} h-6 w-16`} />
                <div className={`${block} h-6 w-20`} />
              </div>
              <div className={`${block} h-10 sm:h-12 w-4/5`} />
              <div className={`${block} h-4 w-1/2`} />
              <div className="flex gap-3 pt-2">
                <div className={`${block} h-11 w-36 rounded-lg`} />
                <div className={`${block} h-11 w-40 rounded-lg`} />
              </div>
            </div>
            <div className={`${block} hidden lg:block aspect-video rounded-card`} />
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {Array.from({ length: 4 }, (_, i) => (
              <div key={i} className="card p-4 space-y-3">
                <div className={`${block} h-3 w-2/3`} />
                <div className={`${block} h-7 w-1/2`} />
              </div>
            ))}
          </div>
          <div className="mt-6 flex gap-4 border-b border-ink-800 pb-3">
            {Array.from({ length: 5 }, (_, i) => (
              <div key={i} className={`${block} h-4 w-20`} />
            ))}
          </div>
          <div className="mt-6 grid gap-6 lg:grid-cols-[1fr,340px]">
            <div className="space-y-6">
              {Array.from({ length: 2 }, (_, i) => (
                <div key={i} className="card p-6 space-y-3">
                  <div className={`${block} h-6 w-1/3`} />
                  <div className={`${block} h-4 w-full`} />
                  <div className={`${block} h-4 w-11/12`} />
                  <div className={`${block} h-4 w-4/5`} />
                  <div className={`${block} h-4 w-2/3`} />
                </div>
              ))}
            </div>
            <div className="hidden lg:block card p-5 space-y-3 h-fit">
              <div className={`${block} h-5 w-1/2`} />
              <div className={`${block} h-11 w-full rounded-lg`} />
              <div className={`${block} h-11 w-full rounded-lg`} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
