import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useApp } from '../context/AppContext';

interface SEOHeadProps {
  title: string;
  description: string;
}

export const SEOHead: React.FC<SEOHeadProps> = ({ title, description }) => {
  const location = useLocation();
  const { publicConfig } = useApp();

  useEffect(() => {
    document.title = title;

    const setMeta = (selector: string, attr: string, value: string) => {
      let el = document.querySelector(selector);
      if (!el) {
        el = document.createElement('meta');
        const key = selector.includes('property=') ? 'property' : 'name';
        const valMatch = selector.match(/="([^"]+)"/);
        if (valMatch) el.setAttribute(key, valMatch[1]);
        document.head.appendChild(el);
      }
      el.setAttribute(attr, value);
    };

    setMeta('meta[name="description"]', 'content', description);
    setMeta('meta[property="og:title"]', 'content', title);
    setMeta('meta[property="og:description"]', 'content', description);
    setMeta('meta[name="twitter:title"]', 'content', title);
    setMeta('meta[name="twitter:description"]', 'content', description);

    const base = publicConfig?.siteSettings.canonicalUrl?.replace(/\/+$/, '') || window.location.origin;
    const canonicalUrl = `${base}${location.pathname}`;
    let link = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!link) {
      link = document.createElement('link');
      link.rel = 'canonical';
      document.head.appendChild(link);
    }
    link.href = canonicalUrl;
    setMeta('meta[property="og:url"]', 'content', canonicalUrl);
  }, [title, description, location.pathname, publicConfig?.siteSettings.canonicalUrl]);

  return null;
};
