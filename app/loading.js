// Shown instantly while a page loads during navigation, in the same shape
// as a page (header, then cards), instead of a blank screen or spinner.
export default function Loading() {
  const pulse = "bg-ink-800 rounded motion-safe:animate-pulse";
  return (
    <div role="status" className="max-w-6xl mx-auto px-4 sm:px-6 pt-28 min-h-screen">
      <span className="sr-only">Loading…</span>
      <div aria-hidden="true">
        <div className={`${pulse} h-3 w-20 mb-4`} />
        <div className={`${pulse} h-10 w-2/3 max-w-md`} />
        <div className={`${pulse} h-4 w-full max-w-xl mt-5`} />
        <div className={`${pulse} h-4 w-4/5 max-w-lg mt-2`} />
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i} className="card p-5 space-y-3">
              <div className={`${pulse} h-10 w-10 rounded-lg`} />
              <div className={`${pulse} h-4 w-2/3`} />
              <div className={`${pulse} h-3 w-full`} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
