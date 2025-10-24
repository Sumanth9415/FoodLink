import React, { useState } from 'react';
import api from '../services/api';
import LocationPicker from './LocationPicker';

const CreateDonationForm = ({ onClose, onSuccess }) => {
  const [itemName, setItemName] = useState('');
  const [quantity, setQuantity] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [pickupLocation, setPickupLocation] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    if (!pickupLocation) {
      setError('Please select a pickup location on the map.');
      setLoading(false);
      return;
    }

    const donationData = {
      itemName,
      quantity,
      expiryDate,
      pickupLocation: {
        address: pickupLocation.address,
        coordinates: pickupLocation.coordinates,
      },
    };

    try {
      const response = await api.post('/donations', donationData);
      setLoading(false);
      onSuccess(response.data); // Pass the new donation data back to the dashboard
      onClose(); // Close the modal
    } catch (err) {
      setError('Failed to create donation. Please check your inputs.');
      setLoading(false);
      console.error(err);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && <p className="text-red-500 text-sm p-3 bg-red-50 border border-red-200 rounded-lg">{error}</p>}
      
      {/* Form Fields in Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-gray-700 mb-2 font-medium" htmlFor="itemName">Item Name</label>
          <input
            type="text" id="itemName" value={itemName}
            onChange={(e) => setItemName(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent" 
            placeholder="e.g., Rice, Bread, Vegetables"
            required
          />
        </div>
        <div>
          <label className="block text-gray-700 mb-2 font-medium" htmlFor="quantity">Quantity</label>
          <input
            type="text" id="quantity" value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent" 
            placeholder="e.g., 10 kg, 5 boxes"
            required
          />
        </div>
      </div>
      
      <div>
        <label className="block text-gray-700 mb-2 font-medium" htmlFor="expiryDate">Expiry Date</label>
        <input
          type="date" id="expiryDate" value={expiryDate}
          onChange={(e) => setExpiryDate(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent" 
          required
        />
      </div>
      
      {/* Location Picker */}
      <div>
        <LocationPicker
          onLocationChange={setPickupLocation}
          label="Pickup Location"
          required={true}
        />
      </div>
      
      {/* Action Buttons */}
      <div className="flex justify-end space-x-3 pt-4 border-t">
        <button 
          type="button" 
          onClick={onClose} 
          className="px-6 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition-colors"
        >
          Cancel
        </button>
        <button 
          type="submit" 
          disabled={loading || !pickupLocation} 
          className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:bg-green-300 transition-colors"
        >
          {loading ? 'Submitting...' : 'Submit Donation'}
        </button>
      </div>
    </form>
  );
};

export default CreateDonationForm;