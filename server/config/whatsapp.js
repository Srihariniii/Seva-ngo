/**
 * WhatsApp Click-to-Chat configuration helper for Seva NGO.
 * Reads the official NGO owner's WhatsApp number exclusively from environment configuration.
 * Never invents or hardcodes a phone number.
 */

const PLACEHOLDER_PATTERNS = [
  /^0+$/,
  /^1+$/,
  /^9+$/,
  /1234567890/,
  /0123456789/,
  /9876543210/,
  /x/i,
  /your_/i
];

/**
 * Normalizes a WhatsApp number to international digits-only format (no + or spaces).
 * Example: "+91 98765 43210" -> "919876543210"
 * Returns null if missing, placeholder, or invalid.
 */
export const getSanitizedWhatsAppNumber = () => {
  const raw = (process.env.NGO_WHATSAPP_NUMBER || '').trim();
  if (!raw) return null;

  // Reject obvious placeholders
  if (PLACEHOLDER_PATTERNS.some((pattern) => pattern.test(raw))) {
    return null;
  }

  // Strip all non-digit characters (including +, spaces, dashes, brackets)
  let digits = raw.replace(/\D/g, '');

  // Strip leading international call prefix 00 if provided
  if (digits.startsWith('00')) {
    digits = digits.slice(2);
  }

  // Must be international format: country code + number (11 to 15 digits)
  if (digits.length < 11 || digits.length > 15) {
    return null;
  }

  // Guard against repeated dummy digits (entire number or local subscriber portion)
  if (/^(\d)\1+$/.test(digits) || /(\d)\1{7,}$/.test(digits)) {
    return null;
  }

  return digits;
};

export const isWhatsAppConfigured = () => Boolean(getSanitizedWhatsAppNumber());

/**
 * Returns a masked version of the configured number for authenticated admin display only.
 */
export const getMaskedWhatsAppNumber = () => {
  const num = getSanitizedWhatsAppNumber();
  if (!num) return null;
  if (num.length <= 4) return '••••';
  return `${'•'.repeat(num.length - 4)}${num.slice(-4)}`;
};

/**
 * Builds the personalised WhatsApp donation request message.
 */
export const buildDonationWhatsAppMessage = ({
  donorName,
  phone,
  amount,
  message = '',
  causeTitle = '',
  referenceId = ''
}) => {
  const formattedAmount = Number(amount).toLocaleString('en-IN');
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
 * Generates the official WhatsApp Click-to-Chat URL (https://wa.me/<number>?text=<encoded>)
 * Returns null if the NGO WhatsApp number is not configured.
 */
export const buildWhatsAppUrl = (messageText) => {
  const number = getSanitizedWhatsAppNumber();
  if (!number) return null;
  return `https://wa.me/${number}?text=${encodeURIComponent(messageText)}`;
};
