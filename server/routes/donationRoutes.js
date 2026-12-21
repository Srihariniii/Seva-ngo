import express from 'express';
import {
  getDonationConfig,
  getAdminDonationConfig,
  createDonation,
  getDonations,
  getDonationById,
  updateDonationStatus
} from '../controllers/donationController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// Configuration endpoints (must be registered BEFORE '/:id')
router.get('/config', getDonationConfig);
router.get('/admin-config', protect, getAdminDonationConfig);

router.route('/')
  .post(createDonation)
  .get(protect, getDonations);

// Protected so donor contact information is only accessible to authorized NGO admins
router.route('/:id')
  .get(protect, getDonationById)
  .put(protect, updateDonationStatus);

export default router;
