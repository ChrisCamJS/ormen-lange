import { useState } from 'react';
import { Link } from 'react-router-dom';
import SEO from '../components/SEO/SEO';
import { useContent } from '../context/ContentContext';

const FEATURE_ICONS = [
  <path key="bolt" strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />,
  <path key="globe" strokeLinecap="round" strokeLinejoin="round" d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9" />,
  <path key="sliders" strokeLinecap="round" strokeLinejoin="round" d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />,
  <path key="moon" strokeLinecap="round" strokeLinejoin="round" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />,
];

const DEMO_CARDS = [
  { id: 'demo-1', title: 'Responsive Marketing Site', subtitle: 'Mobile-first grid & fast LCP', gradient: 'from-blue-600 via-indigo-600 to-violet-600' },
  { id: 'demo-2', title: 'Adaptive Dark Mode UI', subtitle: 'Custom CSS token theming', gradient: 'from-slate-800 via-slate-900 to-blue-950' },
  { id: 'demo-3', title: 'Headless Content & Media', subtitle: 'Auto-optimized WebP pipeline', gradient: 'from-emerald-600 via-teal-600 to-cyan-600' },
];

export default function Home() {
  const { content } = useContent();
  const { home, images, brand } = content;
  const [activeImage, setActiveImage] = useState(null);

  const hasUploadedImages = Array.isArray(images) && images.length > 0;

  return (
    <>
      <SEO path="/" />

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-border">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-accent/10 pointer-events-none"
        />
        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 lg:py-28">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7">
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-primary/10 text-primary border border-primary/20">
                {home.badge}
              </span>
              <h1 className="mt-5 text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-text-main leading-[1.08]">
                {home.heroTitle}
              </h1>
              <p className="mt-6 text-lg sm:text-xl text-text-muted max-w-2xl leading-relaxed">
                {home.heroSubtitle}
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  to="/contact"
                  className="inline-flex items-center justify-center px-6 py-3 rounded-xl bg-primary text-white font-semibold text-sm hover:bg-primary-hover transition-colors shadow-sm"
                >
                  {home.primaryCta}
                </Link>
                <a
                  href="#showcase"
                  className="inline-flex items-center justify-center px-6 py-3 rounded-xl bg-surface border border-border text-text-main font-semibold text-sm hover:border-primary hover:text-primary transition-colors"
                >
                  {home.secondaryCta}
                </a>
              </div>
            </div>

            {/* Hero Visual */}
            <div className="lg:col-span-5">
              {home.heroImage ? (
                <div className="rounded-2xl overflow-hidden border border-border shadow-xl bg-surface">
                  <img
                    src={home.heroImage}
                    alt={`${brand.name} hero showcase`}
                    width={800}
                    height={600}
                    className="w-full h-72 sm:h-80 object-cover"
                    decoding="async"
                  />
                </div>
              ) : (
                <div className="relative rounded-2xl border border-border bg-surface p-6 shadow-xl">
                  <div className="flex items-center gap-1.5 mb-5">
                    <span className="h-3 w-3 rounded-full bg-rose-400" />
                    <span className="h-3 w-3 rounded-full bg-amber-400" />
                    <span className="h-3 w-3 rounded-full bg-emerald-400" />
                    <span className="ml-auto text-[11px] font-mono text-text-muted">lighthouse-ready</span>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="rounded-xl bg-gradient-to-br from-primary to-primary-hover p-5 text-white">
                      <p className="text-3xl font-extrabold">99</p>
                      <p className="mt-1 text-xs opacity-90">Performance</p>
                    </div>
                    <div className="rounded-xl bg-surface-alt border border-border p-5">
                      <p className="text-3xl font-extrabold text-emerald-500">100</p>
                      <p className="mt-1 text-xs text-text-muted">Accessibility</p>
                    </div>
                    <div className="rounded-xl bg-surface-alt border border-border p-5">
                      <p className="text-3xl font-extrabold text-primary">100</p>
                      <p className="mt-1 text-xs text-text-muted">Best Practices</p>
                    </div>
                    <div className="rounded-xl bg-surface-alt border border-border p-5">
                      <p className="text-3xl font-extrabold text-accent">100</p>
                      <p className="mt-1 text-xs text-text-muted">SEO &amp; OG Tags</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Stats strip */}
          <dl className="mt-14 pt-8 border-t border-border grid grid-cols-1 sm:grid-cols-3 gap-6">
            {(home.stats || []).map((stat) => (
              <div key={stat.label} className="flex flex-col">
                <dt className="text-sm text-text-muted order-2 mt-1">{stat.label}</dt>
                <dd className="text-3xl font-extrabold tracking-tight text-text-main order-1">
                  {stat.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Features Section */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="max-w-2xl">
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-text-main">
            {home.featuresTitle}
          </h2>
          <p className="mt-3 text-base text-text-muted leading-relaxed">
            {home.featuresSubtitle}
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {(home.features || []).map((feature, idx) => (
            <article
              key={feature.title}
              className="rounded-2xl border border-border bg-surface p-6 shadow-sm hover:shadow-md hover:border-primary/40 transition-all"
            >
              <div className="h-11 w-11 rounded-xl bg-primary/10 text-primary flex items-center justify-center mb-4">
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  {FEATURE_ICONS[idx % FEATURE_ICONS.length]}
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-text-main">{feature.title}</h3>
              <p className="mt-2 text-sm text-text-muted leading-relaxed">{feature.description}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Showcase / Gallery Section */}
      <section id="showcase" className="bg-surface-alt/60 border-y border-border">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="max-w-2xl">
              <h2 className="text-3xl font-bold tracking-tight text-text-main">
                {home.galleryTitle}
              </h2>
              <p className="mt-2 text-base text-text-muted">{home.gallerySubtitle}</p>
            </div>
            <Link
              to="/about"
              className="text-sm font-semibold text-primary hover:text-primary-hover transition-colors"
            >
              Learn how we work →
            </Link>
          </div>

          {hasUploadedImages ? (
            <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {images.map((img) => (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => setActiveImage(img)}
                  className="group text-left rounded-2xl overflow-hidden border border-border bg-surface shadow-sm hover:shadow-lg transition-all cursor-pointer"
                >
                  <div className="aspect-[4/3] overflow-hidden bg-surface-alt">
                    <img
                      src={img.thumbUrl || img.url}
                      alt={img.alt || 'Showcase image'}
                      width={img.width || 480}
                      height={img.height || 360}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  {(img.caption || img.alt) && (
                    <div className="p-4">
                      <p className="text-sm font-medium text-text-main truncate">
                        {img.caption || img.alt}
                      </p>
                    </div>
                  )}
                </button>
              ))}
            </div>
          ) : (
            <div className="mt-10 grid grid-cols-1 sm:grid-cols-3 gap-6">
              {DEMO_CARDS.map((card) => (
                <div
                  key={card.id}
                  className={`rounded-2xl p-6 h-56 flex flex-col justify-end text-white bg-gradient-to-br ${card.gradient} shadow-sm`}
                >
                  <p className="text-lg font-bold">{card.title}</p>
                  <p className="text-sm opacity-90 mt-1">{card.subtitle}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Closing CTA */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="rounded-3xl bg-gradient-to-r from-primary to-primary-hover text-white p-8 sm:p-12 lg:p-14 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 shadow-lg">
          <div className="max-w-2xl">
            <h2 className="text-2xl sm:text-4xl font-bold tracking-tight">{home.ctaTitle}</h2>
            <p className="mt-3 text-base sm:text-lg opacity-90 leading-relaxed">
              {home.ctaSubtitle}
            </p>
          </div>
          <Link
            to="/contact"
            className="shrink-0 inline-flex items-center px-6 py-3 rounded-xl bg-white text-slate-900 font-semibold text-sm hover:bg-slate-100 transition-colors shadow-sm"
          >
            {home.ctaButton}
          </Link>
        </div>
      </section>

      {/* Lightbox modal for uploaded gallery images */}
      {activeImage && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeImage.alt || 'Image preview'}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setActiveImage(null)}
        >
          <div
            className="relative max-w-4xl w-full bg-surface rounded-2xl overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setActiveImage(null)}
              aria-label="Close preview"
              className="absolute top-3 right-3 h-9 w-9 rounded-full bg-black/60 text-white flex items-center justify-center hover:bg-black/80 cursor-pointer"
            >
              ×
            </button>
            <img
              src={activeImage.url}
              alt={activeImage.alt || 'Full size preview'}
              className="w-full max-h-[80vh] object-contain bg-black"
            />
            {(activeImage.caption || activeImage.alt) && (
              <p className="p-4 text-sm text-text-main">{activeImage.caption || activeImage.alt}</p>
            )}
          </div>
        </div>
      )}
    </>
  );
}
