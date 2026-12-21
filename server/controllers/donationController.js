import mongoose from 'mongoose';
import Donation, { DONATION_STATUSES } from '../models/Donation.js';
import Cause from '../models/Cause.js';
import {
  isWhatsAppConfigured,
  getMaskedWhatsAppNumber,
  buildDonationWhatsAppMessage,
  buildWhatsAppUrl
} from '../config/whatsapp.js';

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const normalizeStatus = (status) => {
  if (!status) return 'Pending';
  const lower = String(status).toLowerCase();
  if (lower === 'successful' || lower === 'payment confirmed') return 'Payment Confirmed';
  if (lower === 'failed' || lower === 'cancelled') return 'Cancelled';
  return 'Pending';
};

const getStatusFilterValues = (status) => {
  const normalized = normalizeStatus(status);
  if (normalized === 'Payment Confirmed') return ['Payment Confirmed', 'successful'];
  if (normalized === 'Cancelled') return ['Cancelled', 'failed'];
  return ['Pending', 'pending'];
};

const serializeDonationForAdmin = (doc) => {
  const obj = doc.toObject ? doc.toObject() : { ...doc };
  obj.paymentStatus = normalizeStatus(obj.paymentStatus);
  obj.referenceId = obj.transactionId;
  return obj;
};

const isValidPhoneNumber = (rawPhone) => {
  if (!rawPhone || typeof rawPhone !== 'string') return false;
  const cleaned = rawPhone.replace(/[\s\-().]/g, '');
  return /^\+?\d{10,15}$/.test(cleaned);
};

// @desc    Get public donation configuration (no secrets or raw owner phone exposed)
// @route   GET /api/donations/config
// @access  Public
export const getDonationConfig = async (req, res) => {
  res.json({
    success: true,
    data: {
      whatsappConfigured: isWhatsAppConfigured(),
      paymentMode: 'whatsapp_request',
      organizationName: 'Seva NGO',
      currency: 'INR',
      minAmount: 1,
      presetAmounts: [100, 250, 500, 1000]
    }
  });
};

// @desc    Get WhatsApp configuration status for authenticated admin dashboard
// @route   GET /api/donations/admin-config
// @access  Private/Admin
export const getAdminDonationConfig = async (req, res) => {
  res.json({
    success: true,
    data: {
      whatsappConfigured: isWhatsAppConfigured(),
      maskedNumber: getMaskedWhatsAppNumber(),
      envVarName: 'NGO_WHATSAPP_NUMBER'
    }
  });
};

// @desc    Create a pending WhatsApp donation request (NO payment processing or auto-confirmation)
// @route   POST /api/donations
// @access  Public
export const createDonation = async (req, res, next) => {
  try {
    const { donorName, phone, email, amount, causeId, message, isAnonymous } = req.body || {};

    // 1. Strict server-side validation
    const trimmedName = typeof donorName === 'string' ? donorName.trim() : '';
    if (!trimmedName || trimmedName.length < 2) {
      return res.status(400).json({
        success: false,
        message: 'Please enter your full name (at least 2 characters).'
      });
    }
    if (trimmedName.length > 100) {
      return res.status(400).json({
        success: false,
        message: 'Donor name cannot exceed 100 characters.'
      });
    }

    const trimmedPhone = typeof phone === 'string' ? phone.trim() : '';
    if (!trimmedPhone || !isValidPhoneNumber(trimmedPhone)) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a valid phone number (10 to 15 digits).'
      });
    }

    const parsedAmount = Number(amount);
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a valid donation amount greater than ₹0.'
      });
    }
    if (parsedAmount > 10000000) {
      return res.status(400).json({
        success: false,
        message: 'Amount exceeds the online request limit. Please contact Seva NGO directly.'
      });
    }

    const trimmedMessage = typeof message === 'string' ? message.trim() : '';
    if (trimmedMessage.length > 500) {
      return res.status(400).json({
        success: false,
        message: 'Donation message cannot exceed 500 characters.'
      });
    }

    const trimmedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
    if (trimmedEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid email address or leave it blank.'
      });
    }

    // 2. Optional valid Cause lookup (avoid CastError on non-ObjectId placeholders)
    let causeTitle = 'General NGO Fund';
    let cause = null;
    if (causeId && typeof causeId === 'string' && mongoose.Types.ObjectId.isValid(causeId)) {
      cause = await Cause.findById(causeId);
      if (cause) {
        causeTitle = cause.title;
      }
    }

    // 3. ALWAYS store as 'Pending'. Never mark confirmed just because WhatsApp was requested.
    const donation = await Donation.create({
      donorName: trimmedName,
      phone: trimmedPhone,
      email: trimmedEmail,
      amount: Math.round(parsedAmount * 100) / 100,
      cause: cause ? cause._id : null,
      causeTitle,
      paymentMethod: 'WhatsApp Donation Request',
      paymentStatus: 'Pending',
      isAnonymous: Boolean(isAnonymous),
      message: trimmedMessage,
      confirmedAt: null,
      confirmedBy: null
    });

    // 4. Generate personalised WhatsApp message & Click-to-Chat URL (only if owner number is configured)
    const whatsappMessage = buildDonationWhatsAppMessage({
      donorName: donation.donorName,
      phone: donation.phone,
      amount: donation.amount,
      message: donation.message,
      causeTitle: donation.causeTitle,
      referenceId: donation.transactionId
    });

    const whatsappConfigured = isWhatsAppConfigured();
    const whatsappUrl = whatsappConfigured ? buildWhatsAppUrl(whatsappMessage) : null;

    return res.status(201).json({
      success: true,
      message: whatsappConfigured
        ? 'Your donation request has been saved as Pending. Complete your payment separately using the official details shared by Seva NGO on WhatsApp.'
        : 'Your donation request has been saved as Pending. The official NGO WhatsApp number is not yet configured for live redirect.',
      data: {
        _id: donation._id,
        referenceId: donation.transactionId,
        transactionId: donation.transactionId,
        donorName: donation.donorName,
        phone: donation.phone,
        amount: donation.amount,
        causeTitle: donation.causeTitle,
        message: donation.message,
        paymentStatus: 'Pending',
        createdAt: donation.createdAt,
        whatsappConfigured,
        whatsappMessage,
        whatsappUrl
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all donation requests with status/date/search filters & real DB summary stats
// @route   GET /api/donations
// @access  Private/Admin
export const getDonations = async (req, res, next) => {
  try {
    const { status, causeId, search, dateFrom, dateTo } = req.query;
    const query = {};

    if (status && status !== 'All') {
      query.paymentStatus = { $in: getStatusFilterValues(status) };
    }

    if (causeId && mongoose.Types.ObjectId.isValid(causeId)) {
      query.cause = causeId;
    }

    if (dateFrom || dateTo) {
      query.createdAt = {};
      if (dateFrom) {
        const from = new Date(dateFrom);
        if (Number.isNaN(from.getTime())) {
          return res.status(400).json({ success: false, message: 'Invalid start date filter.' });
        }
        from.setHours(0, 0, 0, 0);
        query.createdAt.$gte = from;
      }
      if (dateTo) {
        const to = new Date(dateTo);
        if (Number.isNaN(to.getTime())) {
          return res.status(400).json({ success: false, message: 'Invalid end date filter.' });
        }
        to.setHours(23, 59, 59, 999);
        query.createdAt.$lte = to;
      }
    }

    if (search && typeof search === 'string' && search.trim()) {
      const safeRegex = escapeRegex(search.trim());
      query.$or = [
        { donorName: { $regex: safeRegex, $options: 'i' } },
        { phone: { $regex: safeRegex, $options: 'i' } },
        { email: { $regex: safeRegex, $options: 'i' } },
        { transactionId: { $regex: safeRegex, $options: 'i' } },
        { message: { $regex: safeRegex, $options: 'i' } },
        { causeTitle: { $regex: safeRegex, $options: 'i' } }
      ];
    }

    const [donations, allRecords] = await Promise.all([
      Donation.find(query)
        .populate('confirmedBy', 'name email')
        .sort({ createdAt: -1 }),
      Donation.find({}).select('amount paymentStatus')
    ]);

    // Real aggregate totals across the entire DB (for top KPI summary)
    const summary = allRecords.reduce(
      (acc, doc) => {
        const st = normalizeStatus(doc.paymentStatus);
        acc.totalCount += 1;
        if (st === 'Pending') {
          acc.pendingCount += 1;
          acc.pendingAmount += Number(doc.amount) || 0;
        } else if (st === 'Payment Confirmed') {
          acc.confirmedCount += 1;
          acc.confirmedAmount += Number(doc.amount) || 0;
        } else if (st === 'Cancelled') {
          acc.cancelledCount += 1;
        }
        return acc;
      },
      {
        totalCount: 0,
        pendingCount: 0,
        pendingAmount: 0,
        confirmedCount: 0,
        confirmedAmount: 0,
        cancelledCount: 0
      }
    );

    res.json({
      success: true,
      count: donations.length,
      totalAmount: summary.confirmedAmount,
      summary,
      data: donations.map(serializeDonationForAdmin)
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single donation record (protected to safeguard donor PII)
// @route   GET /api/donations/:id
// @access  Private/Admin
export const getDonationById = async (req, res, next) => {
  try {
    let donation;
    const id = req.params.id;
    if (id.startsWith('SEVA-')) {
      donation = await Donation.findOne({ transactionId: id }).populate('confirmedBy', 'name email');
    } else if (mongoose.Types.ObjectId.isValid(id)) {
      donation = await Donation.findById(id).populate('confirmedBy', 'name email');
    } else {
      return res.status(400).json({ success: false, message: 'Invalid donation record ID' });
    }

    if (!donation) {
      return res.status(404).json({ success: false, message: 'Donation record not found' });
    }

    res.json({
      success: true,
      data: serializeDonationForAdmin(donation)
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update donation status / admin verification notes (only authorized admin)
// @route   PUT /api/donations/:id
// @access  Private/Admin
export const updateDonationStatus = async (req, res, next) => {
  try {
    const { paymentStatus, adminNotes } = req.body || {};

    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid donation record ID' });
    }

    const donation = await Donation.findById(req.params.id);
    if (!donation) {
      return res.status(404).json({ success: false, message: 'Donation record not found' });
    }

    const previousStatus = normalizeStatus(donation.paymentStatus);
    let nextStatus = previousStatus;

    if (paymentStatus !== undefined) {
      if (!DONATION_STATUSES.includes(paymentStatus)) {
        return res.status(400).json({
          success: false,
          message: `Invalid status. Allowed values: ${DONATION_STATUSES.join(', ')}`
        });
      }
      nextStatus = paymentStatus;
      donation.paymentStatus = nextStatus;
    }

    if (typeof adminNotes === 'string') {
      if (adminNotes.trim().length > 500) {
        return res.status(400).json({
          success: false,
          message: 'Admin notes cannot exceed 500 characters.'
        });
      }
      donation.adminNotes = adminNotes.trim();
    }

    // Track verification metadata accurately
    if (previousStatus !== 'Payment Confirmed' && nextStatus === 'Payment Confirmed') {
      donation.confirmedAt = new Date();
      donation.confirmedBy = req.admin._id;
      donation.cancelledAt = null;
    } else if (previousStatus === 'Payment Confirmed' && nextStatus !== 'Payment Confirmed') {
      donation.confirmedAt = null;
      donation.confirmedBy = null;
      donation.cancelledAt = nextStatus === 'Cancelled' ? new Date() : null;
    } else if (nextStatus === 'Cancelled' && previousStatus !== 'Cancelled') {
      donation.cancelledAt = new Date();
    } else if (nextStatus === 'Pending') {
      donation.cancelledAt = null;
    }

    await donation.save();

    // Sync linked Cause statistics accurately when confirming or reverting confirmation
    if (donation.cause && previousStatus !== nextStatus) {
      const cause = await Cause.findById(donation.cause);
      if (cause) {
        if (previousStatus !== 'Payment Confirmed' && nextStatus === 'Payment Confirmed') {
          cause.amountRaised = (cause.amountRaised || 0) + Number(donation.amount);
          cause.donorCount = (cause.donorCount || 0) + 1;
          await cause.save();
        } else if (previousStatus === 'Payment Confirmed' && nextStatus !== 'Payment Confirmed') {
          cause.amountRaised = Math.max(0, (cause.amountRaised || 0) - Number(donation.amount));
          cause.donorCount = Math.max(0, (cause.donorCount || 0) - 1);
          await cause.save();
        }
      }
    }

    const updated = await Donation.findById(donation._id).populate('confirmedBy', 'name email');

    res.json({
      success: true,
      message: `Donation status updated to ${nextStatus}.`,
      data: serializeDonationForAdmin(updated)
    });
  } catch (error) {
    next(error);
  }
};
