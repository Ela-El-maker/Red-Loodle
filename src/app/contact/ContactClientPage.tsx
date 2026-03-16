'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

interface ContactClientPageProps {
  siteName: string;
  tagline: string;
}

interface FormData {
  name: string;
  email: string;
  subject: string;
  message: string;
  inquiryType: string;
  website: string;
}

interface FormErrors {
  name?: string;
  email?: string;
  subject?: string;
  message?: string;
}

export default function ContactClientPage({ siteName, tagline }: ContactClientPageProps) {
  const [form, setForm] = useState<FormData>({
    name: '',
    email: '',
    subject: '',
    message: '',
    inquiryType: 'General',
    website: '',
  });
  const [startedAtMs] = useState(() => Date.now());
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [isClientReady, setIsClientReady] = useState(false);

  useEffect(() => {
    setIsClientReady(true);
  }, []);

  function validate(): boolean {
    const newErrors: FormErrors = {};
    if (!form.name.trim()) newErrors.name = 'Name is required.';
    if (!form.email.trim()) {
      newErrors.email = 'Email is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      newErrors.email = 'Enter a valid email address.';
    }
    if (!form.subject.trim()) newErrors.subject = 'Subject is required.';
    if (!form.message.trim()) newErrors.message = 'Message is required.';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!validate()) return;

    setSubmitError('');
    setIsSubmitting(true);
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name.trim(),
          email: form.email.trim(),
          subject: form.subject.trim(),
          message: form.message.trim(),
          inquiryType: form.inquiryType,
          website: form.website,
          startedAtMs,
        }),
      });

      if (!response.ok) {
        const payload = (await response.json().catch(() => null)) as { error?: string } | null;
        throw new Error(payload?.error || 'Failed to send message. Please try again.');
      }

      setSubmitted(true);
    } catch (error) {
      setSubmitError(
        error instanceof Error ? error.message : 'Failed to send message. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleChange(
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name as keyof FormErrors]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  }

  const inputClass = (field: keyof FormErrors) =>
    `w-full bg-[#111111] border ${
      errors[field] ? 'border-red-500' : 'border-indigo/20'
    } rounded-brutal px-4 py-3 font-mono text-[13px] text-raw-white placeholder-zinc-lighter focus:outline-none focus:border-indigo/60 transition-colors`;

  return (
    <main className="flex-1 pt-28 pb-20">
      <div className="max-w-2xl mx-auto px-6">
        <div className="mb-10">
          <div className="font-mono text-[10px] tracking-[0.35em] uppercase text-indigo-bright mb-3">
            {'>'} REACH OUT
          </div>
          <h1 className="font-mono text-4xl font-bold tracking-[-0.02em] text-raw-white mb-4">
            CONTACT
          </h1>
          <p className="font-mono text-[13px] text-muted leading-relaxed">
            {`Reach ${siteName}. ${tagline}`}
          </p>
        </div>

        {submitted ? (
          <div className="border border-indigo/25 bg-indigo/5 rounded-brutal p-10 text-center">
            <div className="font-mono text-[10px] tracking-[0.35em] uppercase text-indigo-bright mb-4">
              {'>'} CONFIRMED
            </div>
            <h2 className="font-mono text-2xl font-bold text-raw-white mb-4">MESSAGE SENT</h2>
            <p className="font-mono text-[13px] text-muted mb-8 leading-relaxed">
              {`Thanks for reaching out to ${siteName}. I read every message and will get back to you if a reply is warranted.`}
            </p>
            <Link
              href="/home"
              className="font-mono text-[11px] tracking-[0.2em] uppercase text-indigo-bright hover:text-raw-white transition-colors inline-flex items-center gap-2"
            >
              Back to Home {'->'}
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="space-y-5">
            <input
              type="text"
              name="website"
              value={form.website}
              onChange={handleChange}
              autoComplete="off"
              tabIndex={-1}
              aria-hidden="true"
              className="hidden"
            />
            {submitError ? (
              <div className="font-mono text-[11px] text-red-400 border border-red-500/30 bg-red-500/10 rounded-brutal px-3 py-2">
                {submitError}
              </div>
            ) : null}
            <div>
              <label
                htmlFor="contact-name"
                className="font-mono text-[10px] tracking-[0.25em] uppercase text-zinc-lighter block mb-2"
              >
                Name <span className="text-red-500">*</span>
              </label>
              <input
                id="contact-name"
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Your name"
                className={inputClass('name')}
              />
              {errors.name && (
                <p className="font-mono text-[10px] text-red-500 mt-1.5">{errors.name}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="contact-email"
                className="font-mono text-[10px] tracking-[0.25em] uppercase text-zinc-lighter block mb-2"
              >
                Email <span className="text-red-500">*</span>
              </label>
              <input
                id="contact-email"
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="you@example.com"
                className={inputClass('email')}
              />
              {errors.email && (
                <p className="font-mono text-[10px] text-red-500 mt-1.5">{errors.email}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="contact-subject"
                className="font-mono text-[10px] tracking-[0.25em] uppercase text-zinc-lighter block mb-2"
              >
                Subject <span className="text-red-500">*</span>
              </label>
              <input
                id="contact-subject"
                type="text"
                name="subject"
                value={form.subject}
                onChange={handleChange}
                placeholder="What's this about?"
                className={inputClass('subject')}
              />
              {errors.subject && (
                <p className="font-mono text-[10px] text-red-500 mt-1.5">{errors.subject}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="contact-inquiry-type"
                className="font-mono text-[10px] tracking-[0.25em] uppercase text-zinc-lighter block mb-2"
              >
                Inquiry Type
              </label>
              <select
                id="contact-inquiry-type"
                name="inquiryType"
                value={form.inquiryType}
                onChange={handleChange}
                className="w-full bg-[#111111] border border-indigo/20 rounded-brutal px-4 py-3 font-mono text-[13px] text-raw-white focus:outline-none focus:border-indigo/60 transition-colors appearance-none cursor-pointer"
              >
                <option value="General">General</option>
                <option value="Collaboration">Collaboration</option>
                <option value="Feedback">Feedback</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="contact-message"
                className="font-mono text-[10px] tracking-[0.25em] uppercase text-zinc-lighter block mb-2"
              >
                Message <span className="text-red-500">*</span>
              </label>
              <textarea
                id="contact-message"
                name="message"
                value={form.message}
                onChange={handleChange}
                placeholder="Write your message here..."
                rows={6}
                style={{ minHeight: '160px' }}
                className={`${inputClass('message')} resize-y`}
              />
              {errors.message && (
                <p className="font-mono text-[10px] text-red-500 mt-1.5">{errors.message}</p>
              )}
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={isSubmitting || !isClientReady}
                className="w-full sm:w-auto px-8 py-3.5 bg-indigo/90 hover:bg-indigo border border-indigo text-raw-white font-mono text-[12px] tracking-[0.2em] uppercase rounded-brutal transition-colors"
              >
                {isSubmitting ? 'Sending...' : `Send Message ${'->'}`}
              </button>
            </div>
          </form>
        )}
      </div>
    </main>
  );
}
