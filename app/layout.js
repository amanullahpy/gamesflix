import "./globals.css";
import NavProgress from "./components/ui/NavProgress";
import BackToTop from "./components/ui/BackToTop";
import { Inter, Space_Grotesk } from "next/font/google";

const body = Inter({ subsets: ["latin"], variable: "--font-body", display: "swap" });
const display = Space_Grotesk({ subsets: ["latin"], weight: ["500", "700"], variable: "--font-display", display: "swap" });

export const metadata = {
  title: {
    default: "GamesFlex: find game details, ratings and where to buy",
    template: "%s | GamesFlex",
  },
  description: "Search thousands of games and see their ratings, genres, platforms, system requirements and stores.",
};

export const viewport = {
  themeColor: "#0c0d10",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${body.variable} ${display.variable}`}>
      <body className="font-sans">
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] btn-primary">
          Skip to content
        </a>
        <NavProgress />
        {children}
        <BackToTop />
      </body>
    </html>
  );
}
