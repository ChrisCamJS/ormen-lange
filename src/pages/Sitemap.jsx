import { Link } from 'react-router-dom';
import SEO from '../components/SEO/SEO';
import { useContent } from '../context/ContentContext';

const PUBLIC_PAGES = [
  { path: '/', label: 'Home', description: 'Main landing page, highlights, showcase gallery, and call to action.' },
  { path: '/about', label: 'About', description: 'Studio overview, mission statement, core values, and demo team.' },
  { path: '/contact', label: 'Contact', description: 'Contact information and submission form wired to the PHP API.' },
  { path: '/sitemap', label: 'HTML Sitemap', description: 'Accessible directory of all public pages on this site.' },
];

export default function Sitemap() {
  const { content } = useContent();

  return (
    <>
      <SEO
        title="Sitemap"
        description={`Browse all pages on ${content.brand.name}.`}
        path="/sitemap"
      />

      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-primary/10 text-primary">
          Directory
        </span>
        <h1 className="mt-4 text-3xl sm:text-4xl font-extrabold tracking-tight text-text-main">
          Site Map
        </h1>
        <p className="mt-3 text-base text-text-muted">
          A complete overview of public pages on {content.brand.name}. Search engines can also read the{' '}
          <a
            href="/api/sitemap.xml"
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary underline hover:text-primary-hover"
          >
            dynamic XML sitemap
          </a>{' '}
          or the{' '}
          <a
            href="/sitemap.xml"
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary underline hover:text-primary-hover"
          >
            static XML sitemap
          </a>
          .
        </p>

        <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {PUBLIC_PAGES.map((page) => (
            <Link
              key={page.path}
              to={page.path}
              className="rounded-2xl border border-border bg-surface p-5 shadow-sm hover:border-primary/50 hover:shadow-md transition-all"
            >
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-lg font-semibold text-text-main">{page.label}</h2>
                <span className="text-xs font-mono text-text-muted">{page.path}</span>
              </div>
              <p className="mt-2 text-sm text-text-muted leading-relaxed">{page.description}</p>
            </Link>
          ))}
        </div>

        <div className="mt-10 rounded-2xl border border-border bg-surface-alt/50 p-6">
          <h2 className="text-base font-semibold text-text-main">Site Administration</h2>
          <p className="mt-1 text-sm text-text-muted">
            Authorized site owners can manage content, color themes, optimized images, and contact submissions here.
          </p>
          <Link
            to="/admin"
            className="mt-3 inline-flex items-center text-sm font-semibold text-primary hover:text-primary-hover"
          >
            Go to Admin Login →
          </Link>
        </div>
      </section>
    </>
  );
}
