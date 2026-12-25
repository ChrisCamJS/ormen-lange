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
    <footer className="border-t border-border bg-surface text-text-muted mt-10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 text-center space-y-3">
        {/* Inline centered links + theme toggle */}
        <nav
          aria-label="Footer navigation"
          className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm"
        >
          <Link to="/" className="font-semibold text-text-main hover:text-primary transition-colors">
            {brandName}
          </Link>
          <span aria-hidden="true" className="hidden sm:inline text-border">·</span>
          <Link to="/" className="hover:text-primary transition-colors">
            Home
          </Link>
          <Link to="/about" className="hover:text-primary transition-colors">
            About
          </Link>
          <Link to="/contact" className="hover:text-primary transition-colors">
            Contact
          </Link>
          <span aria-hidden="true" className="hidden sm:inline text-border">·</span>
          <Link to="/sitemap" className="hover:text-primary transition-colors">
            HTML Sitemap
          </Link>
          <a
            href="/api/sitemap.xml"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-primary transition-colors"
          >
            XML Sitemap
          </a>
          <Link to="/admin" className="hover:text-primary transition-colors">
            Admin Login
          </Link>
          <button
            type="button"
            onClick={toggleMode}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-border bg-surface-alt text-text-main text-xs font-medium hover:border-primary transition-colors cursor-pointer"
          >
            {isDark ? (
              <>
                <svg className="h-3.5 w-3.5 text-amber-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                  <circle cx="12" cy="12" r="4" />
                  <path strokeLinecap="round" d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32l1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32l1.41-1.41" />
                </svg>
                Light
              </>
            ) : (
              <>
                <svg className="h-3.5 w-3.5 text-primary" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z" />
                </svg>
                Dark
              </>
            )}
          </button>
        </nav>

        {/* Compact centered copyright & credit */}
        <div className="pt-2 border-t border-border/60 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs">
          <p>
            &copy; {currentYear} {brandName}. All rights reserved.
          </p>
          <span aria-hidden="true" className="hidden sm:inline text-border">·</span>
          <p>{footerCredit}</p>
        </div>
      </div>
    </footer>
  );
}
