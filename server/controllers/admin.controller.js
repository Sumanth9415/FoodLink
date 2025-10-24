const User = require('../models/user.model');
const Donation = require('../models/donation.model');

// @desc    Get all users
// @route   GET /api/admin/users
// @access  Private (Admin)
const getAllUsers = async (req, res) => {
  try {
    // Find all users and exclude their passwords from the result
    const users = await User.find({}).select('-password');
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Delete a user
// @route   DELETE /api/admin/users/:id
// @access  Private (Admin)
const deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (user) {
      // Optional: You might want to prevent an admin from deleting themselves
      if (user.role === 'Admin') {
          return res.status(400).json({ message: 'Cannot delete an Admin account.' });
      }
      await user.remove();
      res.json({ message: 'User removed successfully' });
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Get platform analytics/stats
// @route   GET /api/admin/stats
// @access  Private (Admin)
const getPlatformStats = async (req, res) => {
  try {
    // Perform all aggregations in parallel for efficiency
    const [
      userStats,
      donationStats,
      deliveredCount,
      totalDonations,
      supportedNgos,
    ] = await Promise.all([
      // 1. Aggregate users by role
      User.aggregate([
        { $group: { _id: '$role', count: { $sum: 1 } } }
      ]),
      // 2. Aggregate donations by status
      Donation.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 } } }
      ]),
      Donation.countDocuments({ status: 'Delivered' }),
      Donation.countDocuments(),
      Donation.distinct('claimedByNGO', { claimedByNGO: { $ne: null } })
    ]);

    // Format the aggregated data for easy use on the frontend
    const usersByRole = userStats.reduce((acc, role) => {
      acc[role._id] = role.count;
      return acc;
    }, {});

    const donationsByStatus = donationStats.reduce((acc, status) => {
      acc[status._id] = status.count;
      return acc;
    }, {});
    
    res.json({
      // Basic counts for the summary cards
      users: {
        total: await User.countDocuments(),
      },
      donations: {
        total: totalDonations,
        delivered: deliveredCount,
      },
      ngosSupported: supportedNgos.length,
      
      // Chart data
      charts: {
        usersByRole,
        donationsByStatus,
      }
    });

  } catch (error) {
    console.error("Error fetching platform stats:", error);
    res.status(500).json({ message: 'Server Error' });
  }
};


module.exports = {
  getAllUsers,
  deleteUser,
  getPlatformStats,
};