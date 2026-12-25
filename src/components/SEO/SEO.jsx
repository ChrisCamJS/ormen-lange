import { useEffect } from 'react';
import { useContent } from '../../context/ContentContext';

function setMeta(selector, attr, value) {
  if (!value) return;
  let el = document.head.querySelector(selector);
  if (!el) {
    el = document.createElement('meta');
    if (selector.includes('property=')) {
      const match = selector.match(/property="([^"]+)"/);
      if (match) el.setAttribute('property', match[1]);
    } else if (selector.includes('name=')) {
      const match = selector.match(/name="([^"]+)"/);
      if (match) el.setAttribute('name', match[1]);
    }
    document.head.appendChild(el);
  }
  el.setAttribute(attr, value);
}

function setCanonical(url) {
  let link = document.head.querySelector('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', url);
}

export default function SEO({ title, description, path = '/', image, noIndex = false }) {
  const { content } = useContent();
  const { seo, brand } = content;

  useEffect(() => {
    const pageTitle = title ? `${title} | ${brand.name}` : seo.defaultTitle;
    const pageDesc = description || seo.defaultDescription;
    const baseUrl = (seo.siteUrl || window.location.origin).replace(/\/$/, '');
    const pageUrl = `${baseUrl}${path.startsWith('/') ? path : `/${path}`}`;
    const pageImage = image || seo.ogImage;

    document.title = pageTitle;
    setMeta('meta[name="title"]', 'content', pageTitle);
    setMeta('meta[name="description"]', 'content', pageDesc);
    setMeta('meta[name="keywords"]', 'content', seo.keywords);
    setMeta('meta[name="robots"]', 'content', noIndex ? 'noindex, nofollow' : 'index, follow');
    setCanonical(pageUrl);

    // Open Graph
    setMeta('meta[property="og:site_name"]', 'content', brand.name);
    setMeta('meta[property="og:title"]', 'content', pageTitle);
    setMeta('meta[property="og:description"]', 'content', pageDesc);
    setMeta('meta[property="og:url"]', 'content', pageUrl);
    setMeta('meta[property="og:image"]', 'content', pageImage);

    // Twitter Card
    setMeta('meta[name="twitter:title"]', 'content', pageTitle);
    setMeta('meta[name="twitter:description"]', 'content', pageDesc);
    setMeta('meta[name="twitter:url"]', 'content', pageUrl);
    setMeta('meta[name="twitter:image"]', 'content', pageImage);
    setMeta('meta[name="twitter:site"]', 'content', seo.twitterHandle);
  }, [title, description, path, image, noIndex, seo, brand.name]);

  return null;
}
