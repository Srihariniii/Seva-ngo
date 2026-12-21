import Cause from '../models/Cause.js';
import Event from '../models/Event.js';
import Volunteer from '../models/Volunteer.js';
import Donation from '../models/Donation.js';
import ContactMessage from '../models/ContactMessage.js';

// @desc    Get dashboard statistics for admin
// @route   GET /api/stats/dashboard
// @access  Private/Admin
export const getDashboardStats = async (req, res, next) => {
  try {
    const [
      totalCauses,
      activeCauses,
      totalEvents,
      upcomingEvents,
      totalVolunteers,
      pendingVolunteers,
      totalDonationsCount,
      pendingDonationsCount,
      confirmedDonations,
      unreadMessages,
      recentDonations,
      recentVolunteers,
      recentMessages
    ] = await Promise.all([
      Cause.countDocuments(),
      Cause.countDocuments({ status: 'active' }),
      Event.countDocuments(),
      Event.countDocuments({ status: 'upcoming' }),
      Volunteer.countDocuments(),
      Volunteer.countDocuments({ status: 'pending' }),
      Donation.countDocuments(),
      Donation.countDocuments({ paymentStatus: { $in: ['Pending', 'pending'] } }),
      Donation.find({ paymentStatus: { $in: ['Payment Confirmed', 'successful'] } }).select('amount'),
      ContactMessage.countDocuments({ isRead: false }),
      Donation.find().sort({ createdAt: -1 }).limit(5),
      Volunteer.find().sort({ createdAt: -1 }).limit(5),
      ContactMessage.find().sort({ createdAt: -1 }).limit(5)
    ]);

    const totalDonationAmount = confirmedDonations.reduce((acc, curr) => acc + (curr.amount || 0), 0);

    const normalizedRecentDonations = recentDonations.map((d) => {
      const obj = d.toObject();
      const lower = String(obj.paymentStatus || '').toLowerCase();
      if (lower === 'successful' || lower === 'payment confirmed') obj.paymentStatus = 'Payment Confirmed';
      else if (lower === 'failed' || lower === 'cancelled') obj.paymentStatus = 'Cancelled';
      else obj.paymentStatus = 'Pending';
      return obj;
    });

    res.json({
      success: true,
      data: {
        summary: {
          totalCauses,
          activeCauses,
          totalEvents,
          upcomingEvents,
          totalVolunteers,
          pendingVolunteers,
          totalDonationsCount,
          pendingDonationsCount,
          confirmedDonationsCount: confirmedDonations.length,
          totalDonationAmount,
          unreadMessages
        },
        recent: {
          donations: normalizedRecentDonations,
          volunteers: recentVolunteers,
          messages: recentMessages
        }
      }
    });
  } catch (error) {
    next(error);
  }
};
