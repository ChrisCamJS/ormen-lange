import { Link } from 'react-router-dom';
import { useTheme } from '../../context/ThemeContext';
import { useContent } from '../../context/ContentContext';

export default function Footer() {
  const { isDark, toggleMode } = useTheme();
  const { content } = useContent();
  const currentYear = new Date().getFullYear();
  const brandName = content.brand?.name || 'Ormen Lange Digital';
  const footerCredit = content.brand?.footerCredit || 'Crafted with Ormen Lange Template';

  return (
    <footer className="border-t border-border bg-surface text-text-muted mt-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 text-center">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 pb-8 border-b border-border justify-items-center">
          {/* Brand summary */}
          <div className="lg:col-span-2 flex flex-col items-center">
            <Link to="/" className="inline-flex items-center gap-2 font-bold text-text-main text-lg">
              <span
                aria-hidden="true"
                className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-primary text-white text-xs font-extrabold"
              >
                {brandName.charAt(0).toUpperCase()}
              </span>
              {brandName}
            </Link>
            <p className="mt-3 text-sm max-w-md leading-relaxed">
              {content.brand?.tagline}
            </p>
          </div>

          {/* Site links */}
          <div className="flex flex-col items-center">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-text-main mb-3">
              Navigation
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/" className="hover:text-primary transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-primary transition-colors">
                  About
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-primary transition-colors">
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          {/* Utilities: Sitemaps, Admin & Theme toggle */}
          <div className="flex flex-col items-center">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-text-main mb-3">
              Resources
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/sitemap" className="hover:text-primary transition-colors">
                  HTML Sitemap
                </Link>
              </li>
              <li>
                <a
                  href="/api/sitemap.xml"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-primary transition-colors"
                >
                  XML Sitemap
                </a>
              </li>
              <li>
                <Link to="/admin" className="hover:text-primary transition-colors">
                  Admin Login
                </Link>
              </li>
            </ul>

            <button
              type="button"
              onClick={toggleMode}
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              className="mt-4 inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-border bg-surface-alt text-text-main text-xs font-medium hover:border-primary transition-colors cursor-pointer"
            >
              {isDark ? (
                <>
                  <svg className="h-4 w-4 text-amber-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                    <circle cx="12" cy="12" r="4" />
                    <path strokeLinecap="round" d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32l1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32l1.41-1.41" />
                  </svg>
                  Light Mode
                </>
              ) : (
                <>
                  <svg className="h-4 w-4 text-primary" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z" />
                  </svg>
                  Dark Mode
                </>
              )}
            </button>
          </div>
        </div>

        <div className="pt-6 flex flex-col items-center justify-center gap-2 text-xs text-center">
          <p>
            &copy; {currentYear} {brandName}. All rights reserved.
          </p>
          <p>{footerCredit}</p>
        </div>
      </div>
    </footer>
  );
}
