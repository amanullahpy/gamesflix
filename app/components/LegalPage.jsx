import Navbar from "./Navbar";
import Footer from "./Footer";
import PageHeader from "./PageHeader";

// Shared layout for the policy pages: readable line length, clear headings.
export default function LegalPage({ title, intro, items, contactLabel, contactEmail }) {
  return (
    <>
      <Navbar />
      <main id="main" className="max-w-3xl mx-auto px-4 sm:px-6 min-h-screen">
        <PageHeader eyebrow="Legal" title={title} intro={intro} />
        <div className="card p-5 sm:p-8">
          <dl className="space-y-6">
            {items.map(({ term, text }) => (
              <div key={term}>
                <dt className="font-semibold text-white">{term}</dt>
                <dd className="mt-1 text-ink-300 leading-relaxed">{text}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-8 pt-6 border-t border-ink-800 text-sm text-ink-400">
            {contactLabel}{" "}
            <a href={`mailto:${contactEmail}`} className="text-accent hover:underline">{contactEmail}</a>.
          </p>
        </div>
        <div className="pb-8" />
      </main>
      <Footer />
    </>
  );
}
