import React, { useState, useEffect } from 'react';
import api from '../services/api';
import Modal from '../components/Modal';
import CreateDonationForm from '../components/CreateDonationForm';

const DonorDashboard = () => {
  const [myDonations, setMyDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  // State to control the modal's visibility
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Debug: Log when component mounts
  console.log('DonorDashboard component mounted');

  // This function adds the new donation to our state for an instant UI update
  const handleDonationCreated = (newDonation) => {
    setMyDonations([newDonation, ...myDonations]);
  };

  useEffect(() => {
    const fetchDonations = async () => {
      try {
        setLoading(true);
        console.log('Fetching donations...');
        const response = await api.get('/donations/mydonations');
        console.log('Donations response:', response.data);
        setMyDonations(response.data);
        setError('');
      } catch (err) {
        console.error('Error fetching donations:', err);
        setError(`Failed to fetch donations: ${err.message || 'Please try again later.'}`);
      } finally {
        setLoading(false);
      }
    };
    fetchDonations();
  }, []);

  const getStatusColor = (status) => {
    switch (status) {
      case 'Uploaded': return 'bg-blue-200 text-blue-800';
      case 'Claimed': return 'bg-yellow-200 text-yellow-800';
      case 'Accepted': return 'bg-indigo-200 text-indigo-800';
      case 'On The Way': return 'bg-purple-200 text-purple-800';
      case 'Delivered': return 'bg-green-200 text-green-800';
      default: return 'bg-gray-200 text-gray-800';
    }
  };

  if (loading) {
    return (
      <div className="p-6">
        <div className="text-center mt-8 text-lg">Loading your donations...</div>
        <div className="text-center mt-4 text-gray-500">Please wait while we fetch your data...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6">
        <div className="text-center mt-8 text-red-500 text-lg">{error}</div>
        <div className="text-center mt-4 text-gray-500">Make sure the server is running and you're logged in.</div>
      </div>
    );
  }

  return (
    // 1. Use a React Fragment to allow multiple top-level elements
    <>
      {/* 2. Render the Modal and the Form */}
      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        title="Create a New Donation"
      >
        <CreateDonationForm 
          onClose={() => setIsModalOpen(false)}
          onSuccess={handleDonationCreated}
        />
      </Modal>

      <div className="p-6 bg-white min-h-screen">
        {/* Debug info */}
        <div className="mb-4 p-4 bg-blue-100 border border-blue-300 rounded">
          <h3 className="font-bold text-blue-800">Debug Info:</h3>
          <p>Loading: {loading ? 'Yes' : 'No'}</p>
          <p>Error: {error || 'None'}</p>
          <p>Donations count: {myDonations.length}</p>
        </div>

        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-gray-800">My Donations</h1>
          {/* 3. Add the onClick handler to the button */}
          <button 
            onClick={() => setIsModalOpen(true)}
            className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 transition"
          >
            + Create New Donation
          </button>
        </div>

        {myDonations.length === 0 ? (
          <div className="text-center mt-10">
            <p className="text-gray-500 text-lg">You haven't made any donations yet.</p>
            <p className="text-gray-400 text-sm mt-2">Click the "Create New Donation" button to get started!</p>
          </div>
        ) : (
          <div className="bg-white shadow-md rounded-lg overflow-hidden">
            <table className="min-w-full leading-normal">
              {/* Table Head */}
              <thead>
                <tr>
                  <th className="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Item Name</th>
                  <th className="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Quantity</th>
                  <th className="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Status</th>
                  <th className="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Date</th>
                </tr>
              </thead>
              {/* Table Body */}
              <tbody>
                {myDonations.map((donation) => (
                  <tr key={donation._id} className="hover:bg-gray-50">
                    <td className="px-5 py-4 border-b border-gray-200 text-sm">{donation.itemName}</td>
                    <td className="px-5 py-4 border-b border-gray-200 text-sm">{donation.quantity}</td>
                    <td className="px-5 py-4 border-b border-gray-200 text-sm">
                      <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(donation.status)}`}>
                        {donation.status}
                      </span>
                    </td>
                    <td className="px-5 py-4 border-b border-gray-200 text-sm">{new Date(donation.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
};

export default DonorDashboard;