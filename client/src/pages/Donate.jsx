import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  ShieldCheck,
  AlertCircle,
  Clock,
  Lock,
  Copy,
  Check,
  ExternalLink,
  Heart,
  BookOpen,
  Utensils,
  Stethoscope,
  Users,
  ArrowRight,
  MessageCircle,
  Info
} from 'lucide-react';
import { donationsApi, causesApi } from '../services/api';
import Modal from '../components/common/Modal';
import Badge from '../components/common/Badge';
import { useLanguage, getLocalizedCause } from '../context/LanguageContext';
import {
  PRESET_DONATION_AMOUNTS,
  validateDonationForm,
  buildWhatsAppMessagePreview
} from '../utils/donation';

const WhatsAppIcon = ({ className = 'w-5 h-5' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="currentColor"
    className={className}
    aria-hidden="true"
  >
    <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2zm5.82 14.01c-.24.68-1.42 1.3-1.95 1.38-.5.08-1.13.11-1.82-.11-.42-.13-.96-.31-1.65-.61-2.9-1.25-4.79-4.18-4.93-4.37-.14-.2-1.18-1.57-1.18-2.99 0-1.42.74-2.12 1.01-2.41.26-.29.58-.36.77-.36.19 0 .39 0 .56.01.18.01.42-.07.66.5.24.58.82 2 .89 2.15.07.14.12.31.02.5-.1.19-.14.31-.29.48-.14.17-.3.38-.43.51-.14.14-.29.3-.13.59.17.29.74 1.22 1.59 1.98 1.09.97 2.01 1.27 2.3 1.42.29.14.46.12.63-.07.17-.19.72-.84.91-1.13.19-.29.39-.24.65-.14.26.1 1.68.79 1.97.94.29.14.48.22.55.34.07.12.07.7-.17 1.38z" />
  </svg>
);

const OBJECT_ID_REGEX = /^[a-f\d]{24}$/i;

export const Donate = () => {
  const [searchParams] = useSearchParams();
  const preselectedCauseId = searchParams.get('causeId') || '';
  const initialAmountParam = Number(searchParams.get('amount'));
  const customInputRef = useRef(null);

  // Remote config & causes
  const [config, setConfig] = useState({
    loading: true,
    whatsappConfigured: false,
    error: false
  });
  const [causes, setCauses] = useState([]);

  // Form state
  const isInitialPreset = PRESET_DONATION_AMOUNTS.includes(initialAmountParam);
  const [selectedPreset, setSelectedPreset] = useState(
    initialAmountParam > 0 && isInitialPreset
      ? initialAmountParam
      : initialAmountParam > 0
      ? 'custom'
      : 500
  );
  const [customAmount, setCustomAmount] = useState(
    initialAmountParam > 0 && !isInitialPreset ? String(initialAmountParam) : ''
  );
  const [selectedCauseId, setSelectedCauseId] = useState(
    OBJECT_ID_REGEX.test(preselectedCauseId) ? preselectedCauseId : ''
  );
  const [donorName, setDonorName] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');

  // Validation & modal state
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Modal step: null | 'confirm' | 'submitted'
  const [modalStep, setModalStep] = useState(null);
  const [pendingPayload, setPendingPayload] = useState(null);
  const [submittedRecord, setSubmittedRecord] = useState(null);
  const [popupBlocked, setPopupBlocked] = useState(false);
  const [copied, setCopied] = useState(false);

  const { language, isTamil } = useLanguage();

  useEffect(() => {
    const loadInitialData = async () => {
      try {
        const configRes = await donationsApi.getConfig();
        if (configRes.data?.success) {
          setConfig({
            loading: false,
            whatsappConfigured: Boolean(configRes.data.data?.whatsappConfigured),
            error: false
          });
        } else {
          setConfig({ loading: false, whatsappConfigured: false, error: false });
        }
      } catch {
        setConfig({ loading: false, whatsappConfigured: false, error: true });
      }

      try {
        const causesRes = await causesApi.getAll({ status: 'active' });
        if (causesRes.data?.success && Array.isArray(causesRes.data.data)) {
          setCauses(causesRes.data.data);
        }
      } catch {
        setCauses([]);
      }
    };

    loadInitialData();
  }, []);

  const activeAmount = selectedPreset === 'custom' ? customAmount : selectedPreset;

  const selectedCauseObj = causes.find((c) => c._id === selectedCauseId);
  const localizedCause = selectedCauseObj ? getLocalizedCause(selectedCauseObj, language) : null;
  const effectiveCauseTitle = selectedCauseObj ? selectedCauseObj.title : 'General NGO Fund';

  const handlePresetClick = (val) => {
    setSelectedPreset(val);
    setCustomAmount('');
    setFieldErrors((prev) => ({ ...prev, amount: undefined }));
  };

  const handleCustomSelect = () => {
    setSelectedPreset('custom');
    setFieldErrors((prev) => ({ ...prev, amount: undefined }));
    setTimeout(() => {
      customInputRef.current?.focus();
    }, 30);
  };

  const handleCustomAmountChange = (e) => {
    setSelectedPreset('custom');
    setCustomAmount(e.target.value);
    if (fieldErrors.amount) {
      setFieldErrors((prev) => ({ ...prev, amount: undefined }));
    }
  };

  const handleReviewBeforeWhatsApp = (e) => {
    e.preventDefault();
    setSubmitError('');

    const { isValid, errors, sanitized } = validateDonationForm(
      {
        donorName,
        phone,
        amount: activeAmount,
        message
      },
      isTamil
    );

    setFieldErrors(errors);

    if (!isValid) {
      return;
    }

    const previewMessage = buildWhatsAppMessagePreview({
      donorName: sanitized.donorName,
      phone: sanitized.phone,
      amount: sanitized.amount,
      message: sanitized.message,
      causeTitle: effectiveCauseTitle
    });

    setPendingPayload({
      ...sanitized,
      causeId: selectedCauseId || null,
      causeTitle: effectiveCauseTitle,
      previewMessage
    });
    setPopupBlocked(false);
    setCopied(false);
    setModalStep('confirm');
  };

  const handleConfirmAndOpenWhatsApp = async () => {
    if (!pendingPayload) return;
    setSubmitError('');
    setSubmitting(true);

    try {
      const res = await donationsApi.create({
        donorName: pendingPayload.donorName,
        phone: pendingPayload.phone,
        amount: pendingPayload.amount,
        causeId: pendingPayload.causeId,
        message: pendingPayload.message
      });

      if (!res.data?.success || !res.data?.data) {
        setSubmitError(
          isTamil
            ? 'நன்கொடை கோரிக்கையை சேமிக்க முடியவில்லை. தயவுசெய்து மீண்டும் முயற்சிக்கவும்.'
            : 'Unable to save your donation request. Please try again.'
        );
        setSubmitting(false);
        return;
      }

      const saved = res.data.data;
      setSubmittedRecord(saved);
      setModalStep('submitted');

      // Update local config state in case owner configured it dynamically
      setConfig((prev) => ({
        ...prev,
        whatsappConfigured: Boolean(saved.whatsappConfigured)
      }));

      // Open WhatsApp ONLY when the backend provides a verified wa.me URL
      if (saved.whatsappConfigured && saved.whatsappUrl) {
        const win = window.open(saved.whatsappUrl, '_blank', 'noopener,noreferrer');
        if (!win || win.closed || typeof win.closed === 'undefined') {
          setPopupBlocked(true);
        }
      }
    } catch (err) {
      const serverMsg = err.response?.data?.message;
      setSubmitError(
        serverMsg ||
          (isTamil
            ? 'சர்வருடன் இணைக்க முடியவில்லை. உங்கள் இணைய இணைப்பை சரிபார்த்து மீண்டும் முயற்சிக்கவும்.'
            : 'Could not reach the server to save your donation request. Please check your connection and try again.')
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyMessage = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const handleResetAfterSubmit = () => {
    setModalStep(null);
    setSubmittedRecord(null);
    setPendingPayload(null);
    setDonorName('');
    setPhone('');
    setMessage('');
    setSelectedPreset(500);
    setCustomAmount('');
    setFieldErrors({});
    setSubmitError('');
    setPopupBlocked(false);
  };

  const parsedDisplayAmount = Number(activeAmount);
  const hasValidDisplayAmount = Number.isFinite(parsedDisplayAmount) && parsedDisplayAmount > 0;

  return (
    <div className="space-y-12 sm:space-y-16 pb-24 pt-24 sm:pt-28">
      {/* Header Banner */}
      <section className="bg-gradient-to-b from-[#F5EFEB] to-[#FAF7F2] border-b border-sandstone-200/90 py-10 sm:py-14 -mt-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl space-y-4">
            <div className="inline-flex items-center space-x-2 text-forest-900 text-xs font-bold uppercase tracking-wider bg-forest-100 px-3.5 py-1.5 rounded-full border border-forest-200/80 shadow-2xs">
              <Heart className="w-3.5 h-3.5 text-terracotta-600 fill-terracotta-600" />
              <span>{isTamil ? 'தானம் செய் • வாட்ஸ்அப் மூலம்' : 'Donate Now • Via WhatsApp'}</span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-bark-900 tracking-tight font-serif-heading">
              {isTamil
                ? 'RIDO (ஊரக ஒருங்கிணைந்த மேம்பாட்டு நிறுவனம்) நற்பணிகளுக்கு துணை நில்லுங்கள்'
                : 'Support RIDO’s Grassroots Work'}
            </h1>

            <p className="text-base sm:text-lg text-bark-600 leading-relaxed font-normal">
              {isTamil
                ? 'உங்கள் ஒவ்வொரு நன்கொடையும் கிராமப்புற மாணவர்களின் கல்விப் பொருட்கள், முதியோர் சத்தான உணவு, இலவச மருத்துவ முகாம்கள் மற்றும் மகளிர் வாழ்வாதார பயிற்சிகளுக்கு நேரடியாக உதவுகிறது.'
                : 'Every contribution helps provide school learning kits, nutritious hot meals for elders, free mobile health checkups, and livelihood training for rural families across Tamil Nadu.'}
            </p>

            {/* Honest mode badges */}
            <div className="pt-2 flex flex-wrap gap-2.5 text-xs font-semibold text-bark-700">
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-sandstone-300 shadow-2xs">
                <MessageCircle className="w-4 h-4 text-[#1F8A4C]" />
                <span>
                  {isTamil ? 'நேரடி வாட்ஸ்அப் கோரிக்கை' : 'Direct WhatsApp Request'}
                </span>
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-sandstone-300 shadow-2xs">
                <ShieldCheck className="w-4 h-4 text-forest-700" />
                <span>
                  {isTamil ? 'கட்டணம் நேரடியாக சரிபார்க்கப்படும்' : 'Verified Manually by NGO Team'}
                </span>
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-sandstone-300 shadow-2xs">
                <Lock className="w-4 h-4 text-terracotta-600" />
                <span>
                  {isTamil ? 'ஆன்லைன் பேமெண்ட் கேட்வே இல்லை' : 'No Card / Gateway Details Needed'}
                </span>
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Owner WhatsApp Configuration Notice (when not yet configured or backend offline) */}
        {!config.loading && config.error && (
          <div
            className="mb-8 p-4 sm:p-5 rounded-2xl bg-red-50 border border-red-200 flex items-start space-x-3 text-red-900 text-xs sm:text-sm"
            role="alert"
          >
            <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <strong className="font-bold block">
                {isTamil
                  ? 'சர்வர் இணைப்பு கிடைக்கவில்லை'
                  : 'Unable to Reach Donation Server'}
              </strong>
              <p className="text-red-800 leading-relaxed">
                {isTamil
                  ? 'தற்போது நன்கொடை கோரிக்கை சேவையுடன் இணைக்க முடியவில்லை. தயவுசெய்து சிறிது நேரம் கழித்து மீண்டும் முயற்சிக்கவும்.'
                  : 'We could not connect to the RIDO backend right now. Please ensure the server is running and refresh the page before submitting a request.'}
              </p>
            </div>
          </div>
        )}

        {!config.loading && !config.error && !config.whatsappConfigured && (
          <div
            className="mb-8 p-4 sm:p-5 rounded-2xl bg-amber-50 border border-amber-300/80 flex items-start space-x-3.5 text-amber-950 text-xs sm:text-sm shadow-2xs"
            role="status"
          >
            <Info className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <strong className="font-bold block">
                {isTamil
                  ? 'அதிகாரப்பூர்வ வாட்ஸ்அப் எண் இன்னும் அமைக்கப்படவில்லை'
                  : 'Official WhatsApp Number Pending Setup'}
              </strong>
              <p className="text-amber-900/90 leading-relaxed">
                {isTamil
                  ? 'நேரடி வாட்ஸ்அப் இணைப்பு தொடங்குவதற்கு முன் நிர்வாகி அதிகாரப்பூர்வ வாட்ஸ்அப் எண்ணை உள்ளமைக்க வேண்டும். நீங்கள் இப்போதே உங்கள் நன்கொடை கோரிக்கையை “Pending” நிலையில் பதிவு செய்து செய்தியை நகலெடுக்கலாம்.'
                  : 'The live WhatsApp redirect is paused until the NGO owner configures the official WhatsApp number on the server. You can still submit your donation request as Pending and copy the pre-filled message.'}
              </p>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left Column: Donation Request Form */}
          <div className="lg:col-span-7">
            <form
              onSubmit={handleReviewBeforeWhatsApp}
              noValidate
              className="bg-white p-6 sm:p-8 rounded-3xl border border-sandstone-300 shadow-soft space-y-7"
            >
              <div className="border-b border-sandstone-200 pb-4">
                <h2 className="text-xl sm:text-2xl font-extrabold text-bark-900 font-serif-heading">
                  {isTamil ? 'நன்கொடை கோரிக்கை படிவம்' : 'Send a Donation Request'}
                </h2>
                <p className="text-xs sm:text-sm text-bark-600 mt-1">
                  {isTamil
                    ? 'கீழே உள்ள விபரங்களை நிரப்பவும். எங்களது அதிகாரப்பூர்வ UPI / கட்டண விபரங்களை வாட்ஸ்அப்பில் பகிர்வோம்.'
                    : 'Fill in your intention below. Our team will share the official UPI ID or payment link with you on WhatsApp.'}
                </p>
              </div>

              {/* 1. Amount Selection */}
              <div className="space-y-3">
                <label className="text-sm font-extrabold text-bark-900 uppercase tracking-wide flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-forest-800 text-white text-xs flex items-center justify-center font-bold">
                    1
                  </span>
                  <span>
                    {isTamil ? 'நன்கொடை தொகையை தேர்வு செய்க (INR) *' : 'Select Donation Amount (INR) *'}
                  </span>
                </label>

                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                  {PRESET_DONATION_AMOUNTS.map((amt) => {
                    const isActive = selectedPreset === amt;
                    return (
                      <button
                        key={amt}
                        type="button"
                        onClick={() => handlePresetClick(amt)}
                        aria-pressed={isActive}
                        className={`py-3 px-2 rounded-2xl text-sm font-extrabold border transition-all ${
                          isActive
                            ? 'bg-forest-900 text-white border-forest-900 shadow-forest ring-2 ring-terracotta-400'
                            : 'bg-sandstone-50 hover:bg-sandstone-100 text-bark-800 border-sandstone-300'
                        }`}
                      >
                        ₹{amt.toLocaleString('en-IN')}
                      </button>
                    );
                  })}

                  <button
                    type="button"
                    onClick={handleCustomSelect}
                    aria-pressed={selectedPreset === 'custom'}
                    className={`col-span-2 sm:col-span-1 py-3 px-2 rounded-2xl text-xs font-extrabold border transition-all ${
                      selectedPreset === 'custom'
                        ? 'bg-terracotta-600 text-white border-terracotta-600 shadow-terracotta ring-2 ring-terracotta-300'
                        : 'bg-sandstone-50 hover:bg-sandstone-100 text-bark-700 border-dashed border-sandstone-400'
                    }`}
                  >
                    {isTamil ? 'பிற தொகை' : 'Custom'}
                  </button>
                </div>

                {/* Custom Amount Input Field */}
                <div className="pt-1">
                  <label
                    htmlFor="custom-amount-input"
                    className="block text-xs font-bold text-bark-700 mb-1.5"
                  >
                    {isTamil ? 'குறிப்பிட்ட தொகையை உள்ளிடவும் (₹)' : 'Custom Amount (₹)'}
                  </label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-bark-500 font-extrabold text-base">
                      ₹
                    </span>
                    <input
                      ref={customInputRef}
                      id="custom-amount-input"
                      type="number"
                      min="1"
                      step="1"
                      inputMode="numeric"
                      placeholder={
                        isTamil ? 'எ.கா. 1500' : 'Enter any amount greater than 0 (e.g. 1500)'
                      }
                      value={customAmount}
                      onChange={handleCustomAmountChange}
                      aria-invalid={Boolean(fieldErrors.amount)}
                      className={`input-field pl-9 text-base font-semibold ${
                        fieldErrors.amount ? 'border-red-500 focus:ring-red-500 focus:border-red-500' : ''
                      }`}
                    />
                  </div>
                  {fieldErrors.amount && (
                    <p className="mt-1.5 text-xs font-semibold text-red-600 flex items-center gap-1" role="alert">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>{fieldErrors.amount}</span>
                    </p>
                  )}
                </div>
              </div>

              {/* 2. Donor Information */}
              <div className="space-y-4 pt-4 border-t border-sandstone-200">
                <div className="text-sm font-extrabold text-bark-900 uppercase tracking-wide flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-forest-800 text-white text-xs flex items-center justify-center font-bold">
                    2
                  </span>
                  <span>{isTamil ? 'நன்கொடையாளர் விபரங்கள்' : 'Your Details'}</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Full Name */}
                  <div>
                    <label
                      htmlFor="donor-name"
                      className="block text-xs font-bold text-bark-700 uppercase tracking-wider mb-1.5"
                    >
                      {isTamil ? 'முழுப் பெயர் *' : 'Full Name *'}
                    </label>
                    <input
                      id="donor-name"
                      type="text"
                      required
                      autoComplete="name"
                      maxLength={100}
                      placeholder={isTamil ? 'எ.கா. ரமேஷ் குமார்' : 'e.g. Ramesh Kumar'}
                      value={donorName}
                      onChange={(e) => {
                        setDonorName(e.target.value);
                        if (fieldErrors.donorName) {
                          setFieldErrors((prev) => ({ ...prev, donorName: undefined }));
                        }
                      }}
                      aria-invalid={Boolean(fieldErrors.donorName)}
                      className={`input-field text-sm ${
                        fieldErrors.donorName ? 'border-red-500 focus:ring-red-500 focus:border-red-500' : ''
                      }`}
                    />
                    {fieldErrors.donorName && (
                      <p className="mt-1.5 text-xs font-semibold text-red-600 flex items-center gap-1" role="alert">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                        <span>{fieldErrors.donorName}</span>
                      </p>
                    )}
                  </div>

                  {/* Phone Number */}
                  <div>
                    <label
                      htmlFor="donor-phone"
                      className="block text-xs font-bold text-bark-700 uppercase tracking-wider mb-1.5"
                    >
                      {isTamil ? 'தொலைபேசி எண் (WhatsApp) *' : 'Phone Number *'}
                    </label>
                    <input
                      id="donor-phone"
                      type="tel"
                      required
                      autoComplete="tel"
                      maxLength={20}
                      placeholder={isTamil ? 'எ.கா. +91 9XXXXXXXXX' : 'e.g. +91 9XXXXXXXXX'}
                      value={phone}
                      onChange={(e) => {
                        setPhone(e.target.value);
                        if (fieldErrors.phone) {
                          setFieldErrors((prev) => ({ ...prev, phone: undefined }));
                        }
                      }}
                      aria-invalid={Boolean(fieldErrors.phone)}
                      className={`input-field text-sm ${
                        fieldErrors.phone ? 'border-red-500 focus:ring-red-500 focus:border-red-500' : ''
                      }`}
                    />
                    {fieldErrors.phone ? (
                      <p className="mt-1.5 text-xs font-semibold text-red-600 flex items-center gap-1" role="alert">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                        <span>{fieldErrors.phone}</span>
                      </p>
                    ) : (
                      <p className="mt-1 text-[11px] text-bark-500">
                        {isTamil ? '10 முதல் 15 இலக்கங்கள்' : 'Enter 10–15 digits (include country code if outside India).'}
                      </p>
                    )}
                  </div>
                </div>

                {/* Optional Cause Dropdown (shown only when real active causes are loaded) */}
                {causes.length > 0 && (
                  <div>
                    <label
                      htmlFor="donor-cause"
                      className="block text-xs font-bold text-bark-700 uppercase tracking-wider mb-1.5"
                    >
                      {isTamil ? 'திட்டத்தை தேர்வு செய்க (விருப்பப்பட்டால்)' : 'Preferred Cause (Optional)'}
                    </label>
                    <select
                      id="donor-cause"
                      value={selectedCauseId}
                      onChange={(e) => setSelectedCauseId(e.target.value)}
                      className="input-field text-sm font-medium"
                    >
                      <option value="">
                        {isTamil
                          ? 'பொது நல நிதி (அவசரத் தேவைக்கு பயன்படுத்த)'
                          : 'General NGO Fund (Where Most Needed)'}
                      </option>
                      {causes.map((c) => {
                        const loc = getLocalizedCause(c, language);
                        return (
                          <option key={c._id} value={c._id}>
                            {loc.title} ({loc.category})
                          </option>
                        );
                      })}
                    </select>
                  </div>
                )}

                {/* Optional Message */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label
                      htmlFor="donor-message"
                      className="block text-xs font-bold text-bark-700 uppercase tracking-wider"
                    >
                      {isTamil ? 'நன்கொடை செய்தி (விருப்பப்பட்டால்)' : 'Donation Message (Optional)'}
                    </label>
                    <span className="text-[11px] text-bark-400">{message.length}/500</span>
                  </div>
                  <textarea
                    id="donor-message"
                    rows={3}
                    maxLength={500}
                    placeholder={
                      isTamil
                        ? 'உங்கள் வாழ்த்துகள் அல்லது குறிப்பிட்ட நோக்கத்தை பதிவிடவும்...'
                        : 'Share a note, dedication, or question for RIDO...'
                    }
                    value={message}
                    onChange={(e) => {
                      setMessage(e.target.value);
                      if (fieldErrors.message) {
                        setFieldErrors((prev) => ({ ...prev, message: undefined }));
                      }
                    }}
                    className={`input-field text-sm resize-none ${
                      fieldErrors.message ? 'border-red-500 focus:ring-red-500 focus:border-red-500' : ''
                    }`}
                  />
                  {fieldErrors.message && (
                    <p className="mt-1.5 text-xs font-semibold text-red-600 flex items-center gap-1" role="alert">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>{fieldErrors.message}</span>
                    </p>
                  )}
                </div>
              </div>

              {/* Privacy Note */}
              <div className="p-4 rounded-2xl bg-forest-50 border border-forest-200/80 flex items-start space-x-3 text-xs text-bark-700">
                <Lock className="w-4 h-4 text-forest-700 shrink-0 mt-0.5" />
                <p className="leading-relaxed">
                  <strong className="font-bold text-forest-950">
                    {isTamil ? 'தனியுரிமை பாதுகாப்பு: ' : 'Privacy Notice: '}
                  </strong>
                  {isTamil
                    ? 'உங்கள் பெயர் மற்றும் தொலைபேசி எண் இந்த நன்கொடை கோரிக்கையை ஒருங்கிணைக்கவும், அதிகாரப்பூர்வ கட்டண விபரங்களை வாட்ஸ்அப்பில் பகிரவும், நிர்வாகப் பதிவில் சரிபார்க்கவும் மட்டுமே பயன்படுத்தப்படும். மூன்றாம் தரப்பினருடன் பகிரப்படமாட்டாது.'
                    : 'Your name and phone number are used solely to coordinate this donation request, share official payment details via WhatsApp, and verify receipt in our secure admin system. We never sell or share donor information with third parties.'}
                </p>
              </div>

              {submitError && (
                <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-start gap-2" role="alert">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{submitError}</span>
                </div>
              )}

              {/* Prominent Proceed to Donate via WhatsApp Button */}
              <div className="space-y-3 pt-1">
                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-2.5 px-6 py-4 rounded-2xl bg-[#1F8A4C] hover:bg-[#17703C] active:bg-[#12582F] text-white text-base font-bold shadow-md hover:shadow-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[#25D366] focus:ring-offset-2 hover:-translate-y-0.5 active:translate-y-0"
                >
                  <WhatsAppIcon className="w-5 h-5 shrink-0" />
                  <span>
                    {isTamil
                      ? `வாட்ஸ்அப் மூலம் தானம் செய்ய தொடரவும்${hasValidDisplayAmount ? ` (₹${parsedDisplayAmount.toLocaleString('en-IN')})` : ''}`
                      : `Proceed to Donate via WhatsApp${hasValidDisplayAmount ? ` • ₹${parsedDisplayAmount.toLocaleString('en-IN')}` : ''}`}
                  </span>
                </button>

                <p className="text-[11px] text-bark-500 text-center leading-relaxed">
                  {isTamil
                    ? 'தொடர்வதன் மூலம் உடனடியாக பணம் பிடித்தம் செய்யப்படாது. உறுதிப்படுத்தல் திரை முதலில் திறக்கும்.'
                    : 'No money is charged here. A confirmation preview will open before WhatsApp launches.'}
                </p>
              </div>
            </form>
          </div>

          {/* Right Column: Summary & How It Works */}
          <div className="lg:col-span-5 space-y-6">
            {/* Live Summary Card */}
            <div className="sticky top-28 space-y-6">
              <div className="bg-white p-6 sm:p-7 rounded-3xl border border-sandstone-300 shadow-soft space-y-5">
                <h3 className="text-base font-extrabold text-bark-900 border-b border-sandstone-200 pb-3 flex items-center justify-between font-serif-heading">
                  <span>{isTamil ? 'நன்கொடை சுருக்கம்' : 'Request Summary'}</span>
                  <Badge variant="Pending" size="xs">
                    {isTamil ? 'நிலுவையில்' : 'Pending'}
                  </Badge>
                </h3>

                <div className="space-y-3 text-xs sm:text-sm">
                  <div className="flex justify-between items-center text-bark-600 gap-3">
                    <span>{isTamil ? 'நன்கொடையாளர்:' : 'Donor Name:'}</span>
                    <span className="font-semibold text-bark-900 text-right truncate">
                      {donorName.trim() || (isTamil ? '—' : 'Not entered')}
                    </span>
                  </div>

                  <div className="flex justify-between items-center text-bark-600 gap-3">
                    <span>{isTamil ? 'தொலைபேசி:' : 'Phone:'}</span>
                    <span className="font-semibold text-bark-900 text-right">
                      {phone.trim() || (isTamil ? '—' : 'Not entered')}
                    </span>
                  </div>

                  <div className="flex justify-between items-start text-bark-600 gap-3">
                    <span className="shrink-0">{isTamil ? 'திட்டம்:' : 'Cause:'}</span>
                    <span className="font-semibold text-bark-900 text-right">
                      {localizedCause
                        ? localizedCause.title
                        : isTamil
                        ? 'பொது நல நிதி'
                        : 'General NGO Fund'}
                    </span>
                  </div>

                  <div className="pt-3 border-t border-sandstone-200 flex justify-between items-baseline">
                    <span className="text-sm font-extrabold text-bark-900">
                      {isTamil ? 'கோரிய தொகை:' : 'Requested Amount:'}
                    </span>
                    <span className="text-2xl sm:text-3xl font-extrabold text-forest-900 font-serif-heading">
                      {hasValidDisplayAmount ? `₹${parsedDisplayAmount.toLocaleString('en-IN')}` : '₹0'}
                    </span>
                  </div>
                </div>

                {/* 3-Step Workflow Explainer */}
                <div className="pt-4 border-t border-sandstone-200 space-y-3">
                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-forest-900">
                    {isTamil ? 'இது எவ்வாறு செயல்படுகிறது?' : 'How WhatsApp Donation Works'}
                  </h4>
                  <ol className="space-y-3 text-xs text-bark-600">
                    <li className="flex items-start gap-2.5">
                      <span className="w-5 h-5 rounded-full bg-forest-100 text-forest-800 font-bold flex items-center justify-center shrink-0 mt-0.5">
                        1
                      </span>
                      <span>
                        <strong className="text-bark-900">
                          {isTamil ? 'கோரிக்கையை அனுப்புக: ' : 'Submit Your Request: '}
                        </strong>
                        {isTamil
                          ? 'உங்கள் விபரங்கள் பாதுகாப்பாக “Pending” நிலையில் சேமிக்கப்படும்.'
                          : 'Your request is saved securely in our system as Pending.'}
                      </span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <span className="w-5 h-5 rounded-full bg-forest-100 text-forest-800 font-bold flex items-center justify-center shrink-0 mt-0.5">
                        2
                      </span>
                      <span>
                        <strong className="text-bark-900">
                          {isTamil ? 'வாட்ஸ்அப் செய்தி: ' : 'Chat on WhatsApp: '}
                        </strong>
                        {isTamil
                          ? 'முன்பே நிரப்பப்பட்ட செய்தியுடன் எங்கள் அதிகாரப்பூர்வ வாட்ஸ்அப் திறக்கும்.'
                          : 'Send the pre-filled message to receive our official UPI ID or payment link.'}
                      </span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <span className="w-5 h-5 rounded-full bg-forest-100 text-forest-800 font-bold flex items-center justify-center shrink-0 mt-0.5">
                        3
                      </span>
                      <span>
                        <strong className="text-bark-900">
                          {isTamil ? 'பணம் செலுத்தி சரிபார்க்க: ' : 'Pay & Verify Separately: '}
                        </strong>
                        {isTamil
                          ? 'உங்கள் கட்டணத்தை நேரில் சரிபார்த்த பிறகே “Payment Confirmed” என புதுப்பிக்கப்படும்.'
                          : 'Complete payment directly via the shared details. Our admin verifies receipt before confirming.'}
                      </span>
                    </li>
                  </ol>
                </div>
              </div>

              {/* How donations support the NGO */}
              <div className="bg-[#FAF7F2] p-6 rounded-3xl border border-sandstone-300/90 space-y-3.5">
                <h4 className="text-sm font-extrabold text-bark-900 font-serif-heading">
                  {isTamil
                    ? 'உங்கள் நன்கொடை எவ்வாறு உதவுகிறது?'
                    : 'Where Your Contribution Goes'}
                </h4>
                <div className="grid grid-cols-1 gap-2.5 text-xs text-bark-700">
                  <div className="flex items-center gap-2.5">
                    <BookOpen className="w-4 h-4 text-forest-700 shrink-0" />
                    <span>
                      {isTamil
                        ? 'பள்ளி மாணவர்களுக்கு நோட்டுப் புத்தகங்கள் & கல்விப் பொருட்கள்'
                        : 'Notebooks, school kits & evening study support for rural children'}
                    </span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Utensils className="w-4 h-4 text-terracotta-600 shrink-0" />
                    <span>
                      {isTamil
                        ? 'ஆதரவற்ற முதியோருக்கு சூடான சத்தான உணவு'
                        : 'Nutritious daily meals and dry ration packs for families in need'}
                    </span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Stethoscope className="w-4 h-4 text-forest-700 shrink-0" />
                    <span>
                      {isTamil
                        ? 'இலவச கிராமப்புற மருத்துவ முகாம்கள் & மருந்துகள்'
                        : 'Mobile rural health camps, screening & essential medicines'}
                    </span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Users className="w-4 h-4 text-terracotta-600 shrink-0" />
                    <span>
                      {isTamil
                        ? 'மகளிர் வாழ்வாதார தையல் மற்றும் திறன் பயிற்சிகள்'
                        : 'Women’s vocational tailoring & livelihood empowerment centers'}
                    </span>
                  </div>
                </div>
                <div className="pt-2">
                  <Link
                    to="/causes"
                    className="inline-flex items-center gap-1 text-xs font-bold text-forest-800 hover:text-forest-950"
                  >
                    <span>{isTamil ? 'அனைத்து திட்டங்களையும் காண்க' : 'Explore all active causes'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CONFIRMATION MODAL (Step 1: Confirm BEFORE opening WhatsApp | Step 2: Saved as Pending) */}
      <Modal
        isOpen={Boolean(modalStep)}
        onClose={() => {
          if (!submitting) {
            if (modalStep === 'submitted') {
              handleResetAfterSubmit();
            } else {
              setModalStep(null);
            }
          }
        }}
        title={
          modalStep === 'confirm'
            ? isTamil
              ? 'வாட்ஸ்அப் திறக்கும் முன் உறுதிப்படுத்தவும்'
              : 'Confirm Your Donation Request'
            : isTamil
            ? 'நன்கொடை கோரிக்கை பதிவு செய்யப்பட்டது (நிலுவையில்)'
            : 'Donation Request Recorded (Pending)'
        }
        maxWidth="max-w-lg"
      >
        {modalStep === 'confirm' && pendingPayload && (
          <div className="space-y-5">
            {/* Important Disclaimer */}
            <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 flex items-start gap-2.5 text-xs text-amber-950">
              <Clock className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
              <p className="leading-relaxed">
                {isTamil
                  ? 'இது ஒரு நன்கொடை கோரிக்கை மட்டுமே. உங்கள் கட்டணம் இப்போது முழுமையடையாது. வாட்ஸ்அப்பில் RIDO (ஊரக ஒருங்கிணைந்த மேம்பாட்டு நிறுவனம்) பகிரும் அதிகாரப்பூர்வ UPI ID / இணைப்பு வழியாக தனியாக பணம் செலுத்த வேண்டும்.'
                  : 'This does NOT complete your payment. Your request will be saved as Pending, and you will need to complete payment separately using the official UPI ID or payment link shared by RIDO on WhatsApp.'}
              </p>
            </div>

            {/* Summary */}
            <div className="p-4 rounded-2xl bg-sandstone-50 border border-sandstone-200 text-xs space-y-2">
              <div className="flex justify-between gap-3">
                <span className="text-bark-500 font-medium">{isTamil ? 'பெயர்:' : 'Donor Name:'}</span>
                <span className="font-bold text-bark-900 text-right">{pendingPayload.donorName}</span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-bark-500 font-medium">{isTamil ? 'தொலைபேசி:' : 'Phone Number:'}</span>
                <span className="font-semibold text-bark-900 text-right">{pendingPayload.phone}</span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-bark-500 font-medium">{isTamil ? 'திட்டம்:' : 'Cause:'}</span>
                <span className="font-semibold text-bark-900 text-right">{pendingPayload.causeTitle}</span>
              </div>
              <div className="flex justify-between gap-3 pt-2 border-t border-sandstone-200 text-sm font-extrabold">
                <span className="text-bark-900">{isTamil ? 'கோரிய தொகை:' : 'Donation Amount:'}</span>
                <span className="text-forest-900">
                  ₹{Number(pendingPayload.amount).toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            {/* Pre-filled Message Preview */}
            <div className="space-y-1.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-bark-500 block">
                {isTamil ? 'வாட்ஸ்அப் செய்தி முன்னோட்டம்' : 'Pre-filled WhatsApp Message Preview'}
              </span>
              <pre className="whitespace-pre-wrap font-sans text-xs bg-[#E9F7EF] border border-[#B7E1C7] text-bark-900 rounded-2xl p-4 leading-relaxed">
                {pendingPayload.previewMessage}
              </pre>
            </div>

            {!config.whatsappConfigured && (
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-[11px] text-amber-900 font-medium">
                {isTamil
                  ? 'குறிப்பு: அதிகாரப்பூர்வ வாட்ஸ்அப் எண் இன்னும் சேர்க்கப்படாததால் நேரடி வாட்ஸ்அப் பக்கம் திறக்காது; கோரிக்கை “Pending” நிலையில் சேமிக்கப்படும்.'
                  : 'Note: The official NGO WhatsApp number is not configured yet, so WhatsApp will not redirect automatically. Your request will still be saved as Pending and you can copy the message.'}
              </div>
            )}

            {submitError && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-start gap-2" role="alert">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{submitError}</span>
              </div>
            )}

            <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3 pt-1">
              <button
                type="button"
                disabled={submitting}
                onClick={() => setModalStep(null)}
                className="btn-secondary py-2.5 px-5 text-xs font-semibold"
              >
                {isTamil ? 'திருத்துக' : 'Edit Details'}
              </button>

              <button
                type="button"
                disabled={submitting}
                onClick={handleConfirmAndOpenWhatsApp}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#1F8A4C] hover:bg-[#17703C] text-white text-sm font-bold shadow-sm transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
              >
                <WhatsAppIcon className="w-4 h-4" />
                <span>
                  {submitting
                    ? isTamil
                      ? 'சேமிக்கிறது...'
                      : 'Saving Request...'
                    : config.whatsappConfigured
                    ? isTamil
                      ? 'உறுதி செய்து வாட்ஸ்அப் திறக்க'
                      : 'Confirm & Open WhatsApp'
                    : isTamil
                    ? 'கோரிக்கையை Pending ஆக சேமிக்க'
                    : 'Save Pending Request'}
                </span>
              </button>
            </div>
          </div>
        )}

        {modalStep === 'submitted' && submittedRecord && (
          <div className="space-y-5">
            <div className="text-center space-y-2">
              <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center mx-auto">
                <Clock className="w-6 h-6" />
              </div>
              <h4 className="text-lg font-extrabold text-bark-900 font-serif-heading">
                {isTamil
                  ? 'உங்கள் கோரிக்கை நிலுவையில் (Pending) உள்ளது'
                  : 'Request Saved — Payment Pending'}
              </h4>
              <p className="text-xs text-bark-600 leading-relaxed max-w-md mx-auto">
                {isTamil
                  ? 'நன்றி! உங்கள் நன்கொடை இன்னும் முழுமையடையவில்லை. வாட்ஸ்அப்பில் பகிரப்படும் அதிகாரப்பூர்வ கட்டண விபரங்கள் மூலம் பணம் செலுத்தவும்.'
                  : 'Thank you for your intention to support RIDO. Your donation is NOT completed yet — please complete payment separately using the official UPI ID or payment link shared by the NGO owner.'}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-sandstone-50 border border-sandstone-200 text-xs space-y-2">
              <div className="flex justify-between gap-2 border-b border-sandstone-200 pb-2">
                <span className="text-bark-500 font-medium">{isTamil ? 'குறிப்பு எண்:' : 'Reference ID:'}</span>
                <span className="font-mono font-bold text-bark-900">
                  {submittedRecord.referenceId || submittedRecord.transactionId}
                </span>
              </div>
              <div className="flex justify-between gap-2 border-b border-sandstone-200 pb-2 items-center">
                <span className="text-bark-500 font-medium">{isTamil ? 'நிலை:' : 'Status:'}</span>
                <Badge variant="Pending" size="xs">Pending</Badge>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-bark-500 font-medium">{isTamil ? 'கோரிய தொகை:' : 'Requested Amount:'}</span>
                <span className="font-extrabold text-forest-900">
                  ₹{Number(submittedRecord.amount).toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            {submittedRecord.whatsappConfigured && submittedRecord.whatsappUrl ? (
              <div className="space-y-3">
                {popupBlocked && (
                  <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                    <span>
                      {isTamil
                        ? 'உங்கள் உலாவி புதிய தாவலைத் தடுத்துள்ளது. கீழே உள்ள “Open WhatsApp” பொத்தானை அழுத்தவும்.'
                        : 'Your browser blocked the automatic WhatsApp tab. Please click the button below to open WhatsApp.'}
                    </span>
                  </div>
                )}

                <a
                  href={submittedRecord.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-[#1F8A4C] hover:bg-[#17703C] text-white text-sm font-bold shadow-sm transition-colors"
                >
                  <WhatsAppIcon className="w-5 h-5" />
                  <span>{isTamil ? 'வாட்ஸ்அப்பில் திறக்க' : 'Open WhatsApp Chat'}</span>
                  <ExternalLink className="w-4 h-4" />
                </a>

                <p className="text-[11px] text-bark-500 text-center">
                  {isTamil
                    ? 'இந்தச் சாதனத்தில் வாட்ஸ்அப் இல்லையெனில் செய்தியை நகலெடுத்து அனுப்பலாம்.'
                    : 'WhatsApp unavailable on this device? Copy your pre-filled message below to send later.'}
                </p>
              </div>
            ) : (
              <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-950 space-y-1">
                <strong className="font-bold block">
                  {isTamil
                    ? 'வாட்ஸ்அப் எண் இன்னும் உள்ளமைக்கப்படவில்லை'
                    : 'Live WhatsApp Redirect Not Enabled Yet'}
                </strong>
                <p className="text-amber-900 leading-relaxed">
                  {isTamil
                    ? 'நிர்வாகி அதிகாரப்பூர்வ வாட்ஸ்அப் எண்ணை சேர்த்த பிறகு நேரடி இணைப்பு செயல்படும். உங்கள் கோரிக்கை எங்கள் அமைப்பில் “Pending” ஆக பாதுகாப்பாக சேமிக்கப்பட்டுள்ளது.'
                    : 'The NGO owner has not configured the official WhatsApp number yet. Your request is safely saved as Pending in our database, and you can copy the message below.'}
                </p>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-sandstone-200">
              <button
                type="button"
                onClick={() => handleCopyMessage(submittedRecord.whatsappMessage)}
                className="btn-secondary py-2 px-4 text-xs font-semibold"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-forest-700" />
                    <span>{isTamil ? 'நகலெடுக்கப்பட்டது!' : 'Copied!'}</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>{isTamil ? 'செய்தியை நகலெடுக்க' : 'Copy Message'}</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleResetAfterSubmit}
                className="btn-primary py-2 px-5 text-xs font-semibold"
              >
                {isTamil ? 'முடிந்தது' : 'Done'}
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default Donate;
