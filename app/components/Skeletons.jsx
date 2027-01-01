// Placeholder shapes that match the real layout, so the page doesn't jump
// when data arrives. Uses a soft pulse and respects reduced-motion settings.

const block = "bg-gray-700/60 rounded motion-safe:animate-pulse";

export function GameCardSkeleton() {
  return (
    <div className="rounded-lg overflow-hidden bg-gray-800" aria-hidden="true">
      <div className={`${block} h-48 rounded-none`} />
      <div className="p-4 space-y-3 h-28">
        <div className={`${block} h-5 w-3/4`} />
        <div className={`${block} h-3 w-1/2`} />
        <div className="flex justify-between pt-1">
          <div className={`${block} h-3 w-12`} />
          <div className={`${block} h-3 w-10`} />
        </div>
      </div>
    </div>
  );
}

export function GameGridSkeleton({ count = 9 }) {
  return (
    <div role="status" aria-live="polite">
      <span className="sr-only">Loading games…</span>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {Array.from({ length: count }, (_, i) => (
          <GameCardSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}

export function GameDetailSkeleton() {
  return (
    <div role="status" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <span className="sr-only">Loading game details…</span>
      <div className={`${block} h-8 w-1/2 mx-auto mb-8`} />
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8" aria-hidden="true">
        <div className="space-y-6">
          <div className={`${block} aspect-video rounded-2xl`} />
          <div className="bg-gray-800 rounded-xl p-6 space-y-4">
            {Array.from({ length: 4 }, (_, i) => (
              <div key={i} className={`${block} h-4 w-5/6`} />
            ))}
          </div>
        </div>
        <div className="lg:col-span-2 space-y-6">
          {Array.from({ length: 3 }, (_, i) => (
            <div key={i} className="bg-gray-800 rounded-xl p-6 space-y-3">
              <div className={`${block} h-6 w-1/3`} />
              <div className={`${block} h-4 w-full`} />
              <div className={`${block} h-4 w-11/12`} />
              <div className={`${block} h-4 w-4/5`} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
