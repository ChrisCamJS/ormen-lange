import { Link } from 'react-router-dom';
import SEO from '../components/SEO/SEO';

export default function NotFound() {
  return (
    <>
      <SEO title="Page Not Found" noIndex />
      <section className="max-w-2xl mx-auto px-4 sm:px-6 py-24 text-center">
        <p className="text-6xl font-extrabold text-primary">404</p>
        <h1 className="mt-4 text-3xl font-bold text-text-main">Page not found</h1>
        <p className="mt-3 text-base text-text-muted">
          The page you are looking for doesn’t exist or may have been moved.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            to="/"
            className="px-5 py-2.5 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-primary-hover transition-colors"
          >
            Back to Home
          </Link>
          <Link
            to="/sitemap"
            className="px-5 py-2.5 rounded-xl border border-border bg-surface text-text-main text-sm font-semibold hover:border-primary hover:text-primary transition-colors"
          >
            View Sitemap
          </Link>
        </div>
      </section>
    </>
  );
}
