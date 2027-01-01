"use client";
import React, { useState } from "react";
import { FiMail, FiPhone, FiMapPin, FiCheckCircle, FiCopy } from "react-icons/fi";
import { FaGithub, FaLinkedin, FaTwitter } from "react-icons/fa";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import PageHeader from "../components/PageHeader";
import { mailtoLink, SITE_EMAIL } from "@/lib/client/mailto";

const DETAILS = [
  { icon: FiMail, label: "Email", value: SITE_EMAIL, href: `mailto:${SITE_EMAIL}` },
  { icon: FiPhone, label: "Phone", value: "+92 309 1297936", href: "tel:+923091297936" },
  { icon: FiMapPin, label: "Address", value: "Moh Insariyan, Chiniot, Pakistan" },
];

const SOCIAL = [
  { icon: FaGithub, name: "GitHub", url: "https://github.com/aman3899" },
  { icon: FaLinkedin, name: "LinkedIn", url: "https://linkedin.com/in/amanullah0" },
  { icon: FaTwitter, name: "Twitter", url: "https://twitter.com/Amanullah830" },
];

const LIMITS = { name: 80, email: 120, message: 2000 };

function validate(form) {
  const errors = {};
  if (!form.name.trim()) errors.name = "Please enter your name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim())) errors.email = "Please enter an email like name@example.com.";
  if (form.message.trim().length < 10) errors.message = "Please write at least 10 characters.";
  return errors;
}

const field =
  "w-full px-4 py-3 bg-ink-950 border rounded-lg text-white placeholder:text-ink-500 focus:outline-none focus:ring-2 focus:ring-accent";

export default function Contact() {
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [errors, setErrors] = useState({});
  const [opened, setOpened] = useState(false);
  const [copied, setCopied] = useState(false);

  const onChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value.slice(0, LIMITS[name]) }));
    if (errors[name]) setErrors((er) => ({ ...er, [name]: undefined }));
  };

  const onSubmit = (e) => {
    e.preventDefault();
    const found = validate(form);
    setErrors(found);
    if (Object.keys(found).length) {
      document.getElementById(`contact-${Object.keys(found)[0]}`)?.focus();
      return;
    }
    window.location.href = mailtoLink({
      subject: `Message from ${form.name.trim()} via GamesFlex`,
      body: `${form.message.trim()}\n\n${form.name.trim()}\n${form.email.trim()}`,
    });
    setOpened(true);
  };

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(SITE_EMAIL);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  const errorText = (name) =>
    errors[name] ? (
      <p id={`contact-${name}-error`} className="mt-1.5 text-sm text-danger">
        {errors[name]}
      </p>
    ) : null;

  return (
    <>
      <Navbar />
      <main id="main" className="max-w-6xl mx-auto px-4 sm:px-6 min-h-screen">
        <PageHeader
          eyebrow="Contact"
          title="Get in touch"
          intro="Questions about a game, a setup booking or the site itself. Write below, email or call, and we'll get back to you."
        />

        <div className="grid gap-6 lg:grid-cols-5 pb-8">
          <section className="card p-5 sm:p-8 lg:col-span-3" aria-labelledby="form-heading">
            <h2 id="form-heading" className="text-xl font-semibold text-white">Send a message</h2>
            <p className="mt-1 text-sm text-ink-400">
              This opens your email app with your message filled in. It&apos;s sent when you press Send there.
            </p>

            {opened && (
              <div role="status" className="mt-5 flex gap-3 rounded-lg border border-success/30 bg-success/10 p-4 text-sm text-ink-100">
                <FiCheckCircle className="text-success text-lg shrink-0 mt-0.5" aria-hidden="true" />
                <p>
                  Your email app should now be open with your message. If nothing opened, email us at{" "}
                  <a href={`mailto:${SITE_EMAIL}`} className="text-accent underline">{SITE_EMAIL}</a>.
                </p>
              </div>
            )}

            <form noValidate onSubmit={onSubmit} className="mt-6 space-y-5">
              <div>
                <label htmlFor="contact-name" className="block text-sm font-medium text-ink-200 mb-1.5">Name</label>
                <input
                  id="contact-name" name="name" type="text" autoComplete="name" value={form.name} onChange={onChange}
                  aria-invalid={!!errors.name} aria-describedby={errors.name ? "contact-name-error" : undefined}
                  className={`${field} ${errors.name ? "border-danger" : "border-ink-700"}`}
                />
                {errorText("name")}
              </div>
              <div>
                <label htmlFor="contact-email" className="block text-sm font-medium text-ink-200 mb-1.5">Your email</label>
                <input
                  id="contact-email" name="email" type="email" inputMode="email" autoComplete="email" value={form.email} onChange={onChange}
                  aria-invalid={!!errors.email} aria-describedby={errors.email ? "contact-email-error" : undefined}
                  className={`${field} ${errors.email ? "border-danger" : "border-ink-700"}`}
                />
                {errorText("email")}
              </div>
              <div>
                <label htmlFor="contact-message" className="block text-sm font-medium text-ink-200 mb-1.5">Message</label>
                <textarea
                  id="contact-message" name="message" rows={6} value={form.message} onChange={onChange}
                  aria-invalid={!!errors.message} aria-describedby={errors.message ? "contact-message-error" : "contact-message-count"}
                  className={`${field} resize-y ${errors.message ? "border-danger" : "border-ink-700"}`}
                />
                <div className="flex justify-between">
                  {errorText("message") || <span />}
                  <span id="contact-message-count" className="mt-1.5 text-xs text-ink-500 tabular-nums">
                    {form.message.length}/{LIMITS.message}
                  </span>
                </div>
              </div>
              <button type="submit" className="btn-primary w-full sm:w-auto">
                <FiMail aria-hidden="true" /> Open in my email app
              </button>
            </form>
          </section>

          <aside className="lg:col-span-2 space-y-6">
            <section className="card p-5 sm:p-6" aria-labelledby="details-heading">
              <h2 id="details-heading" className="text-lg font-semibold text-white mb-4">Contact details</h2>
              <ul className="space-y-4">
                {DETAILS.map(({ icon: Icon, label, value, href }) => (
                  <li key={label} className="flex gap-3">
                    <span className="w-10 h-10 rounded-lg bg-ink-800 flex items-center justify-center shrink-0">
                      <Icon className="text-ink-300" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs text-ink-400">{label}</p>
                      {href ? (
                        <a href={href} className="text-ink-100 hover:text-accent break-words">{value}</a>
                      ) : (
                        <p className="text-ink-100">{value}</p>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
              <button onClick={copyEmail} className="btn-secondary mt-5 w-full">
                <FiCopy aria-hidden="true" /> {copied ? "Email address copied" : "Copy email address"}
              </button>
            </section>

            <section className="card p-5 sm:p-6" aria-labelledby="social-heading">
              <h2 id="social-heading" className="text-lg font-semibold text-white mb-3">Elsewhere</h2>
              <div className="flex gap-2">
                {SOCIAL.map(({ icon: Icon, name, url }) => (
                  <a
                    key={name} href={url} target="_blank" rel="noopener noreferrer" aria-label={name}
                    className="w-11 h-11 rounded-lg bg-ink-800 hover:bg-ink-700 flex items-center justify-center text-ink-200 hover:text-white"
                  >
                    <Icon aria-hidden="true" />
                  </a>
                ))}
              </div>
            </section>
          </aside>
        </div>
      </main>
      <Footer />
    </>
  );
}
