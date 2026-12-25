import { useState } from 'react';
import SEO from '../components/SEO/SEO';
import { useContent } from '../context/ContentContext';
import { useToast } from '../context/toastStore';
import { apiClient } from '../services/api';

export default function Contact() {
  const { content } = useContent();
  const { addToast } = useToast();
  const { contact, brand } = content;

  const [form, setForm] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
    website: '', // honeypot field for spam bots
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errorMsg) setErrorMsg('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg('');

    try {
      const res = await apiClient.post('/contact', form);
      addToast(res?.message || 'Message sent successfully!', 'success');
      setSubmitted(true);
      setForm({ name: '', email: '', subject: '', message: '', website: '' });
    } catch (err) {
      const msg = err.message || 'Could not send message. Please check that the PHP API is running.';
      setErrorMsg(msg);
      addToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <SEO title="Contact" description={contact.heroSubtitle} path="/contact" />

      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="max-w-2xl">
          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-primary/10 text-primary">
            Contact Us
          </span>
          <h1 className="mt-4 text-3xl sm:text-5xl font-extrabold tracking-tight text-text-main leading-tight">
            {contact.heroTitle}
          </h1>
          <p className="mt-4 text-lg text-text-muted leading-relaxed">
            {contact.heroSubtitle}
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Contact details */}
          <aside className="lg:col-span-4 space-y-4">
            {[
              { label: 'Email', value: brand.email },
              { label: 'Phone', value: brand.phone },
              { label: 'Location', value: brand.location },
              { label: 'Hours', value: brand.hours },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-2xl border border-border bg-surface p-5 shadow-sm"
              >
                <p className="text-xs font-semibold uppercase tracking-wider text-text-muted">
                  {item.label}
                </p>
                <p className="mt-1 text-sm font-medium text-text-main break-words">
                  {item.value}
                </p>
              </div>
            ))}
            <p className="text-xs text-text-muted px-1">{contact.responseNote}</p>
          </aside>

          {/* Form */}
          <div className="lg:col-span-8 rounded-2xl border border-border bg-surface p-6 sm:p-8 shadow-sm">
            {submitted ? (
              <div className="text-center py-10">
                <div className="mx-auto h-12 w-12 rounded-full bg-emerald-500/15 text-emerald-500 flex items-center justify-center mb-4">
                  <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <h2 className="text-xl font-bold text-text-main">Thanks for reaching out!</h2>
                <p className="mt-2 text-sm text-text-muted max-w-md mx-auto">
                  Your message has been saved to the inbox and can be viewed or replied to from the Admin Dashboard.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="mt-6 px-5 py-2.5 rounded-xl border border-border text-sm font-semibold text-text-main hover:border-primary hover:text-primary transition-colors cursor-pointer"
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                {/* Hidden honeypot input */}
                <div className="hidden" aria-hidden="true">
                  <label htmlFor="website">Website</label>
                  <input
                    id="website"
                    name="website"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={form.website}
                    onChange={handleChange}
                  />
                </div>

                {errorMsg && (
                  <div
                    role="alert"
                    className="rounded-xl border border-rose-500/40 bg-rose-500/10 text-rose-600 dark:text-rose-400 px-4 py-3 text-sm"
                  >
                    {errorMsg}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label htmlFor="name" className="block text-sm font-medium text-text-main mb-1.5">
                      Full Name
                    </label>
                    <input
                      id="name"
                      name="name"
                      type="text"
                      required
                      minLength={2}
                      value={form.name}
                      onChange={handleChange}
                      placeholder="Alex Rivera"
                      className="w-full rounded-xl border border-border bg-body px-3.5 py-2.5 text-sm text-text-main placeholder:text-text-muted/70 focus:border-primary focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="email" className="block text-sm font-medium text-text-main mb-1.5">
                      Email Address
                    </label>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      required
                      value={form.email}
                      onChange={handleChange}
                      placeholder="you@company.com"
                      className="w-full rounded-xl border border-border bg-body px-3.5 py-2.5 text-sm text-text-main placeholder:text-text-muted/70 focus:border-primary focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="subject" className="block text-sm font-medium text-text-main mb-1.5">
                    Subject
                  </label>
                  <input
                    id="subject"
                    name="subject"
                    type="text"
                    required
                    minLength={2}
                    value={form.subject}
                    onChange={handleChange}
                    placeholder="New website project"
                    className="w-full rounded-xl border border-border bg-body px-3.5 py-2.5 text-sm text-text-main placeholder:text-text-muted/70 focus:border-primary focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="message" className="block text-sm font-medium text-text-main mb-1.5">
                    Message
                  </label>
                  <textarea
                    id="message"
                    name="message"
                    required
                    minLength={10}
                    rows={5}
                    value={form.message}
                    onChange={handleChange}
                    placeholder="Tell us about your project, timeline, and goals..."
                    className="w-full rounded-xl border border-border bg-body px-3.5 py-2.5 text-sm text-text-main placeholder:text-text-muted/70 focus:border-primary focus:outline-none resize-y"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center justify-center px-6 py-3 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-primary-hover disabled:opacity-60 transition-colors cursor-pointer"
                >
                  {submitting ? 'Sending…' : 'Send Message'}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
