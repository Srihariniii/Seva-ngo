import mongoose from 'mongoose';

export const DONATION_STATUSES = ['Pending', 'Payment Confirmed', 'Cancelled'];

const donationSchema = new mongoose.Schema(
  {
    donorName: {
      type: String,
      required: [true, 'Donor name is required'],
      trim: true,
      minlength: [2, 'Donor name must be at least 2 characters'],
      maxlength: [100, 'Name cannot exceed 100 characters']
    },
    email: {
      type: String,
      lowercase: true,
      trim: true,
      default: ''
    },
    phone: {
      type: String,
      trim: true,
      default: '',
      maxlength: [20, 'Phone number cannot exceed 20 characters']
    },
    amount: {
      type: Number,
      required: [true, 'Donation amount is required'],
      min: [1, 'Donation amount must be at least ₹1'],
      max: [10000000, 'Donation amount exceeds allowed single-request limit']
    },
    currency: {
      type: String,
      default: 'INR'
    },
    cause: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Cause',
      default: null
    },
    causeTitle: {
      type: String,
      default: 'General NGO Fund',
      trim: true,
      maxlength: [200, 'Cause title cannot exceed 200 characters']
    },
    paymentMethod: {
      type: String,
      default: 'WhatsApp Donation Request'
    },
    paymentStatus: {
      type: String,
      enum: ['Pending', 'Payment Confirmed', 'Cancelled', 'pending', 'successful', 'failed'],
      default: 'Pending'
    },
    transactionId: {
      type: String,
      default: () => `SEVA-WA-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`,
      index: true
    },
    isAnonymous: {
      type: Boolean,
      default: false
    },
    message: {
      type: String,
      trim: true,
      maxlength: [500, 'Message cannot exceed 500 characters'],
      default: ''
    },
    adminNotes: {
      type: String,
      trim: true,
      maxlength: [500, 'Admin notes cannot exceed 500 characters'],
      default: ''
    },
    confirmedAt: {
      type: Date,
      default: null
    },
    confirmedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Admin',
      default: null
    },
    cancelledAt: {
      type: Date,
      default: null
    }
  },
  {
    timestamps: true
  }
);

donationSchema.index({ createdAt: -1 });
donationSchema.index({ paymentStatus: 1 });

const Donation = mongoose.models.Donation || mongoose.model('Donation', donationSchema);

export default Donation;
