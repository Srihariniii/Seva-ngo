import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  MapPin,
  Clock,
  Users,
  Search,
  Sparkles,
  ArrowRight,
  BookOpen,
  Stethoscope,
  Utensils,
  Sprout,
  HandHeart,
  Mail
} from 'lucide-react';
import { eventsApi } from '../services/api';
import Badge from '../components/common/Badge';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { useLanguage } from '../context/LanguageContext';

export const Events = () => {
  const { isTamil } = useLanguage();
  const [events, setEvents] = useState([]);
  const [tab, setTab] = useState('upcoming');
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchEvents = async () => {
      setLoading(true);
      try {
        const params = {};
        if (tab === 'upcoming') params.upcoming = 'true';
        if (searchTerm.trim()) params.search = searchTerm.trim();

        const res = await eventsApi.getAll(params);
        if (res.data?.success && Array.isArray(res.data.data)) {
          setEvents(res.data.data);
        }
      } catch (err) {
        console.error('Failed to load events:', err.message);
      } finally {
        setLoading(false);
      }
    };

    const timer = setTimeout(fetchEvents, 200);
    return () => clearTimeout(timer);
  }, [tab, searchTerm]);

  const programmeAreas = [
    {
      icon: BookOpen,
      title: isTamil ? 'கல்வி செயல்பாடுகள்' : 'Educational Activities',
      desc: isTamil
        ? 'கிராமப்புற மற்றும் பின்தங்கிய மாணவர்களுக்கான நோட்டுப் புத்தகங்கள், கல்விப் பொருட்கள் வழங்குதல் மற்றும் மாலைநேர கற்றல் வழிகாட்டல் அமர்வுகள்.'
        : 'Study-kit distributions, reading sessions, and evening learning support designed to help first-generation students stay confident in school.'
    },
    {
      icon: Stethoscope,
      title: isTamil ? 'சுகாதார முன்முயற்சிகள்' : 'Healthcare Initiatives',
      desc: isTamil
        ? 'தன்னார்வ மருத்துவர்கள் மற்றும் செவிலியர்களின் ஒத்துழைப்புடன் அடிப்படை மருத்துவ பரிசோதனை, சுகாதார விழிப்புணர்வு மற்றும் இரத்த தான முகாம்கள்.'
        : 'Preventive health awareness, basic medical screening drives, and voluntary blood donation outreach organized with local healthcare supporters.'
    },
    {
      icon: Utensils,
      title: isTamil ? 'உணவு மற்றும் சமூக நலன்' : 'Community Meal & Relief Drives',
      desc: isTamil
        ? 'ஆதரவற்ற முதியவர்கள், குழந்தைகள் மற்றும் எளிய குடும்பங்களுக்கு சத்தான உணவு மற்றும் அத்தியாவசிய உலர் பொருட்களைப் பகிர்ந்து கொள்ளும் களப்பணிகள்.'
        : 'Neighborhood drives focused on sharing freshly cooked meals and essential household rations with elders and families facing hardship.'
    },
    {
      icon: Sprout,
      title: isTamil ? 'தன்னார்வலர் மற்றும் சுற்றுச்சூழல் பணிகள்' : 'Volunteer & Green Drives',
      desc: isTamil
        ? 'இளைஞர்கள் மற்றும் உள்ளூர் மக்களை ஒன்றிணைக்கும் மரம் நடுதல், தூய்மைப் பணிகள் மற்றும் சமூக மேம்பாட்டுக் கூட்டங்கள்.'
        : 'Youth-led tree plantation, village cleanliness drives, and collaborative neighborhood initiatives built around shared responsibility.'
    }
  ];

  return (
    <div className="pt-20 sm:pt-28 pb-20 space-y-14 sm:space-y-16 bg-[#FAF8F4]">
      {/* High-Contrast Dark Header */}
      <section className="bg-[#1B3A29] text-white py-14 sm:py-20 relative border-b border-[#244C36]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl space-y-4">
            <span className="inline-flex items-center space-x-2 text-[#F1B29B] text-xs font-bold uppercase tracking-wider bg-white/10 px-3.5 py-1.5 rounded-full border border-white/15">
              <Sparkles className="w-3.5 h-3.5 text-[#E48666]" />
              <span>{isTamil ? 'சமூகக் கூட்டங்கள் மற்றும் களப்பணிகள்' : 'Community Gatherings & Drives'}</span>
            </span>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight !text-white leading-tight">
              {isTamil ? 'நிகழ்வுகள் மற்றும் தன்னார்வலர் பணிகள்' : 'Events & Volunteer Drives'}
            </h1>
            <p className="text-base sm:text-lg text-[#E6E0D6] leading-relaxed">
              {isTamil
                ? 'சேவாகிராம், மொரப்பூர் மற்றும் தருமபுரி மாவட்டத்தில் உள்ள சமூகங்களுடன் இணைந்து RIDO (ஊரக ஒருங்கிணைந்த மேம்பாட்டு நிறுவனம்) கல்வி, சுகாதாரம் மற்றும் சமூக நலப் பணிகளை முன்னெடுக்கிறது.'
                : 'RIDO (Rural Integrated Development Organisation) brings together volunteers, teachers, and residents around Sevagram, Morappur, Dharmapuri District to support education, health, and community welfare.'}
            </p>
          </div>
        </div>
      </section>

      {/* Filter Tabs & Search */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white p-5 rounded-2xl border border-[#DDD4C6] shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setTab('upcoming')}
              className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-colors ${
                tab === 'upcoming'
                  ? 'bg-[#1B3A29] text-white shadow-xs'
                  : 'bg-[#F2ECE3] text-[#4A433C] hover:bg-[#E7E0D4]'
              }`}
            >
              {isTamil ? 'வரவிருக்கும் பணிகள்' : 'Upcoming Drives'}
            </button>
            <button
              type="button"
              onClick={() => setTab('all')}
              className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-colors ${
                tab === 'all'
                  ? 'bg-[#1B3A29] text-white shadow-xs'
                  : 'bg-[#F2ECE3] text-[#4A433C] hover:bg-[#E7E0D4]'
              }`}
            >
              {isTamil ? 'அனைத்து நிகழ்வுகளும்' : 'All & Past Events'}
            </button>
          </div>

          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-[#8C8175] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder={
                isTamil
                  ? 'நிகழ்வு பெயர், இடம் அல்லது வகையைத் தேடவும்...'
                  : 'Search by event title, location, or drive type...'
              }
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input-field pl-10 text-sm py-2.5"
            />
          </div>
        </div>
      </section>

      {/* Events Listing or Helpful Empty State */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {loading ? (
          <LoadingSpinner message={isTamil ? 'நிகழ்வுகள் ஏற்றப்படுகின்றன...' : 'Loading events from database...'} />
        ) : events.length === 0 ? (
          <div className="bg-white rounded-2xl border border-[#DDD4C6] p-8 sm:p-12 text-center space-y-5 shadow-2xs">
            <div className="w-14 h-14 rounded-2xl bg-[#E8EFEA] text-[#1B3A29] flex items-center justify-center mx-auto">
              <Calendar className="w-7 h-7" />
            </div>
            <div className="space-y-2 max-w-xl mx-auto">
              <h2 className="text-xl sm:text-2xl font-bold text-[#1E1A16]">
                {searchTerm.trim()
                  ? isTamil
                    ? 'உங்கள் தேடலுக்குப் பொருந்தும் நிகழ்வுகள் இல்லை'
                    : 'No matching events right now'
                  : isTamil
                  ? 'புதிய நிகழ்வுகள் விரைவில் அறிவிக்கப்படும்'
                  : 'Upcoming Community Events Will Be Announced Soon'}
              </h2>
              <p className="text-sm sm:text-base text-[#554D45] leading-relaxed">
                {searchTerm.trim()
                  ? isTamil
                    ? 'வேறொரு தேடல் சொல்லை முயற்சிக்கவும் அல்லது அனைத்து நிகழ்வுகள் தாவலைப் பார்க்கவும்.'
                    : 'Try another search term or switch to All & Past Events. New community drives are posted here as soon as they are scheduled.'
                  : isTamil
                  ? 'தற்போது உறுதி செய்யப்பட்ட வரவிருக்கும் நிகழ்வுகள் எதுவும் பட்டியலிடப்படவில்லை. அடுத்தகட்ட கல்வி, சுகாதாரம் மற்றும் தன்னார்வலர் பணிகள் உறுதி செய்யப்பட்டவுடன் இங்கு வெளியிடப்படும். அதற்குள் நீங்கள் தன்னார்வலராகப் பதிவு செய்யலாம் அல்லது RIDO நிறுவனத்தைத் தொடர்பு கொள்ளலாம்.'
                  : 'There are currently no scheduled drives listed on this page. As soon as our next educational, healthcare, or community programme is confirmed, full details will be shared here. In the meantime, you can register as a volunteer or contact RIDO directly to get involved.'}
              </p>
            </div>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <Link
                to="/volunteer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#1B3A29] hover:bg-[#142B1F] text-white text-sm font-semibold transition-colors"
              >
                <HandHeart className="w-4 h-4" />
                <span>{isTamil ? 'தன்னார்வலராக இணைய' : 'Become a Volunteer'}</span>
              </Link>
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-[#1B3A29] text-[#1B3A29] hover:bg-[#E8EFEA] text-sm font-semibold transition-colors"
              >
                <Mail className="w-4 h-4" />
                <span>{isTamil ? 'RIDO-ஐ தொடர்பு கொள்ள' : 'Contact RIDO'}</span>
              </Link>
              {searchTerm.trim() && (
                <button
                  type="button"
                  onClick={() => setSearchTerm('')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#F2ECE3] hover:bg-[#E7E0D4] text-[#4A433C] text-sm font-semibold transition-colors"
                >
                  {isTamil ? 'தேடலை அழிக்க' : 'Clear Search'}
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {events.map((event) => {
              const eventDate = new Date(event.date);
              const isPast = eventDate < new Date();

              return (
                <div key={event._id} className="card-ngo flex flex-col justify-between group">
                  <div>
                    <div className="relative h-52 overflow-hidden bg-slate-100">
                      <img
                        src={event.image}
                        alt={event.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />

                      {/* Date Badge */}
                      <div className="absolute top-3 right-3 bg-white/95 backdrop-blur-md rounded-xl p-2 text-center shadow-md min-w-[54px]">
                        <span className="text-[10px] font-bold text-[#1B3A29] uppercase block">
                          {eventDate.toLocaleDateString('en-US', { month: 'short' })}
                        </span>
                        <span className="text-lg font-black text-slate-900 block leading-tight">
                          {eventDate.getDate()}
                        </span>
                      </div>

                      <div className="absolute top-3 left-3">
                        <Badge variant={isPast ? 'completed' : event.status}>
                          {isPast ? (isTamil ? 'நிறைவடைந்தது' : 'Completed') : event.status}
                        </Badge>
                      </div>
                    </div>

                    <div className="p-6 space-y-3">
                      <h3 className="text-base sm:text-lg font-bold text-slate-900 line-clamp-2 hover:text-[#1B3A29] transition-colors">
                        <Link to={`/events/${event._id}`}>{event.title}</Link>
                      </h3>

                      <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                        {event.shortDescription || event.description}
                      </p>

                      <div className="pt-2 space-y-1.5 text-xs text-slate-500 border-t border-slate-100">
                        <div className="flex items-center space-x-2">
                          <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span>{event.time || '10:00 AM - 02:00 PM'}</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span className="truncate">{event.location}</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Users className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span>
                            {isTamil ? 'ஒருங்கிணைப்பாளர்:' : 'Organizer:'} {event.organizer || 'RIDO Team'}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="p-6 pt-0 border-t border-slate-50 flex items-center justify-between">
                    <span className="text-xs text-slate-500 font-medium">
                      <strong>{event.registeredCount || 0}</strong> / {event.capacity || 100}{' '}
                      {isTamil ? 'இணைந்துள்ளனர்' : 'Joined'}
                    </span>
                    <Link
                      to={`/events/${event._id}`}
                      className="btn-primary py-2 px-4 text-xs font-semibold"
                    >
                      {isPast ? (isTamil ? 'சுருக்கம் காண்க' : 'View Summary') : isTamil ? 'விபரங்கள் & பதிவு' : 'Details & RSVP'}
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Meaningful Original Content About RIDO Community Programmes */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="max-w-3xl space-y-2.5">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#C2522B]">
            {isTamil ? 'எங்கள் சமூகத் திட்டங்கள்' : 'How We Serve Communities'}
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#1E1A16] tracking-tight">
            {isTamil
              ? 'RIDO-இன் சமூக நிகழ்வுகள் மற்றும் தன்னார்வலர் களப்பணிகள்'
              : 'Community Programmes & Volunteer Drives by RIDO'}
          </h2>
          <p className="text-sm sm:text-base text-[#554D45] leading-relaxed">
            {isTamil
              ? 'நமது நிகழ்வுகள் அனைத்தும் உள்ளூர் தேவைகளைக் கண்டறிந்து, பொதுமக்கள் மற்றும் தன்னார்வலர்களின் பங்களிப்புடன் எளிமையாகவும் வெளிப்படையாகவும் நடத்தப்படுகின்றன.'
              : 'RIDO organizes grassroots events and volunteer drives around real community needs—bringing together residents, educators, healthcare supporters, and youth volunteers for lasting local impact.'}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {programmeAreas.map((area) => {
            const Icon = area.icon;
            return (
              <article
                key={area.title}
                className="bg-white rounded-2xl border border-[#DDD4C6] p-6 space-y-3"
              >
                <div className="w-10 h-10 rounded-xl bg-[#E8EFEA] text-[#1B3A29] flex items-center justify-center">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-[#1E1A16]">{area.title}</h3>
                <p className="text-sm text-[#5A5248] leading-relaxed">{area.desc}</p>
              </article>
            );
          })}
        </div>
      </section>

      {/* Helpful Navigation Links */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-[#F2ECE3] border border-[#DDD4C6] rounded-2xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-1.5 max-w-2xl">
            <h2 className="text-xl font-bold text-[#1E1A16]">
              {isTamil ? 'மேலும் அறிய மற்றும் பங்கேற்க' : 'Explore More Ways to Connect with RIDO'}
            </h2>
            <p className="text-sm text-[#554D45] leading-relaxed">
              {isTamil
                ? 'எங்கள் நோக்கம், தொடர்ந்து நடைபெறும் திட்டங்கள் மற்றும் தன்னார்வலர் வாய்ப்புகளைப் பற்றி அறிந்து கொள்ளுங்கள்.'
                : 'Learn more about our mission, browse our active causes, sign up as a volunteer, or send us a message.'}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/about"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-white border border-[#DDD4C6] text-[#1B3A29] hover:bg-[#E8EFEA] text-sm font-semibold transition-colors"
            >
              <span>{isTamil ? 'எங்களைப் பற்றி' : 'About Us'}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/causes"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-white border border-[#DDD4C6] text-[#1B3A29] hover:bg-[#E8EFEA] text-sm font-semibold transition-colors"
            >
              <span>{isTamil ? 'எங்கள் பணிகள்' : 'Our Causes'}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/volunteer"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#1B3A29] hover:bg-[#142B1F] text-white text-sm font-semibold transition-colors"
            >
              <span>{isTamil ? 'தன்னார்வலர்' : 'Volunteer'}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/contact"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#C2522B] hover:bg-[#A94320] text-white text-sm font-semibold transition-colors"
            >
              <span>{isTamil ? 'தொடர்பு கொள்ள' : 'Contact Us'}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Events;
