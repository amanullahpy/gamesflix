import Image from "next/image";
import Link from "next/link";
import { FiUsers, FiZap, FiFeather, FiMail, FiGlobe } from "react-icons/fi";
import { FaGithub, FaLinkedin } from "react-icons/fa";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import PageHeader from "../components/PageHeader";

export const metadata = {
  title: "About",
  description: "Why GamesFlex exists and who builds it.",
};

const VALUES = [
  { icon: FiUsers, title: "Community", desc: "A welcoming place for every kind of player to find their next game." },
  { icon: FiZap, title: "Useful tech", desc: "Fast search, clear details and honest links to where you can buy." },
  { icon: FiFeather, title: "Creativity", desc: "We celebrate the craft behind games, from indie gems to blockbusters." },
];

const LINKS = [
  { icon: FaGithub, label: "GitHub", href: "https://github.com/aman3899" },
  { icon: FaLinkedin, label: "LinkedIn", href: "https://linkedin.com/in/amanullah0" },
  { icon: FiGlobe, label: "Portfolio", href: "https://amanullah-portfolio.vercel.app/" },
  { icon: FiMail, label: "Email", href: "mailto:m.amanullah0830@gmail.com" },
];

export default function About() {
  return (
    <>
      <Navbar />
      <main id="main" className="max-w-6xl mx-auto px-4 sm:px-6 min-h-screen">
        <PageHeader
          eyebrow="About"
          title="A simpler way to explore games"
          intro="GamesFlex helps you find games, compare ratings and see where to buy them, all in one place."
        />

        <section className="card p-5 sm:p-8" aria-labelledby="mission-heading">
          <h2 id="mission-heading" className="text-xl sm:text-2xl font-semibold text-white">Our mission</h2>
          <p className="mt-2 text-ink-300 leading-relaxed max-w-3xl">
            To bring players together with a clear, fast place to explore games, connect with other players and discover new
            experiences.
          </p>
          <div className="mt-8 grid gap-6 sm:grid-cols-3">
            {VALUES.map(({ icon: Icon, title, desc }) => (
              <div key={title}>
                <span className="w-10 h-10 rounded-lg bg-accent-soft text-accent flex items-center justify-center">
                  <Icon aria-hidden="true" />
                </span>
                <h3 className="mt-3 text-base font-semibold text-white">{title}</h3>
                <p className="mt-1 text-sm text-ink-400">{desc}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-16 grid gap-6 lg:grid-cols-5 items-start" aria-labelledby="story-heading">
          <div className="lg:col-span-3">
            <h2 id="story-heading" className="text-2xl sm:text-3xl font-bold text-white">Our story</h2>
            <p className="mt-3 text-ink-300 leading-relaxed">
              GamesFlex started in 2024 as a project by gamers, for gamers: a way to connect players and give them the tools to find,
              compare and enjoy great games.
            </p>
            <p className="mt-3 text-ink-300 leading-relaxed">
              Game data comes from RAWG, and news comes straight from the publishers&apos; own feeds, so every story links back to
              its source.
            </p>
            <Link href="/contact" className="btn-primary mt-6">Get in touch</Link>
          </div>

          <div className="card p-6 lg:col-span-2 text-center">
            <Image
              src="/mypics/MyImage.webp"
              alt="AmanUllah"
              width={112}
              height={112}
              className="w-28 h-28 rounded-full mx-auto object-cover border border-ink-700"
            />
            <h3 className="mt-4 text-lg font-semibold text-white">AmanUllah</h3>
            <p className="text-sm text-ink-400">Founder and developer</p>
            <div className="mt-5 flex justify-center gap-2">
              {LINKS.map(({ icon: Icon, label, href }) => (
                <a
                  key={label}
                  href={href}
                  target={href.startsWith("http") ? "_blank" : undefined}
                  rel={href.startsWith("http") ? "noopener noreferrer" : undefined}
                  aria-label={label}
                  className="w-11 h-11 rounded-lg bg-ink-800 hover:bg-ink-700 flex items-center justify-center text-ink-200 hover:text-white"
                >
                  <Icon aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>
        </section>
        <div className="pb-8" />
      </main>
      <Footer />
    </>
  );
}
