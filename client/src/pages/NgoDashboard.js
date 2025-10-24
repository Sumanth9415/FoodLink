import React, { useState, useEffect } from 'react';
import api from '../services/api';
import LocationDisplay from '../components/LocationDisplay';

const NgoDashboard = () => {
  const [availableDonations, setAvailableDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchAvailableDonations = async () => {
      try {
        setLoading(true);
        const response = await api.get('/donations/available');
        setAvailableDonations(response.data);
        setError('');
      } catch (err) {
        setError('Failed to fetch available donations.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchAvailableDonations();
  }, []);

  const handleClaimDonation = async (donationId) => {
    try {
      console.log('Claiming donation:', donationId);
      
      // Make the API call to claim the donation
      const response = await api.put(`/donations/${donationId}/claim`);
      console.log('Claim response:', response.data);
      
      // Remove the donation from the list after successful claim
      setAvailableDonations(prevDonations => 
        prevDonations.filter(donation => donation._id !== donationId)
      );
      
      setError(''); // Clear any previous errors

    } catch (err) {
      console.error('Error claiming donation:', err);
      setError(`Failed to claim donation: ${err.response?.data?.message || err.message || 'It may have already been taken.'}`);
      
      // Refetch donations to get the latest list
      const fetchAvailableDonations = async () => {
        try {
          const response = await api.get('/donations/available');
          setAvailableDonations(response.data);
        } catch (fetchErr) {
          console.error('Error refetching donations:', fetchErr);
        }
      };
      fetchAvailableDonations();
    }
  };

  if (loading) {
    return <div className="text-center mt-8">Loading available donations...</div>;
  }

  if (error) {
    return <div className="text-center mt-8 text-red-500">{error}</div>;
  }

  return (
    <div className="p-6">
      {/* Debug info */}
      <div className="mb-4 p-4 bg-blue-100 border border-blue-300 rounded">
        <h3 className="font-bold text-blue-800">Debug Info:</h3>
        <p>Loading: {loading ? 'Yes' : 'No'}</p>
        <p>Error: {error || 'None'}</p>
        <p>Available donations count: {availableDonations.length}</p>
      </div>

      <h1 className="text-3xl font-bold text-gray-800 mb-6">Available Donations</h1>

      {availableDonations.length === 0 ? (
        <p className="text-center text-gray-500 mt-10">No donations are currently available. Please check back later.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {availableDonations.map((donation) => (
            <div key={donation._id} className="bg-white shadow-lg rounded-lg p-5 flex flex-col justify-between">
              <div>
                <h2 className="text-xl font-bold text-gray-900">{donation.itemName}</h2>
                <p className="text-gray-600">Quantity: {donation.quantity}</p>
                <p className="text-sm text-gray-500">
                  Expires on: {new Date(donation.expiryDate).toLocaleDateString()}
                </p>
                <p className="text-sm text-gray-500 mt-2">
                  From: <span className="font-semibold">{donation.donorId.name}</span>
                </p>
                <div className="text-sm text-gray-500 mb-3">
                  <p>Location: {donation.pickupLocation.address}</p>
                </div>
                
                {/* Map Display */}
                {donation.pickupLocation.coordinates && (
                  <div className="mb-3">
                    <LocationDisplay
                      location={donation.pickupLocation.coordinates}
                      address={donation.pickupLocation.address}
                      title="Pickup Location"
                    />
                  </div>
                )}
                <div className="mt-2">
                  <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                    donation.foodType === 'Perishable' ? 'bg-red-200 text-red-800' : 'bg-green-200 text-green-800'
                  }`}>
                    {donation.foodType}
                  </span>
                </div>
              </div>
              <button
                onClick={() => handleClaimDonation(donation._id)}
                className="mt-4 w-full bg-orange-500 text-white py-2 rounded-lg hover:bg-orange-600 transition duration-300"
              >
                Claim Donation
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default NgoDashboard;