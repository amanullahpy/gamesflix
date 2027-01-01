// Shared title block for inner pages, so every page starts the same way.
export default function PageHeader({ eyebrow, title, intro, children }) {
  return (
    <header className="pt-28 pb-8 sm:pb-10">
      {eyebrow && <p className="text-xs font-semibold uppercase tracking-widest text-accent mb-3">{eyebrow}</p>}
      <h1 className="text-3xl sm:text-5xl font-bold text-white text-balance">{title}</h1>
      {intro && <p className="mt-4 text-base sm:text-lg text-ink-300 max-w-2xl leading-relaxed">{intro}</p>}
      {children}
    </header>
  );
}
