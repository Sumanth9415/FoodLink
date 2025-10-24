const Donation = require('../models/donation.model');
const { categorizeFood } = require('../services/ai.service');

// @desc    Create a new donation
// @route   POST /api/donations
// @access  Private (Donors only)
const createDonation = async (req, res) => {
  const { itemName, quantity, expiryDate, pickupLocation, image } = req.body;

  if (!itemName || !quantity || !expiryDate || !pickupLocation) {
    return res.status(400).json({ message: 'Please provide all required fields' });
  }

  try {
    // 1. Get food category from AI service
    const foodType = await categorizeFood(itemName);

    // 2. Create the new donation
    const donation = new Donation({
      donorId: req.user._id, // From the 'protect' middleware
      itemName,
      quantity,
      expiryDate,
      pickupLocation,
      image,
      foodType, // AI-generated category
    });

    const createdDonation = await donation.save();
    res.status(201).json(createdDonation);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error while creating donation' });
  }
};

// @desc    Get all available donations
// @route   GET /api/donations/available
// @access  Private (NGOs and Admins)
const getAvailableDonations = async (req, res) => {
  try {
    // Find donations that have been uploaded but not yet claimed
    const donations = await Donation.find({ status: 'Uploaded' })
      .populate('donorId', 'name email') // Populate with donor's name and email
      .sort({ createdAt: -1 }); // Show newest first

    res.json(donations);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error' });
  }
};
// ... existing functions (createDonation, getAvailableDonations)

// @desc    Get donations created by the logged-in donor
// @route   GET /api/donations/mydonations
// @access  Private (Donor)
const getMyDonations = async (req, res) => {
  try {
    const donations = await Donation.find({ donorId: req.user._id })
      .populate('claimedByNGO', 'name')
      .populate('deliveryBy', 'name')
      .sort({ createdAt: -1 });
    res.json(donations);
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    NGO claims a donation
// @route   PUT /api/donations/:id/claim
// @access  Private (NGO)
const claimDonation = async (req, res) => {
  try {
    const donation = await Donation.findById(req.params.id);

    if (!donation) {
      return res.status(404).json({ message: 'Donation not found' });
    }

    if (donation.status !== 'Uploaded') {
      return res.status(400).json({ message: 'Donation has already been claimed' });
    }

    donation.status = 'Claimed';
    donation.claimedByNGO = req.user._id; // Assign the NGO's ID

    const updatedDonation = await donation.save();
    res.json(updatedDonation);
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Volunteer accepts a delivery
// @route   PUT /api/donations/:id/accept
// @access  Private (Volunteer)
const acceptDelivery = async (req, res) => {
  try {
    const donation = await Donation.findById(req.params.id);

    if (!donation) {
      return res.status(404).json({ message: 'Donation not found' });
    }

    if (donation.status !== 'Claimed') {
      return res.status(400).json({ message: 'Delivery is not available for acceptance' });
    }

    donation.status = 'Accepted';
    donation.deliveryBy = req.user._id; // Assign the Volunteer's ID

    const updatedDonation = await donation.save();
    res.json(updatedDonation);
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Volunteer updates delivery status
// @route   PATCH /api/donations/:id/status
// @access  Private (Volunteer)
const updateDeliveryStatus = async (req, res) => {
  const { status } = req.body;
  const allowedStatuses = ['On The Way', 'Delivered'];

  if (!status || !allowedStatuses.includes(status)) {
    return res.status(400).json({ message: 'Invalid status update' });
  }

  try {
    const donation = await Donation.findById(req.params.id);

    if (!donation) {
      return res.status(404).json({ message: 'Donation not found' });
    }

    // Ensure the request is made by the assigned volunteer
    if (donation.deliveryBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'User not authorized to update this delivery' });
    }

    donation.status = status;
    const updatedDonation = await donation.save();
    res.json(updatedDonation);
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Get a list of claimed donations for volunteers to accept
// @route   GET /api/donations/deliveries/open
// @access  Private (Volunteer)
const getOpenDeliveries = async (req, res) => {
    try {
        const openDeliveries = await Donation.find({ status: 'Claimed' })
            .populate('donorId', 'name')
            .populate('claimedByNGO', 'name')
            .sort({ createdAt: 'desc' });
        res.json(openDeliveries);
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Get deliveries accepted by the logged-in volunteer
// @route   GET /api/donations/deliveries/my
// @access  Private (Volunteer)
const getMyDeliveries = async (req, res) => {
    try {
        const myDeliveries = await Donation.find({ 
            deliveryBy: req.user._id,
            status: { $in: ['Accepted', 'On The Way', 'Delivered'] }
        })
            .populate('donorId', 'name')
            .populate('claimedByNGO', 'name')
            .sort({ createdAt: 'desc' });
        res.json(myDeliveries);
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};


// Make sure to export all the new functions
module.exports = {
  createDonation,
  getAvailableDonations,
  getMyDonations,
  claimDonation,
  acceptDelivery,
  updateDeliveryStatus,
  getOpenDeliveries,
  getMyDeliveries,
};

