"use client";
import React from "react";
import { FiCheck, FiClock, FiMail, FiPhone, FiTool, FiMonitor, FiSliders, FiActivity, FiCpu, FiLifeBuoy, FiChevronDown, FiShield } from "react-icons/fi";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import PageHeader from "../components/PageHeader";
import { mailtoLink, SITE_EMAIL } from "@/lib/client/mailto";

const INCLUDED = [
  { title: "Full setup", desc: "Detailed setup of hardware and software." },
  { title: "Calibration", desc: "Optimal visual and performance settings." },
  { title: "Testing", desc: "Thorough testing for a seamless experience." },
  { title: "Troubleshooting", desc: "Immediate troubleshooting and resolution." },
];

const DETAILS = [
  { icon: FiTool, title: "Hardware setup", desc: "Full hardware setup with compatibility checks." },
  { icon: FiMonitor, title: "Software setup", desc: "Detailed software installation and configuration." },
  { icon: FiSliders, title: "Performance tuning", desc: "Optimization for graphics, frame rates and performance." },
  { icon: FiActivity, title: "Troubleshooting", desc: "Real-time diagnostics and issue resolution." },
  { icon: FiCpu, title: "Hardware recommendations", desc: "Expert hardware upgrade recommendations." },
  { icon: FiLifeBuoy, title: "Extended support", desc: "Ongoing support for updates and maintenance." },
];

const FAQ = [
  { q: "What games do you support?", a: "We support most legally owned games, digital or physical." },
  { q: "What areas do you serve?", a: "Our services are available in select cities. Contact us for availability." },
  { q: "How do I book a service?", a: "Contact us via phone or email to schedule a setup." },
  { q: "What if I'm not satisfied?", a: "We offer recalibration until you're satisfied. Contact support for issues." },
  { q: "Do you handle multi-platform setups?", a: "Yes, we support PC, consoles, and VR setups." },
];

const bookingLink = mailtoLink({
  subject: "Booking request: in-home gaming setup",
  body: "Hi,\n\nI'd like to book an in-home gaming setup.\n\nCity:\nPreferred date and time:\nWhat I'd like set up (PC, console, VR):\n\nThanks,",
});

export default function Services() {
  return (
    <>
      <Navbar />
      <main id="main" className="max-w-6xl mx-auto px-4 sm:px-6 min-h-screen">
        <PageHeader
          eyebrow="Services"
          title="In-home gaming setup"
          intro="We come to you, set up your gaming rig, tune it for the best performance and test it, so it's ready to play when we leave."
        />

        <section className="grid gap-6 lg:grid-cols-5" aria-labelledby="offer-heading">
          <div className="card p-5 sm:p-8 lg:col-span-3">
            <h2 id="offer-heading" className="text-xl sm:text-2xl font-semibold text-white">Setup and calibration</h2>
            <p className="mt-2 text-ink-300 leading-relaxed">
              Our experts will set up your gaming rig, calibrate settings for peak performance, and test everything for a smooth experience.
            </p>
            <ul className="mt-6 grid gap-4 sm:grid-cols-2">
              {INCLUDED.map((item) => (
                <li key={item.title} className="flex gap-3">
                  <span className="w-6 h-6 rounded-full bg-accent-soft text-accent flex items-center justify-center shrink-0 mt-0.5">
                    <FiCheck className="text-sm" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="font-medium text-white">{item.title}</p>
                    <p className="text-sm text-ink-400">{item.desc}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="card p-5 sm:p-8 lg:col-span-2 flex flex-col">
            <p className="text-sm text-ink-400">Starting at</p>
            <p className="font-display text-4xl font-bold text-white mt-1">Rs 1,000</p>
            <p className="mt-3 flex items-center gap-2 text-sm text-ink-300">
              <FiClock aria-hidden="true" /> Setup takes 2 to 4 hours
            </p>
            <div className="mt-auto pt-8 space-y-3">
              <a href={bookingLink} className="btn-primary w-full">
                <FiMail aria-hidden="true" /> Book by email
              </a>
              <a href="tel:+923091297936" className="btn-secondary w-full">
                <FiPhone aria-hidden="true" /> Call +92 309 1297936
              </a>
              <p className="text-xs text-ink-500 text-center">Booking by email opens your email app with a short form filled in.</p>
            </div>
          </div>
        </section>

        <section className="mt-16" aria-labelledby="details-heading">
          <h2 id="details-heading" className="text-2xl sm:text-3xl font-bold text-white">What we can help with</h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {DETAILS.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="card p-5">
                <span className="w-10 h-10 rounded-lg bg-ink-800 flex items-center justify-center">
                  <Icon className="text-ink-200" aria-hidden="true" />
                </span>
                <h3 className="mt-4 text-base font-semibold text-white">{title}</h3>
                <p className="mt-1 text-sm text-ink-400">{desc}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-16 card p-5 sm:p-8 flex gap-4 items-start" aria-labelledby="guarantee-heading">
          <span className="w-12 h-12 rounded-full bg-accent-soft text-accent flex items-center justify-center shrink-0">
            <FiShield className="text-xl" aria-hidden="true" />
          </span>
          <div>
            <h2 id="guarantee-heading" className="text-xl font-semibold text-white">Satisfaction guarantee</h2>
            <p className="mt-1 text-ink-300">
              We ensure uncompromised quality. If your system isn&apos;t perfect, we&apos;ll recalibrate until you&apos;re satisfied.
            </p>
          </div>
        </section>

        <section className="mt-16 pb-8" aria-labelledby="faq-heading">
          <h2 id="faq-heading" className="text-2xl sm:text-3xl font-bold text-white">Questions</h2>
          <div className="mt-6 card divide-y divide-ink-800">
            {FAQ.map((f) => (
              <details key={f.q} className="group">
                <summary className="flex items-center justify-between gap-4 cursor-pointer list-none px-5 py-4 min-h-[56px] text-white font-medium hover:bg-ink-850">
                  {f.q}
                  <FiChevronDown className="shrink-0 text-ink-400 transition-transform group-open:rotate-180" aria-hidden="true" />
                </summary>
                <p className="px-5 pb-5 -mt-1 text-ink-300">{f.a}</p>
              </details>
            ))}
          </div>
          <p className="mt-6 text-sm text-ink-400">
            Something else? Email <a href={`mailto:${SITE_EMAIL}`} className="text-accent hover:underline">{SITE_EMAIL}</a>.
          </p>
        </section>
      </main>
      <Footer />
    </>
  );
}
