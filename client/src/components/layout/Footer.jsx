import React from 'react';
import { Link } from 'react-router-dom';
import {
  Heart,
  MapPin,
  Mail,
  ShieldCheck,
  Clock,
  Globe,
  MessageCircle
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

export const Footer = () => {
  const { language, setLanguage, t, isTamil } = useLanguage();

  const socialLinks = [
    {
      label: isTamil ? 'வாட்ஸ்அப் மூலம் தொடர்பு' : 'WhatsApp Donation Request',
      href: '/donate',
      isInternal: true,
      icon: MessageCircle
    },
    {
      label: isTamil ? 'மின்னஞ்சல்' : 'Email RIDO',
      href: 'mailto:seva2@rediffmail.com',
      isInternal: false,
      icon: Mail
    },
    {
      label: isTamil ? 'எங்கள் பணிகள்' : 'Explore Our Activities',
      href: '/causes',
      isInternal: true,
      icon: Globe
    }
  ];

  return (
    <footer className="bg-[#1B3A29] text-[#E6E0D6] pt-14 pb-8 border-t border-[#244C36]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-[#2D553F]">
          {/* Brand & Mission */}
          <div className="lg:col-span-4 space-y-4">
            <Link to="/" className="inline-flex items-center gap-3 focus:outline-none">
              <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center text-white">
                <Heart className="w-5 h-5 fill-white" />
              </div>
              <div className="flex flex-col">
                <span className="text-xl font-extrabold text-white tracking-tight leading-none">
                  RIDO
                </span>
                <span className="text-[11px] text-[#C4CEC6] font-medium mt-0.5">
                  {isTamil ? 'ஊரக ஒருங்கிணைந்த மேம்பாட்டு நிறுவனம்' : 'Rural Integrated Development Organisation'}
                </span>
              </div>
            </Link>

            <p className="text-sm text-[#CFD8D0] leading-relaxed max-w-sm">
              {t(
                'footer.tagline',
                'A grassroots non-profit collective supporting education, nutrition, community health, and volunteer service across Tamil Nadu.'
              )}
            </p>

            {/* Social / Quick Contact Icons */}
            <div className="flex items-center gap-2.5 pt-1">
              {socialLinks.map((item) => {
                const Icon = item.icon;
                if (item.isInternal) {
                  return (
                    <Link
                      key={item.label}
                      to={item.href}
                      aria-label={item.label}
                      title={item.label}
                      className="w-9 h-9 rounded-lg bg-white/10 hover:bg-[#C2522B] text-white flex items-center justify-center transition-colors"
                    >
                      <Icon className="w-4 h-4" />
                    </Link>
                  );
                }
                return (
                  <a
                    key={item.label}
                    href={item.href}
                    aria-label={item.label}
                    title={item.label}
                    className="w-9 h-9 rounded-lg bg-white/10 hover:bg-[#C2522B] text-white flex items-center justify-center transition-colors"
                  >
                    <Icon className="w-4 h-4" />
                  </a>
                );
              })}
            </div>
          </div>

          {/* Organization Links */}
          <div className="lg:col-span-2 space-y-3.5">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white">
              {t('footer.quickLinks', 'Organization')}
            </h4>
            <ul className="space-y-2.5 text-sm text-[#CFD8D0]">
              <li>
                <Link to="/" className="hover:text-white transition-colors">
                  {t('nav.home', 'Home')}
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-white transition-colors">
                  {t('nav.about', 'About Us')}
                </Link>
              </li>
              <li>
                <Link to="/causes" className="hover:text-white transition-colors">
                  {t('nav.activities', 'Our Activities')}
                </Link>
              </li>
              <li>
                <Link to="/events" className="hover:text-white transition-colors">
                  {isTamil ? 'நிகழ்வுகள்' : 'Events'}
                </Link>
              </li>
            </ul>
          </div>

          {/* Get Involved */}
          <div className="lg:col-span-2 space-y-3.5">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white">
              {t('footer.involve', 'Get Involved')}
            </h4>
            <ul className="space-y-2.5 text-sm text-[#CFD8D0]">
              <li>
                <Link to="/donate" className="hover:text-white text-[#F1B29B] font-semibold transition-colors">
                  {t('nav.donateNow', 'Donate Now')}
                </Link>
              </li>
              <li>
                <Link to="/volunteer" className="hover:text-white transition-colors">
                  {t('home.ctaVolunteerBtn', 'Become a Volunteer')}
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-white transition-colors">
                  {t('nav.contactUs', 'Contact Us')}
                </Link>
              </li>
              <li>
                <Link to="/admin/login" className="hover:text-white transition-colors inline-flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#9EC1A8]" />
                  <span>{t('footer.adminPortal', 'Admin Portal')}</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Details */}
          <div className="lg:col-span-4 space-y-3.5">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white">
              {t('footer.contact', 'Contact Details')}
            </h4>
            <ul className="space-y-3 text-sm text-[#CFD8D0]">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#E48666] shrink-0 mt-0.5" />
                <span>{t('contact.addressVal', 'Sevagram, Morappur, Dharmapuri District, Tamil Nadu, India.')}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#E48666] shrink-0" />
                <a href="mailto:seva2@rediffmail.com" className="hover:text-white transition-colors">
                  seva2@rediffmail.com
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Clock className="w-4 h-4 text-[#E48666] shrink-0" />
                <span>{t('contact.hoursVal', 'Mon - Sat: 9:00 AM - 6:00 PM')}</span>
              </li>
            </ul>

            {/* Language Switcher */}
            <div className="pt-2">
              <div
                className="inline-flex items-center rounded-lg bg-[#244C36] p-0.5 border border-[#326449]"
                role="group"
                aria-label="Footer Language Switcher"
              >
                <button
                  type="button"
                  onClick={() => setLanguage('en')}
                  className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors ${
                    language === 'en'
                      ? 'bg-white text-[#1B3A29]'
                      : 'text-[#CFD8D0] hover:text-white'
                  }`}
                  aria-pressed={language === 'en'}
                >
                  English
                </button>
                <button
                  type="button"
                  onClick={() => setLanguage('ta')}
                  className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors ${
                    language === 'ta'
                      ? 'bg-[#C2522B] text-white'
                      : 'text-[#CFD8D0] hover:text-white'
                  }`}
                  aria-pressed={language === 'ta'}
                >
                  தமிழ்
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Copyright Strip */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#C4CEC6]">
          <p className="text-center sm:text-left">
            &copy; {new Date().getFullYear()} {t('footer.copyright', 'RIDO (Rural Integrated Development Organisation). Dedicated to grassroots service in Tamil Nadu.')}
          </p>
          <span className="font-mono text-[11px] text-[#9EC1A8]">
            Reg: TN/2021/NGO-08942
          </span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
