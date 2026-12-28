import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const SITE_URL = 'https://rido-ngo.vercel.app';

const ROUTE_META = {
  '/': {
    title: 'RIDO | Rural Integrated Development Organisation — Tamil Nadu',
    description:
      'RIDO (Rural Integrated Development Organisation) is a non-profit trust in Tamil Nadu supporting children’s education, nutritious meal drives, community healthcare, and volunteer action.'
  },
  '/about': {
    title: 'About Us | RIDO Tamil Nadu',
    description:
      'Learn about RIDO’s mission, vision, values, and grassroots community service journey in Tamil Nadu.'
  },
  '/causes': {
    title: 'Our Activities & Causes | RIDO',
    description:
      'Explore RIDO’s active community causes in education, nutrition relief, healthcare outreach, and volunteer welfare.'
  },
  '/programs': {
    title: 'Programs | RIDO',
    description:
      'Discover RIDO’s ongoing community programs supporting children, elders, and families across Tamil Nadu.'
  },
  '/events': {
    title: 'Community Events & Volunteer Drives | RIDO Tamil Nadu',
    description:
      'Explore RIDO (Rural Integrated Development Organisation) community events, volunteer drives, educational activities, healthcare initiatives, and social welfare programmes in Dharmapuri District, Tamil Nadu.'
  },
  '/volunteer': {
    title: 'Become a Volunteer | RIDO',
    description:
      'Register to volunteer with RIDO in education, community nutrition, healthcare camps, and local outreach.'
  },
  '/donate': {
    title: 'Donate Now via WhatsApp | RIDO',
    description:
      'Submit a donation request via WhatsApp to support RIDO’s education, meal relief, and healthcare initiatives.'
  },
  '/contact': {
    title: 'Contact Us | RIDO',
    description:
      'Get in touch with RIDO for volunteering, donations, field visits, or community partnership inquiries.'
  }
};

const setMetaTag = (attr, key, content) => {
  let el = document.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
};

export const SeoHead = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    const isAdmin = pathname.startsWith('/admin');
    const cleanPath = pathname === '/' ? '/' : pathname.replace(/\/+$/, '');
    const meta = ROUTE_META[cleanPath] || {
      title: isAdmin
        ? 'Admin Portal | RIDO'
        : 'RIDO | Community Service in Tamil Nadu',
      description:
        'RIDO supports education, nutrition, healthcare, and volunteer welfare across Tamil Nadu.'
    };

    document.title = meta.title;
    setMetaTag('name', 'description', meta.description);
    setMetaTag('name', 'robots', isAdmin ? 'noindex, nofollow' : 'index, follow');
    setMetaTag('property', 'og:site_name', 'RIDO');
    setMetaTag('property', 'og:title', meta.title);
    setMetaTag('property', 'og:description', meta.description);
    setMetaTag('property', 'og:url', `${SITE_URL}${cleanPath}`);

    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', `${SITE_URL}${cleanPath}`);
  }, [pathname]);

  return null;
};

export default SeoHead;
