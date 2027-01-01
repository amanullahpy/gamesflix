// Runs on every navigation, so each page eases in instead of snapping.
export default function Template({ children }) {
  return <div className="motion-safe:animate-fade-in">{children}</div>;
}
