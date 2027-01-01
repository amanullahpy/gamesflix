import Link from "next/link";
import { Home, Search } from "lucide-react";
import Navbar from "./components/Navbar";

export const metadata = { title: "Page not found" };

// Server component: no random values at render, so no hydration mismatch.
export default function NotFound() {
  return (
    <>
      <Navbar />
      <main id="main" className="min-h-screen flex items-center justify-center px-4 pt-16">
        <div className="max-w-lg text-center">
          <p className="font-display text-7xl sm:text-8xl font-bold text-ink-700">404</p>
          <h1 className="mt-4 text-2xl sm:text-3xl font-bold text-white">This page doesn&apos;t exist</h1>
          <p className="mt-3 text-ink-300">
            The link may be old or mistyped. You can search for a game from the home page.
          </p>
          <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
            <Link href="/" className="btn-primary">
              <Home className="w-4 h-4" aria-hidden="true" /> Go to home page
            </Link>
            <Link href="/popular" className="btn-secondary">
              <Search className="w-4 h-4" aria-hidden="true" /> Browse popular games
            </Link>
          </div>
        </div>
      </main>
    </>
  );
}
