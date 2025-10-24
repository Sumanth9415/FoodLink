const mongoose = require('mongoose');

const donationSchema = new mongoose.Schema({
  donorId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: 'User', // Establishes a link to the User model
  },
  itemName: { type: String, required: true },
  quantity: { type: String, required: true }, // e.g., "10 kg", "5 boxes"
  expiryDate: { type: Date, required: true },
  pickupLocation: {
    address: { type: String, required: true },
    // We will add lat/lng later with Google Maps integration
  },
  image: { type: String }, // URL to the uploaded image
  foodType: {
    type: String,
    enum: ['Perishable', 'Non-Perishable'],
    required: true,
  },
  status: {
    type: String,
    enum: ['Uploaded', 'Claimed', 'Accepted', 'On The Way', 'Delivered'],
    default: 'Uploaded',
  },
  claimedByNGO: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  deliveryBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
}, {
  timestamps: true,
});

const Donation = mongoose.model('Donation', donationSchema);
module.exports = Donation;