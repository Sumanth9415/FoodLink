const express = require('express');
const router = express.Router();
const { 
  createDonation, 
  getAvailableDonations, 
  getMyDonations, 
  claimDonation,
  acceptDelivery,
  updateDeliveryStatus,
  getOpenDeliveries,
  getMyDeliveries
} = require('../controllers/donation.controller');
const { protect, authorize } = require('../middleware/auth.middleware');

// Route for a Donor to create a new donation
router.post(
  '/',
  protect, // First, ensure user is logged in
  authorize('Donor'), // Then, ensure user has the 'Donor' role
  createDonation
);

// Route for NGOs and Admins to see available donations
router.get(
  '/available',
  protect,
  authorize('NGO', 'Admin'),
  getAvailableDonations
);

// Route for Donors to see their own donations
router.get(
  '/mydonations',
  protect,
  authorize('Donor'),
  getMyDonations
);

// Route for NGOs to claim a donation
router.put(
  '/:id/claim',
  protect,
  authorize('NGO'),
  claimDonation
);

// Route for Volunteers to accept a delivery
router.put(
  '/:id/accept',
  protect,
  authorize('Volunteer'),
  acceptDelivery
);

// Route for Volunteers to update delivery status
router.patch(
  '/:id/status',
  protect,
  authorize('Volunteer'),
  updateDeliveryStatus
);

// Route for Volunteers to see open deliveries
router.get(
  '/deliveries/open',
  protect,
  authorize('Volunteer'),
  getOpenDeliveries
);

// Route for Volunteers to see their accepted deliveries
router.get(
  '/deliveries/my',
  protect,
  authorize('Volunteer'),
  getMyDeliveries
);

module.exports = router;