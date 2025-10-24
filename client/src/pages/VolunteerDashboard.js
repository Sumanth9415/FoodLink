import React, { useState, useEffect, useMemo } from 'react';
import api from '../services/api';

const VolunteerDashboard = () => {
  const [openDeliveries, setOpenDeliveries] = useState([]);
  const [myDeliveries, setMyDeliveries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchDeliveries = async () => {
    try {
      setLoading(true);
      // Make two parallel API calls to get both open and accepted deliveries
      const [openResponse, myResponse] = await Promise.all([
        api.get('/donations/deliveries/open'),
        api.get('/donations/deliveries/my')
      ]);
      
      setOpenDeliveries(openResponse.data);
      setMyDeliveries(myResponse.data);
      setError('');
    } catch (err) {
      setError('Failed to fetch deliveries.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDeliveries();
  }, []);

  const handleAcceptDelivery = async (deliveryId) => {
    try {
      const deliveryToMove = openDeliveries.find(d => d._id === deliveryId);

      // Optimistic UI Update
      setOpenDeliveries(prev => prev.filter(d => d._id !== deliveryId));
      setMyDeliveries(prev => [...prev, { ...deliveryToMove, status: 'Accepted' }]);
      
      await api.put(`/donations/${deliveryId}/accept`);
      // Refetch everything to be sure we have the latest state
      fetchDeliveries();
    } catch (err) {
      console.error('Failed to accept delivery:', err);
      // Revert UI on failure if needed
    }
  };
  
  const handleStatusUpdate = async (deliveryId, newStatus) => {
    try {
        // Optimistic UI Update
        setMyDeliveries(prev => prev.map(d => 
            d._id === deliveryId ? { ...d, status: newStatus } : d
        ));

        await api.patch(`/donations/${deliveryId}/status`, { status: newStatus });
    } catch (err) {
        console.error('Failed to update status:', err);
    }
  };

  if (loading) {
    return <div className="text-center mt-8">Loading deliveries...</div>;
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
        <p>Open deliveries count: {openDeliveries.length}</p>
        <p>My deliveries count: {myDeliveries.length}</p>
      </div>

      <h1 className="text-3xl font-bold text-gray-800 mb-6">Volunteer Dashboard</h1>
      
      {/* Section for My Active Deliveries */}
      <div className="mb-10">
        <h2 className="text-2xl font-semibold text-gray-700 mb-4">My Active Deliveries</h2>
        {myDeliveries.length === 0 ? (
          <p className="text-gray-500">You have no active deliveries.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {myDeliveries.map(delivery => (
              <div key={delivery._id} className="bg-white shadow-lg rounded-lg p-5 border-l-4 border-green-500">
                <h3 className="text-xl font-bold">{delivery.itemName}</h3>
                <p className="text-sm text-gray-500">Status: <span className="font-semibold text-green-700">{delivery.status}</span></p>
                <p className="text-sm">From: {delivery.donorId.name}</p>
                <p className="text-sm">To: {delivery.claimedByNGO.name}</p>
                <div className="mt-4 flex space-x-2">
                  {delivery.status === 'Accepted' && (
                    <button onClick={() => handleStatusUpdate(delivery._id, 'On The Way')} className="flex-1 bg-blue-500 text-white py-2 rounded-lg hover:bg-blue-600">Start Delivery</button>
                  )}
                  {delivery.status === 'On The Way' && (
                    <button onClick={() => handleStatusUpdate(delivery._id, 'Delivered')} className="flex-1 bg-green-500 text-white py-2 rounded-lg hover:bg-green-600">Mark as Delivered</button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Section for Open Deliveries */}
      <div>
        <h2 className="text-2xl font-semibold text-gray-700 mb-4">Open Deliveries</h2>
        {openDeliveries.length === 0 ? (
          <p className="text-gray-500">No deliveries are currently available for pickup.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {openDeliveries.map(delivery => (
              <div key={delivery._id} className="bg-white shadow-lg rounded-lg p-5">
                <h3 className="text-xl font-bold">{delivery.itemName}</h3>
                <p className="text-sm">From: {delivery.donorId.name}</p>
                <p className="text-sm">Pickup At: {delivery.pickupLocation.address}</p>
                <p className="text-sm mt-1">To: {delivery.claimedByNGO.name}</p>
                <button onClick={() => handleAcceptDelivery(delivery._id)} className="mt-4 w-full bg-indigo-500 text-white py-2 rounded-lg hover:bg-indigo-600">Accept Delivery</button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default VolunteerDashboard;  