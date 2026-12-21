import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Heart,
  ArrowRight,
  BookOpen,
  Utensils,
  Stethoscope,
  Sprout,
  Users,
  ShieldCheck,
  MapPin,
  MessageCircle,
  HandHeart
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export const Home = () => {
  const { t, isTamil } = useLanguage();
  const navigate = useNavigate();
  const [selectedAmount, setSelectedAmount] = useState(500);

  const scrollToSection = (e, id) => {
    e.preventDefault();
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  // 4 distinct core activities with 4 completely unique, real documentary photographs
  const activities = [
    {
      id: 'education-support',
      tag: isTamil ? 'கல்வி' : 'Education',
      title: isTamil ? 'குழந்தைகள் கல்வி ஆதரவு' : 'Education Support',
      desc: isTamil
        ? 'கிராமப்புற மற்றும் பின்தங்கிய குழந்தைகள் தொடர்ந்து கல்வி கற்க நோட்டுப் புத்தகங்கள், சீருடை மற்றும் மாலைநேர கற்றல் வழிகாட்டுதலை வழங்குகிறோம்.'
        : 'Helping children stay in school with notebooks, learning kits, and supportive community evening study sessions.',
      image: '/images/educational-support.jpg',
      alt: isTamil
        ? 'தமிழ்நாடு ஆரம்பப் பள்ளி வகுப்பறையில் பயிலும் மாணவர்கள்'
        : 'Elementary school students studying attentively in a Tamil Nadu classroom',
      icon: BookOpen
    },
    {
      id: 'food-nutrition',
      tag: isTamil ? 'உணவு உதவி' : 'Nutrition',
      title: isTamil ? 'உணவு மற்றும் ஊட்டச்சத்து' : 'Food & Nutrition Relief',
      desc: isTamil
        ? 'ஆதரவற்ற முதியவர்கள், குழந்தைகள் மற்றும் தினக்கூலி குடும்பங்களுக்கு சத்தான சூடான உணவு மற்றும் அத்தியாவசிய ரேஷன் உதவிகள் வழங்குகிறோம்.'
        : 'Serving freshly cooked warm meals and essential dry ration kits to children, elders, and vulnerable households.',
      image: '/images/food-distribution.jpg',
      alt: isTamil
        ? 'பள்ளி குழந்தைகளுக்கு சூடான மதிய உணவு வழங்கும் காட்சி'
        : 'Community volunteers serving freshly cooked warm meals to school children',
      icon: Utensils
    },
    {
      id: 'community-health',
      tag: isTamil ? 'சுகாதாரம்' : 'Healthcare',
      title: isTamil ? 'சமூக சுகாதாரம் மற்றும் பராமரிப்பு' : 'Community Health & Care',
      desc: isTamil
        ? 'கிராமப்புற மக்களுக்காக அடிப்படை மருத்துவ முகாம்கள், இரத்த தான விழிப்புணர்வு மற்றும் ஆதரவற்ற முதியோருக்கான அன்பான பராமரிப்பை முன்னெடுக்கிறோம்.'
        : 'Organizing preventive health awareness, volunteer medical checkups, blood donation drives, and compassionate elder care.',
      image: '/images/community-health.jpg',
      alt: isTamil
        ? 'ஆதரவும் அன்பும் அளிக்கும் சமூக பராமரிப்பு'
        : 'Warm gesture of compassionate support and care',
      icon: Stethoscope
    },
    {
      id: 'green-volunteering',
      tag: isTamil ? 'சமூகப் பணி' : 'Volunteering',
      title: isTamil ? 'மரம் நடுதல் மற்றும் தூய்மைப் பணி' : 'Green & Volunteer Drives',
      desc: isTamil
        ? 'இளைஞர்கள் மற்றும் தன்னார்வலர்கள் இணைந்து மரம் நடுதல், சுற்றுப்புற தூய்மை மற்றும் நிலையான கிராம வளர்ச்சிப் பணிகளை மேற்கொள்கின்றனர்.'
        : 'Youth and neighborhood volunteers working together on tree plantation, clean-up drives, and caring for shared spaces.',
      image: '/images/tree-plantation.jpg',
      alt: isTamil
        ? 'மண்ணில் புதிய மரக்கன்றை நடும் கரங்கள்'
        : 'Hands gently planting a green sapling in natural soil',
      icon: Sprout
    }
  ];

  // Authentic, qualitative community pillars (no invented counters or exaggerated statistics)
  const impactPillars = [
    {
      icon: BookOpen,
      title: t('home.impactPillar1Title', 'Village Evening Study Centers'),
      desc: t(
        'home.impactPillar1Desc',
        'Remedial coaching and school supplies for first-generation school learners.'
      )
    },
    {
      icon: Stethoscope,
      title: t('home.impactPillar2Title', 'Health & Care Outreach'),
      desc: t(
        'home.impactPillar2Desc',
        'Routine checkups, blood donation awareness, and basic support in rural pockets.'
      )
    },
    {
      icon: Utensils,
      title: t('home.impactPillar3Title', 'Community Meal Drives'),
      desc: t(
        'home.impactPillar3Desc',
        'Wholesome cooked meals and essential rations shared with seniors and families in need.'
      )
    },
    {
      icon: Users,
      title: t('home.impactPillar4Title', 'Volunteer-Led Transparency'),
      desc: t(
        'home.impactPillar4Desc',
        'Community programs coordinated directly on the ground with verified manual donation tracking.'
      )
    }
  ];

  const getAmountNote = (amt) => {
    switch (amt) {
      case 100:
        return isTamil
          ? '₹100 — பள்ளி மாணவருக்கான அடிப்படை நோட்டு மற்றும் எழுதுபொருள் உதவி.'
          : '₹100 — Contributes toward notebooks and basic stationery for a student.';
      case 250:
        return isTamil
          ? '₹250 — சமூக உணவு வழங்கல் திட்டத்தில் சத்தான உணவு வழங்க உதவுகிறது.'
          : '₹250 — Helps provide warm, nutritious meals during community drives.';
      case 500:
        return isTamil
          ? '₹500 — கிராமப்புற மாணவருக்கு கல்விப் பொருள் தொகுப்பு வழங்க உதவும்.'
          : '₹500 — Supports a school learning kit for a child in need.';
      case 1000:
        return isTamil
          ? '₹1,000 — சுகாதார விழிப்புணர்வு மற்றும் உணவு பாதுகாப்பு பணிகளுக்கு துணை நிற்கும்.'
          : '₹1,000 — Supports community nutrition drives and preventive care outreach.';
      default:
        return isTamil
          ? 'எல்லா நன்கொடை கோரிக்கைகளும் வாட்ஸ்அப் மூலம் நேரடியாக ஒருங்கிணைக்கப்படும்.'
          : 'All donation requests are coordinated directly on WhatsApp.';
    }
  };

  return (
    <div className="pt-20 sm:pt-28 pb-20 space-y-20 sm:space-y-28 bg-[#FAF8F4]">
      {/* =========================================================
          1. HERO SECTION
          Clean, authentic, editorial NGO layout — zero overlays or fake badges
          ========================================================= */}
      <section className="pt-8 sm:pt-12 pb-6 sm:pb-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            {/* Left Content */}
            <div className="lg:col-span-6 space-y-6">
              <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#1B3A29]">
                <MapPin className="w-3.5 h-3.5 text-[#C2522B]" />
                <span>{t('home.heroBadge', 'RIDO • Tamil Nadu')}</span>
              </p>

              <h1 className="text-3xl sm:text-4xl lg:text-[2.95rem] font-extrabold text-[#1E1A16] tracking-tight leading-[1.16]">
                {t('home.heroTitle', 'Compassion in Action, Dignity for Every Life')}
              </h1>

              <p className="text-base sm:text-lg text-[#554D45] leading-relaxed max-w-xl">
                {t(
                  'home.heroDesc',
                  'We stand alongside underserved families across Tamil Nadu through education support, nutritious meals, community health care, and dedicated volunteer action.'
                )}
              </p>

              {/* Primary & Secondary Action Buttons (About Us, Our Activities, Become a Volunteer, Donate Now) */}
              <div className="pt-2 flex flex-wrap gap-3">
                <Link
                  to="/donate"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-[#C2522B] hover:bg-[#A94320] text-white text-sm font-semibold transition-colors shadow-xs"
                >
                  <Heart className="w-4 h-4 fill-white" />
                  <span>{t('home.heroDonateBtn', 'Donate Now')}</span>
                </Link>

                <Link
                  to="/volunteer"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-[#1B3A29] hover:bg-[#142B1F] text-white text-sm font-semibold transition-colors shadow-xs"
                >
                  <HandHeart className="w-4 h-4" />
                  <span>{t('home.ctaVolunteerBtn', 'Become a Volunteer')}</span>
                </Link>
              </div>

              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-1 text-sm font-semibold text-[#1B3A29]">
                <a
                  href="#activities"
                  onClick={(e) => scrollToSection(e, 'activities')}
                  className="inline-flex items-center gap-1.5 hover:text-[#C2522B] transition-colors"
                >
                  <span>{t('home.heroCausesBtn', 'Our Activities')}</span>
                  <ArrowRight className="w-4 h-4" />
                </a>
                <Link
                  to="/about"
                  className="inline-flex items-center gap-1.5 hover:text-[#C2522B] transition-colors"
                >
                  <span>{t('nav.about', 'About Us')}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>

              {/* Clean single-line trust note */}
              <div className="pt-5 border-t border-[#E4DCD0] flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-[#645B51]">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-[#1B3A29]" />
                  <span>{isTamil ? 'பதிவு எண்: TN/2021/NGO-08942' : 'Reg: TN/2021/NGO-08942'}</span>
                </span>
                <span>•</span>
                <span>
                  {isTamil ? 'நேரடி தன்னார்வலர் களப்பணி' : 'Direct Volunteer-Led Community Action'}
                </span>
              </div>
            </div>

            {/* Right Authentic Documentary Photograph */}
            <div className="lg:col-span-6">
              <figure className="space-y-3">
                <div className="aspect-[4/3] w-full overflow-hidden rounded-2xl border border-[#DDD4C6] bg-[#EFE9DF] shadow-soft">
                  <img
                    src="/images/hero-community.jpg"
                    alt={
                      isTamil
                        ? 'புன்னகைக்கும் இந்தியக் குழந்தைகள் — RIDO (ஊரக ஒருங்கிணைந்த மேம்பாட்டு நிறுவனம்)'
                        : 'Smiling children in a local community supported by grassroots outreach'
                    }
                    className="w-full h-full object-cover object-top"
                  />
                </div>
                <figcaption className="text-xs text-[#6B6258] flex items-center justify-between gap-4 px-1">
                  <span>
                    {isTamil
                      ? 'கல்வி மற்றும் சமூக நலன் மூலம் குழந்தைகளின் எதிர்காலத்திற்குத் துணை நிற்கிறோம்.'
                      : 'Supporting children and families through education, nutrition, and care.'}
                  </span>
                  <span className="shrink-0 font-medium text-[#1B3A29]">
                    {isTamil ? 'தமிழ்நாடு' : 'Tamil Nadu'}
                  </span>
                </figcaption>
              </figure>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          2. ABOUT RIDO
          Balanced two-column introduction with unique Chennai classroom photo
          ========================================================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-2xl border border-[#E4DCD0] overflow-hidden shadow-2xs">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
            <div className="lg:col-span-6 aspect-[4/3] lg:aspect-auto bg-[#EFE9DF]">
              <img
                src="/images/about-classroom.jpg"
                alt={
                  isTamil
                    ? 'சென்னை வகுப்பறையில் கவனித்துப் படிக்கும் பள்ளி மாணவர்கள்'
                    : 'Students learning together inside a bright classroom in Chennai, Tamil Nadu'
                }
                className="w-full h-full object-cover"
              />
            </div>

            <div className="lg:col-span-6 p-7 sm:p-10 lg:p-12 flex flex-col justify-center space-y-5">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#C2522B]">
                {t('home.aboutPreTitle', 'Who We Are')}
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#1E1A16] tracking-tight leading-snug">
                {t('home.aboutHeading', 'Rooted in Community Dignity, Serving Without Compromise')}
              </h2>
              <p className="text-sm sm:text-base text-[#554D45] leading-relaxed">
                {t(
                  'home.aboutDesc',
                  'A grassroots non-governmental initiative in Tamil Nadu dedicated to human dignity, equal opportunity, and direct community support. Every contribution is coordinated directly with local teachers, families, and volunteers.'
                )}
              </p>

              <div className="pt-2 flex flex-wrap gap-3">
                <Link
                  to="/about"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-[#1B3A29] text-[#1B3A29] hover:bg-[#E8EFEA] text-sm font-semibold transition-colors"
                >
                  <span>{t('nav.about', 'About Us')}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/causes"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-[#554D45] hover:text-[#1B3A29] hover:bg-[#F2ECE3] text-sm font-semibold transition-colors"
                >
                  <span>{t('home.heroCausesBtn', 'Our Activities')}</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          3. OUR ACTIVITIES (4 unique real photographs, zero fake progress bars)
          ========================================================= */}
      <section id="activities" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 scroll-mt-28">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div className="max-w-2xl space-y-2.5">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#C2522B]">
              {isTamil ? 'முக்கிய களப்பணிகள்' : 'What We Do'}
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#1E1A16] tracking-tight">
              {isTamil ? 'எங்கள் பணிகள் மற்றும் செயல்பாடுகள்' : 'Our Activities'}
            </h2>
            <p className="text-sm sm:text-base text-[#554D45] leading-relaxed">
              {isTamil
                ? 'சமுதாயத்தில் அடிப்படைத் தேவைகளை நிறைவேற்ற நாங்கள் முன்னெடுக்கும் நான்கு முக்கிய சேவைத் துறைகள்.'
                : 'Four focused areas where our volunteers and supporters work side by side with local communities.'}
            </p>
          </div>

          <Link
            to="/causes"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1B3A29] hover:text-[#C2522B] transition-colors shrink-0"
          >
            <span>{t('common.viewAll', 'View All Causes')}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
          {activities.map((item) => {
            const Icon = item.icon;
            return (
              <article
                key={item.id}
                className="bg-white rounded-2xl border border-[#E4DCD0] overflow-hidden flex flex-col justify-between transition-shadow duration-200 hover:shadow-soft group"
              >
                <div>
                  <div className="aspect-[4/3] w-full overflow-hidden bg-[#EFE9DF]">
                    <img
                      src={item.image}
                      alt={item.alt}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  </div>

                  <div className="p-5 space-y-2.5">
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#1B3A29]">
                      <Icon className="w-4 h-4 text-[#C2522B] shrink-0" />
                      <span>{item.tag}</span>
                    </div>

                    <h3 className="text-base font-bold text-[#1E1A16] leading-snug">
                      {item.title}
                    </h3>

                    <p className="text-sm text-[#5A5248] leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                </div>

                <div className="px-5 pb-5 pt-2 flex items-center justify-between border-t border-[#F0EAE0]">
                  <Link
                    to="/causes"
                    className="text-xs font-semibold text-[#1B3A29] hover:text-[#C2522B] inline-flex items-center gap-1 transition-colors"
                  >
                    <span>{t('common.learnMore', 'Learn More')}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                  <Link
                    to="/donate"
                    className="text-xs font-semibold text-[#C2522B] hover:text-[#A94320] transition-colors"
                  >
                    {t('nav.donate', 'Donate')}
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* =========================================================
          4. OUR IMPACT (Genuine qualitative achievements only — NO fake stats)
          ========================================================= */}
      <section id="impact" className="bg-[#F2ECE3] border-y border-[#E2D9CB] py-16 sm:py-20 scroll-mt-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="max-w-2xl space-y-2.5">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#1B3A29]">
              {isTamil ? 'நமது தாக்கம்' : 'Our Impact'}
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#1E1A16] tracking-tight">
              {isTamil
                ? 'உண்மையான களப்பணிகள், வெளிப்படையான செயல்பாடு'
                : 'Grounded Work, Honest Accountability'}
            </h2>
            <p className="text-sm sm:text-base text-[#554D45] leading-relaxed">
              {isTamil
                ? 'மிகைப்படுத்தப்பட்ட புள்ளிவிபரங்கள் அல்லாமல், உள்ளூர் ஆசிரியர்கள், மருத்துவர்கள் மற்றும் தன்னார்வலர்களின் ஒத்துழைப்புடன் தொடர்ந்து செயல்படுத்தப்படும் உண்மையான சேவைகள்.'
                : 'Instead of inflated estimates, we focus on consistent, verifiable grassroots programs built with local teachers, doctors, and neighborhood volunteers.'}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {impactPillars.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={pillar.title}
                  className="bg-white rounded-2xl border border-[#DDD4C6] p-6 space-y-3"
                >
                  <div className="w-10 h-10 rounded-xl bg-[#E8EFEA] text-[#1B3A29] flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-bold text-[#1E1A16]">
                    {pillar.title}
                  </h3>
                  <p className="text-sm text-[#5A5248] leading-relaxed">
                    {pillar.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* =========================================================
          5. DONATE NOW / SUPPORT SECTION (WhatsApp Donation Request Flow)
          ========================================================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-[#1B3A29] text-white rounded-2xl p-8 sm:p-12 lg:p-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-6 space-y-4">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#E48666]">
                {isTamil ? 'ஆதரவளியுங்கள்' : 'Support Our Work'}
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight leading-snug">
                {t('home.donateSectionTitle', 'Your Support Brings Hope to Those in Need')}
              </h2>
              <p className="text-sm sm:text-base text-[#CFD8D0] leading-relaxed">
                {isTamil
                  ? 'தொகையைத் தேர்வு செய்து வாட்ஸ்அப் மூலம் நன்கொடை கோரிக்கை அனுப்புங்கள். அதிகாரப்பூர்வ UPI அல்லது கட்டண விபரங்களை எங்கள் குழு நேரடியாகப் பகிரும்.'
                  : 'Choose an amount and submit a donation request via WhatsApp. Our team will personally share the official UPI ID or payment link and confirm once received.'}
              </p>
              <div className="pt-2 flex items-center gap-2 text-xs text-[#C4CEC6]">
                <MessageCircle className="w-4 h-4 text-[#9EC1A8] shrink-0" />
                <span>
                  {isTamil
                    ? 'நேரடி வாட்ஸ்அப் கோரிக்கை • நிர்வாக சரிபார்ப்புக்குப் பிறகே உறுதி செய்யப்படும்'
                    : 'No card gateway required • Manually verified after receipt'}
                </span>
              </div>
            </div>

            <div className="lg:col-span-6 bg-white/8 border border-white/15 rounded-2xl p-6 space-y-4">
              <div className="grid grid-cols-4 gap-2.5">
                {[100, 250, 500, 1000].map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => setSelectedAmount(amt)}
                    aria-pressed={selectedAmount === amt}
                    className={`py-2.5 rounded-lg text-sm font-semibold transition-colors ${
                      selectedAmount === amt
                        ? 'bg-[#C2522B] text-white'
                        : 'bg-white/10 hover:bg-white/15 text-[#E6E0D6]'
                    }`}
                  >
                    ₹{amt.toLocaleString('en-IN')}
                  </button>
                ))}
              </div>

              <p className="text-xs sm:text-sm text-[#E6E0D6] leading-relaxed min-h-[2.5rem]">
                {getAmountNote(selectedAmount)}
              </p>

              <div className="flex flex-wrap gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => navigate(`/donate?amount=${selectedAmount}`)}
                  className="flex-1 min-w-[180px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#C2522B] hover:bg-[#A94320] text-white text-sm font-semibold transition-colors"
                >
                  <Heart className="w-4 h-4 fill-white" />
                  <span>
                    {isTamil
                      ? `₹${selectedAmount.toLocaleString('en-IN')} தானம் செய்`
                      : `Donate ₹${selectedAmount.toLocaleString('en-IN')}`}
                  </span>
                </button>
                <Link
                  to="/volunteer"
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg border border-white/30 hover:bg-white/10 text-white text-sm font-semibold transition-colors"
                >
                  <span>{t('home.ctaVolunteerBtn', 'Become a Volunteer')}</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
