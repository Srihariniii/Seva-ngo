/**
 * Client-side validation and message formatting helpers for WhatsApp donation requests.
 * Note: The official NGO WhatsApp number is NEVER hardcoded on the frontend.
 * Redirect URLs are generated exclusively by the backend from NGO_WHATSAPP_NUMBER.
 */

export const PRESET_DONATION_AMOUNTS = [100, 250, 500, 1000];

export const validateDonationForm = ({ donorName, phone, amount, message }, isTamil = false) => {
  const errors = {};

  const trimmedName = typeof donorName === 'string' ? donorName.trim() : '';
  if (!trimmedName) {
    errors.donorName = isTamil
      ? 'தயவுசெய்து உங்கள் முழுப் பெயரை உள்ளிடவும்.'
      : 'Please enter your full name.';
  } else if (trimmedName.length < 2) {
    errors.donorName = isTamil
      ? 'பெயர் குறைந்தது 2 எழுத்துகள் இருக்க வேண்டும்.'
      : 'Full name must be at least 2 characters.';
  } else if (trimmedName.length > 100) {
    errors.donorName = isTamil
      ? 'பெயர் 100 எழுத்துகளுக்குள் இருக்க வேண்டும்.'
      : 'Full name cannot exceed 100 characters.';
  }

  const trimmedPhone = typeof phone === 'string' ? phone.trim() : '';
  const cleanedPhone = trimmedPhone.replace(/[\s\-().]/g, '');
  if (!trimmedPhone) {
    errors.phone = isTamil
      ? 'தயவுசெய்து உங்கள் தொலைபேசி எண்ணை உள்ளிடவும்.'
      : 'Please enter your phone number.';
  } else if (!/^\+?\d{10,15}$/.test(cleanedPhone)) {
    errors.phone = isTamil
      ? 'சரியான தொலைபேசி எண்ணை உள்ளிடவும் (10 முதல் 15 இலக்கங்கள்).'
      : 'Please enter a valid phone number (10 to 15 digits).';
  }

  const parsedAmount = Number(amount);
  if (amount === '' || amount === null || amount === undefined || !Number.isFinite(parsedAmount)) {
    errors.amount = isTamil
      ? 'தயவுசெய்து நன்கொடை தொகையை தேர்வு செய்யவும் அல்லது உள்ளிடவும்.'
      : 'Please select or enter a valid donation amount.';
  } else if (parsedAmount <= 0) {
    errors.amount = isTamil
      ? 'நன்கொடை தொகை ₹0-ஐ விட அதிகமாக இருக்க வேண்டும்.'
      : 'Donation amount must be greater than ₹0.';
  } else if (parsedAmount > 10000000) {
    errors.amount = isTamil
      ? 'பெரிய தொகைகளுக்கு சேவா தொண்டு நிறுவனத்தை நேரடியாக தொடர்பு கொள்ளவும்.'
      : 'Amount exceeds the single-request limit. Please contact Seva NGO directly.';
  }

  const trimmedMessage = typeof message === 'string' ? message.trim() : '';
  if (trimmedMessage.length > 500) {
    errors.message = isTamil
      ? 'செய்தி 500 எழுத்துகளுக்குள் இருக்க வேண்டும்.'
      : 'Message cannot exceed 500 characters.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    sanitized: {
      donorName: trimmedName,
      phone: trimmedPhone,
      amount: Math.round(parsedAmount * 100) / 100,
      message: trimmedMessage
    }
  };
};

export const buildWhatsAppMessagePreview = ({
  donorName,
  phone,
  amount,
  message = '',
  causeTitle = '',
  referenceId = ''
}) => {
  const formattedAmount = Number(amount || 0).toLocaleString('en-IN');
  const lines = [
    'Hello Seva NGO!',
    '',
    'I would like to make a donation to support your NGO.',
    '',
    `Donor Name: ${donorName}`,
    `Phone Number: ${phone}`,
    `Donation Amount: ₹${formattedAmount}`
  ];

  if (causeTitle && causeTitle !== 'General NGO Fund') {
    lines.push(`Cause: ${causeTitle}`);
  }

  if (message && message.trim()) {
    lines.push(`Message: ${message.trim()}`);
  }

  if (referenceId) {
    lines.push(`Reference ID: ${referenceId}`);
  }

  lines.push(
    '',
    'Please share the official UPI ID or payment link so I can complete my donation.',
    '',
    'Thank you!'
  );

  return lines.join('\n');
};

/**
 * Formats a donor phone number for admin reply on WhatsApp (adds 91 prefix for 10-digit numbers).
 * Used strictly in the authenticated admin dashboard to reply to a donor who submitted a request.
 */
export const buildAdminDonorWhatsAppUrl = (phone, messageText) => {
  if (!phone || typeof phone !== 'string') return null;
  let digits = phone.replace(/\D/g, '');
  if (digits.startsWith('00')) digits = digits.slice(2);
  if (digits.length === 10) digits = `91${digits}`;
  if (digits.length < 11 || digits.length > 15) return null;
  return `https://wa.me/${digits}?text=${encodeURIComponent(messageText)}`;
};
