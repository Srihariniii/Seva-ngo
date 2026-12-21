import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Heart, Menu, X, ArrowRight, ShieldCheck } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

export const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const { language, setLanguage, t, isTamil } = useLanguage();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isMenuOpen) setIsMenuOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isMenuOpen]);

  useEffect(() => {
    document.body.style.overflow = isMenuOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [isMenuOpen]);

  const navItems = [
    { nameKey: 'nav.home', defaultName: 'Home', path: '/' },
    { nameKey: 'nav.about', defaultName: 'About Us', path: '/about' },
    { nameKey: 'nav.activities', defaultName: 'Our Activities', path: '/causes' },
    { nameKey: 'nav.volunteer', defaultName: 'Volunteer', path: '/volunteer' },
    { nameKey: 'nav.contactUs', defaultName: 'Contact', path: '/contact' }
  ];

  const isRouteActive = (path) =>
    path === '/' ? location.pathname === '/' : location.pathname.startsWith(path);

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-40">
        {/* Subtle Trust Top Bar (desktop only) */}
        <div className="hidden sm:block bg-[#1B3A29] text-[#E6E0D6] text-[11px] py-1.5 border-b border-[#244C36]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
            <span className="font-medium tracking-wide">
              {isTamil
                ? 'பதிவுபெற்ற மக்கள் நல அறக்கட்டளை: TN/2021/NGO-08942 • தமிழ்நாடு'
                : 'Registered Non-Profit Trust: TN/2021/NGO-08942 • Tamil Nadu'}
            </span>
            <div className="flex items-center gap-4">
              <Link
                to="/admin/login"
                className="text-[#C7BEB2] hover:text-white transition-colors"
              >
                {t('nav.adminPortal', 'Admin Portal')}
              </Link>
            </div>
          </div>
        </div>

        {/* Main Navigation Bar */}
        <nav
          className={`transition-all duration-200 border-b ${
            scrolled
              ? 'bg-[#FAF8F4]/98 backdrop-blur-md border-[#DDD4C6] shadow-xs py-2.5'
              : 'bg-[#FAF8F4] border-[#E7E0D4] py-3.5'
          }`}
          aria-label="Primary Navigation"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between gap-4">
              {/* Brand Mark */}
              <Link
                to="/"
                className="flex items-center gap-3 shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1B3A29] rounded-lg"
                aria-label="Seva NGO Home"
              >
                <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[#1B3A29] text-white flex items-center justify-center shrink-0">
                  <Heart className="w-4 h-4 sm:w-5 sm:h-5 fill-white text-white" />
                </div>
                <div className="flex flex-col">
                  <span className="text-lg sm:text-xl font-extrabold tracking-tight text-[#1B3A29] leading-none">
                    Seva <span className="text-[#C2522B]">NGO</span>
                  </span>
                  <span className="text-[11px] text-[#6B6258] font-medium mt-0.5 leading-none">
                    {isTamil ? 'தமிழ்நாடு மக்கள் சேவை' : 'Community Service Trust'}
                  </span>
                </div>
              </Link>

              {/* Desktop Links */}
              <div className="hidden lg:flex items-center gap-1">
                {navItems.map((item) => {
                  const active = isRouteActive(item.path);
                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                        active
                          ? 'text-[#1B3A29] font-semibold bg-[#E8EFEA]'
                          : 'text-[#4A433C] hover:text-[#1B3A29] hover:bg-[#F2ECE3]'
                      }`}
                    >
                      {t(item.nameKey, item.defaultName)}
                    </Link>
                  );
                })}
              </div>

              {/* Right Controls */}
              <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
                {/* Language Switch */}
                <div
                  className="inline-flex items-center rounded-lg bg-[#EFE9DF] p-0.5 border border-[#DDD4C6]"
                  role="group"
                  aria-label="Language Switcher"
                >
                  <button
                    type="button"
                    onClick={() => setLanguage('en')}
                    className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors ${
                      language === 'en'
                        ? 'bg-white text-[#1B3A29] shadow-2xs'
                        : 'text-[#6B6258] hover:text-[#1B3A29]'
                    }`}
                    aria-pressed={language === 'en'}
                  >
                    EN
                  </button>
                  <button
                    type="button"
                    onClick={() => setLanguage('ta')}
                    className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors ${
                      language === 'ta'
                        ? 'bg-[#1B3A29] text-white shadow-2xs'
                        : 'text-[#6B6258] hover:text-[#1B3A29]'
                    }`}
                    aria-pressed={language === 'ta'}
                  >
                    தமிழ்
                  </button>
                </div>

                {/* Primary Donate Button */}
                <Link
                  to="/donate"
                  className="hidden sm:inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#C2522B] hover:bg-[#A94320] text-white text-sm font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C2522B] focus-visible:ring-offset-2"
                >
                  <Heart className="w-3.5 h-3.5 fill-white" />
                  <span>{t('nav.donateNow', 'Donate Now')}</span>
                </Link>

                {/* Mobile Menu Toggle */}
                <button
                  type="button"
                  onClick={() => setIsMenuOpen(true)}
                  className="lg:hidden inline-flex items-center justify-center p-2 rounded-lg border border-[#DDD4C6] bg-white text-[#1B3A29] hover:bg-[#F2ECE3] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1B3A29]"
                  aria-label={t('nav.menu', 'Menu')}
                  aria-expanded={isMenuOpen}
                >
                  <Menu className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        </nav>
      </header>

      {/* Mobile Drawer */}
      <div
        className={`fixed inset-0 z-50 lg:hidden transition-opacity duration-200 ${
          isMenuOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        aria-hidden={!isMenuOpen}
      >
        <div
          className="absolute inset-0 bg-[#1B1815]/50 backdrop-blur-[2px]"
          onClick={() => setIsMenuOpen(false)}
        />

        <div
          className={`absolute top-0 right-0 bottom-0 w-full max-w-xs sm:max-w-sm bg-[#FAF8F4] border-l border-[#DDD4C6] shadow-xl flex flex-col justify-between transition-transform duration-200 ease-out ${
            isMenuOpen ? 'translate-x-0' : 'translate-x-full'
          }`}
          role="dialog"
          aria-modal="true"
          aria-label={t('nav.navigation', 'Navigation')}
        >
          {/* Drawer Header */}
          <div className="px-5 py-4 border-b border-[#E7E0D4] flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-[#1B3A29] text-white flex items-center justify-center">
                <Heart className="w-4 h-4 fill-white" />
              </div>
              <span className="font-extrabold text-lg text-[#1B3A29]">
                Seva <span className="text-[#C2522B]">NGO</span>
              </span>
            </div>
            <button
              type="button"
              onClick={() => setIsMenuOpen(false)}
              className="p-1.5 rounded-lg text-[#6B6258] hover:text-[#1B3A29] hover:bg-[#EFE9DF]"
              aria-label={t('nav.close', 'Close')}
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Drawer Links */}
          <div className="p-5 flex-1 overflow-y-auto space-y-6">
            <nav className="space-y-1">
              {navItems.map((item) => {
                const active = isRouteActive(item.path);
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => setIsMenuOpen(false)}
                    className={`flex items-center justify-between px-3.5 py-3 rounded-lg text-sm font-semibold transition-colors ${
                      active
                        ? 'bg-[#E8EFEA] text-[#1B3A29]'
                        : 'text-[#4A433C] hover:bg-[#F2ECE3] hover:text-[#1B3A29]'
                    }`}
                  >
                    <span>{t(item.nameKey, item.defaultName)}</span>
                    <ArrowRight className="w-4 h-4 opacity-60" />
                  </Link>
                );
              })}
            </nav>

            <div className="pt-4 border-t border-[#E7E0D4] space-y-3">
              <Link
                to="/donate"
                onClick={() => setIsMenuOpen(false)}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#C2522B] hover:bg-[#A94320] text-white text-sm font-semibold transition-colors"
              >
                <Heart className="w-4 h-4 fill-white" />
                <span>{t('nav.donateNow', 'Donate Now')}</span>
              </Link>

              <Link
                to="/volunteer"
                onClick={() => setIsMenuOpen(false)}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg border border-[#1B3A29] text-[#1B3A29] hover:bg-[#E8EFEA] text-sm font-semibold transition-colors"
              >
                <span>{t('home.ctaVolunteerBtn', 'Become a Volunteer')}</span>
              </Link>
            </div>
          </div>

          {/* Drawer Footer */}
          <div className="px-5 py-4 bg-[#F2ECE3] border-t border-[#E7E0D4] text-xs text-[#5A5248] space-y-2">
            <p className="font-semibold text-[#1B3A29]">TN/2021/NGO-08942</p>
            <div className="flex items-center justify-end pt-1">
              <Link
                to="/admin/login"
                onClick={() => setIsMenuOpen(false)}
                className="inline-flex items-center gap-1 hover:text-[#1B3A29] font-medium"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>{t('nav.adminPortal', 'Admin Portal')}</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Navbar;
