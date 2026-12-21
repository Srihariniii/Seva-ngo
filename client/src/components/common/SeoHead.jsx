import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const SITE_URL = 'https://www.sevangofoundation.org';

const ROUTE_META = {
  '/': {
    title: 'Seva NGO | Community Service, Education & Welfare in Tamil Nadu',
    description:
      'Seva NGO is a registered non-profit trust in Tamil Nadu supporting education, nutritious meal drives, community healthcare, and volunteer action.'
  },
  '/about': {
    title: 'About Us | Seva NGO Tamil Nadu',
    description:
      'Learn about Seva NGO’s mission, vision, values, and grassroots community service journey in Tamil Nadu.'
  },
  '/causes': {
    title: 'Our Activities & Causes | Seva NGO',
    description:
      'Explore Seva NGO’s active community causes in education, nutrition relief, healthcare outreach, and volunteer welfare.'
  },
  '/programs': {
    title: 'Programs | Seva NGO',
    description:
      'Discover Seva NGO’s ongoing community programs supporting children, elders, and families across Tamil Nadu.'
  },
  '/events': {
    title: 'Events & Drives | Seva NGO',
    description:
      'Join upcoming Seva NGO health camps, food distribution drives, education kits, and tree plantation events.'
  },
  '/volunteer': {
    title: 'Become a Volunteer | Seva NGO',
    description:
      'Register to volunteer with Seva NGO in education, community nutrition, healthcare camps, and local outreach.'
  },
  '/donate': {
    title: 'Donate Now via WhatsApp | Seva NGO',
    description:
      'Submit a donation request via WhatsApp to support Seva NGO’s education, meal relief, and healthcare initiatives.'
  },
  '/contact': {
    title: 'Contact Us | Seva NGO',
    description:
      'Get in touch with Seva NGO for volunteering, donations, field visits, or community partnership inquiries.'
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
        ? 'Admin Portal | Seva NGO'
        : 'Seva NGO | Community Service in Tamil Nadu',
      description:
        'Seva NGO supports education, nutrition, healthcare, and volunteer welfare across Tamil Nadu.'
    };

    document.title = meta.title;
    setMetaTag('name', 'description', meta.description);
    setMetaTag('name', 'robots', isAdmin ? 'noindex, nofollow' : 'index, follow');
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
