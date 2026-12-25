import { Link } from 'react-router-dom';
import SEO from '../components/SEO/SEO';
import { useContent } from '../context/ContentContext';

const AVATAR_GRADIENTS = [
  'from-blue-500 to-indigo-600',
  'from-emerald-500 to-teal-600',
  'from-amber-500 to-orange-600',
];

export default function About() {
  const { content } = useContent();
  const { about } = content;

  return (
    <>
      <SEO
        title="About"
        description={about.heroSubtitle}
        path="/about"
      />

      {/* Intro */}
      <section className="border-b border-border bg-surface-alt/40">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-primary/10 text-primary">
            About Us
          </span>
          <h1 className="mt-4 text-3xl sm:text-5xl font-extrabold tracking-tight text-text-main max-w-3xl leading-tight">
            {about.heroTitle}
          </h1>
          <p className="mt-5 text-lg text-text-muted max-w-2xl leading-relaxed">
            {about.heroSubtitle}
          </p>
        </div>
      </section>

      {/* Mission */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5">
            <h2 className="text-2xl sm:text-3xl font-bold text-text-main">
              {about.missionTitle}
            </h2>
            <p className="mt-4 text-base text-text-muted leading-relaxed">
              {about.missionBody}
            </p>
          </div>
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-5">
            {(about.values || []).map((val) => (
              <article
                key={val.title}
                className="rounded-2xl border border-border bg-surface p-5 shadow-sm"
              >
                <h3 className="text-base font-semibold text-text-main">{val.title}</h3>
                <p className="mt-2 text-sm text-text-muted leading-relaxed">{val.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Team */}
      <section className="border-t border-border bg-surface-alt/40">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="max-w-2xl">
            <h2 className="text-2xl sm:text-3xl font-bold text-text-main">Meet the Demo Team</h2>
            <p className="mt-2 text-sm text-text-muted">
              Placeholder profiles ready to swap out for your client’s leadership or team members.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {(about.team || []).map((member, idx) => (
              <article
                key={member.name}
                className="rounded-2xl border border-border bg-surface p-6 shadow-sm"
              >
                <div
                  aria-hidden="true"
                  className={`h-14 w-14 rounded-2xl bg-gradient-to-br ${AVATAR_GRADIENTS[idx % AVATAR_GRADIENTS.length]} text-white font-bold text-lg flex items-center justify-center mb-4`}
                >
                  {member.name
                    .split(' ')
                    .map((n) => n[0])
                    .join('')
                    .slice(0, 2)}
                </div>
                <h3 className="text-lg font-semibold text-text-main">{member.name}</h3>
                <p className="text-xs font-semibold uppercase tracking-wider text-primary mt-1">
                  {member.role}
                </p>
                <p className="mt-3 text-sm text-text-muted leading-relaxed">{member.bio}</p>
              </article>
            ))}
          </div>

          <div className="mt-12 text-center">
            <Link
              to="/contact"
              className="inline-flex items-center px-6 py-3 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-primary-hover transition-colors shadow-sm"
            >
              Work With Us
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
