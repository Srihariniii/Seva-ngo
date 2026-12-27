import React from 'react';
import { Link } from 'react-router-dom';
import {
  Heart,
  Target,
  Eye,
  Users,
  ShieldCheck,
  Compass,
  ArrowRight
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export const About = () => {
  const { t, isTamil } = useLanguage();

  const values = [
    {
      titleKey: 'about.val1Title',
      defaultTitle: 'Dignity Over Charity',
      descKey: 'about.val1Desc',
      defaultDesc: 'We treat every individual with deep respect, empowering families rather than creating dependency.',
      icon: Heart
    },
    {
      titleKey: 'about.val2Title',
      defaultTitle: 'Complete Transparency',
      descKey: 'about.val2Desc',
      defaultDesc: 'Every rupee collected and spent is documented. We believe donors and communities deserve full openness.',
      icon: ShieldCheck
    },
    {
      titleKey: 'about.val3Title',
      defaultTitle: 'Grassroots Engagement',
      descKey: 'about.val3Desc',
      defaultDesc: 'Our projects are designed in consultation with village elders, local teachers, and neighborhood families.',
      icon: Users
    },
    {
      titleKey: 'about.val4Title',
      defaultTitle: 'Sustainable Action',
      descKey: 'about.val4Desc',
      defaultDesc: 'We focus on foundational interventions—literacy, nutrition, and preventive health—that yield lifelong benefits.',
      icon: Compass
    }
  ];

  const timeline = [
    {
      yearKey: 'about.step1',
      defaultYear: 'Phase 1: Foundation',
      titleKey: 'about.step1Title',
      defaultTitle: 'Grassroots Food & Relief Circle',
      descKey: 'about.step1Desc',
      defaultDesc: 'Started as a weekend voluntary collective distributing hot home-cooked meals to daily wage earners.'
    },
    {
      yearKey: 'about.step2',
      defaultYear: 'Phase 2: Learning Hubs',
      titleKey: 'about.step2Title',
      defaultTitle: 'Primary Education Centers',
      descKey: 'about.step2Desc',
      defaultDesc: 'Opened community coaching centers providing remedial literacy and homework support for first-generation school learners.'
    },
    {
      yearKey: 'about.step3',
      defaultYear: 'Phase 3: Healthcare Camps',
      titleKey: 'about.step3Title',
      defaultTitle: 'Preventive Health Outreach',
      descKey: 'about.step3Desc',
      defaultDesc: 'Collaborated with volunteer doctors and nurses to provide basic checkups and health awareness drives.'
    },
    {
      yearKey: 'about.step4',
      defaultYear: 'Phase 4: Ongoing Service',
      titleKey: 'about.step4Title',
      defaultTitle: 'Community Volunteering Network',
      descKey: 'about.step4Desc',
      defaultDesc: 'Growing student, teacher, and neighborhood participation across education, nutrition, and green drives.'
    }
  ];

  return (
    <div className="pt-20 sm:pt-28 pb-20 space-y-16 sm:space-y-24 bg-[#FAF8F4]">
      {/* Page Header */}
      <section className="pt-8 sm:pt-12 pb-10 border-b border-[#E4DCD0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl space-y-4">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#C2522B]">
              {t('about.headerPre', 'About RIDO')}
            </p>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#1E1A16] tracking-tight leading-tight">
              {t('about.headerTitle', 'Driven by Compassion, Guided by Community')}
            </h1>
            <p className="text-base sm:text-lg text-[#554D45] leading-relaxed">
              {t(
                'about.headerDesc',
                'We are a dedicated non-governmental collective working on the ground across Tamil Nadu to provide equal access to education, nutritious food, healthcare, and human dignity.'
              )}
            </p>
          </div>
        </div>
      </section>

      {/* Our Story & Authentic Photo */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <div className="lg:col-span-6 space-y-5">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#1B3A29]">
              {t('about.journeyPre', 'Our Journey')}
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#1E1A16] leading-tight">
              {t('about.storyTitle', 'The Story of RIDO')}
            </h2>
            <p className="text-[#554D45] leading-relaxed text-sm sm:text-base">
              {t(
                'about.storyP1',
                'RIDO started when a small group of volunteers and village teachers in Tamil Nadu witnessed children dropping out of primary school due to a lack of basic notebooks and midday meals. Rather than waiting for distant systems, they pooled personal funds on weekends to prepare meals and teach beneath village trees.'
              )}
            </p>
            <p className="text-[#554D45] leading-relaxed text-sm sm:text-base">
              {t(
                'about.storyP2',
                'Over time, that modest weekend effort evolved into a registered network of educators, volunteers, students, and generous citizens united by a single conviction: every human being deserves a chance to live with respect and self-reliance.'
              )}
            </p>

            <div className="p-4 rounded-xl bg-[#F2ECE3] border border-[#DDD4C6] text-xs text-[#4A433C] leading-relaxed space-y-1.5">
              <p>
                <strong className="text-[#1B3A29]">
                  {isTamil ? 'அதிகாரப்பூர்வ பதிவு எண்:' : 'Official Registration:'}
                </strong>{' '}
                <span className="font-mono font-semibold text-[#1E1A16]">
                  TN/2021/NGO-08942
                </span>{' '}
                ({isTamil ? 'தமிழ்நாடு பதிவுபெற்ற அறக்கட்டளை' : 'Registered Non-Profit Trust, Tamil Nadu'})
              </p>
              <p>
                <strong className="text-[#1B3A29]">
                  {isTamil ? 'முகவரி:' : 'Official Address:'}
                </strong>{' '}
                <span>{t('contact.addressVal', 'Sevagram, Morappur, Dharmapuri District, Tamil Nadu, India.')}</span>
              </p>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="aspect-[4/3] overflow-hidden rounded-2xl border border-[#DDD4C6] bg-[#EFE9DF] shadow-soft">
              <img
                src="/images/gallery/rural-outreach.jpg"
                alt={
                  isTamil
                    ? 'மாணவர்களுக்கு வழிகாட்டும் ஆசிரியை மற்றும் வகுப்பறை'
                    : 'Dedicated teacher guiding students during a classroom learning session'
                }
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-[#E8EFEA] border border-[#CEDDCF] rounded-2xl p-7 sm:p-9 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-[#1B3A29] text-white flex items-center justify-center">
              <Target className="w-5 h-5" />
            </div>
            <h3 className="text-xl font-bold text-[#1E1A16]">
              {t('about.missionTitle', 'Our Mission')}
            </h3>
            <p className="text-sm sm:text-base text-[#3F4A42] leading-relaxed">
              {t(
                'about.missionDesc',
                'To stand alongside marginalized children, women, and seniors by delivering dependable access to quality foundational education, balanced daily nutrition, and community-level preventive healthcare.'
              )}
            </p>
          </div>

          <div className="bg-[#F2ECE3] border border-[#DDD4C6] rounded-2xl p-7 sm:p-9 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-[#C2522B] text-white flex items-center justify-center">
              <Eye className="w-5 h-5" />
            </div>
            <h3 className="text-xl font-bold text-[#1E1A16]">
              {t('about.visionTitle', 'Our Vision')}
            </h3>
            <p className="text-sm sm:text-base text-[#52493F] leading-relaxed">
              {t(
                'about.visionDesc',
                'A society where no child drops out of school due to lack of books, no elder suffers alone in hunger or illness, and every family has the tools to achieve self-sufficiency.'
              )}
            </p>
          </div>
        </div>
      </section>

      {/* Guiding Values */}
      <section className="bg-[#F2ECE3] py-16 border-y border-[#E2D9CB]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10 space-y-2">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#1B3A29]">
              {t('about.valuesPre', 'Guiding Principles')}
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#1E1A16]">
              {t('about.valuesTitle', 'The Values That Shape Us')}
            </h2>
            <p className="text-sm text-[#554D45]">
              {t(
                'about.valuesDesc',
                'Our decisions in the field, from volunteer onboarding to fund utilization, are guided by four standards.'
              )}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {values.map((v) => {
              const Icon = v.icon;
              return (
                <div
                  key={v.titleKey}
                  className="bg-white p-6 rounded-2xl border border-[#DDD4C6] space-y-3"
                >
                  <div className="w-10 h-10 rounded-xl bg-[#E8EFEA] text-[#1B3A29] flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-bold text-[#1E1A16] text-base">
                    {t(v.titleKey, v.defaultTitle)}
                  </h3>
                  <p className="text-sm text-[#5A5248] leading-relaxed">
                    {t(v.descKey, v.defaultDesc)}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Growth & Milestones */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-10 space-y-2">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#C2522B]">
            {t('about.growthPre', 'Evolution')}
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#1E1A16]">
            {t('about.growthTitle', 'Our Growth & Milestones')}
          </h2>
          <p className="text-sm text-[#554D45]">
            {t(
              'about.growthDesc',
              'Tracing how collective goodwill transformed into organized community action.'
            )}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {timeline.map((step, idx) => (
            <div
              key={step.yearKey}
              className="bg-white rounded-2xl p-6 border border-[#E4DCD0] flex flex-col justify-between space-y-4"
            >
              <div className="space-y-2">
                <span className="text-xs font-bold text-[#1B3A29] uppercase tracking-wider block">
                  {t(step.yearKey, step.defaultYear)}
                </span>
                <h3 className="text-base font-bold text-[#1E1A16]">
                  {t(step.titleKey, step.defaultTitle)}
                </h3>
                <p className="text-sm text-[#5A5248] leading-relaxed">
                  {t(step.descKey, step.defaultDesc)}
                </p>
              </div>
              <span className="text-xs font-mono font-semibold text-[#8C8175]">
                0{idx + 1}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Bottom Call to Action */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-[#1B3A29] text-white rounded-2xl p-8 sm:p-12 text-center space-y-4">
          <h3 className="text-2xl sm:text-3xl font-bold text-white">
            {t('about.readyTitle', 'Ready to Stand With Us?')}
          </h3>
          <p className="text-sm sm:text-base text-[#CFD8D0] max-w-xl mx-auto leading-relaxed">
            {t(
              'about.readyDesc',
              'Whether through voluntary time or financial support, your contribution directly strengthens education, meals, and care on the ground.'
            )}
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link
              to="/donate"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#C2522B] hover:bg-[#A94320] text-white text-sm font-semibold transition-colors"
            >
              <Heart className="w-4 h-4 fill-white" />
              <span>{t('nav.donateNow', 'Donate Now')}</span>
            </Link>
            <Link
              to="/volunteer"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg border border-white/30 hover:bg-white/10 text-white text-sm font-semibold transition-colors"
            >
              <span>{t('home.ctaVolunteerBtn', 'Become a Volunteer')}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default About;
