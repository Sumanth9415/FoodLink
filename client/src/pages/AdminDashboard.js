import React, { useState, useEffect, useContext } from 'react';
import api from '../services/api';
import { AuthContext } from '../context/AuthContext'; // To get the current admin's ID
import DonationsStatusPieChart from '../components/charts/DonationsStatusPieChart';
import UserRolesDoughnutChart from '../components/charts/UserRolesDoughnutChart';
const AdminDashboard = () => {
  const { user: adminUser } = useContext(AuthContext); // Get the logged-in admin user
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchData = async () => {
    try {
      setLoading(true);
      // Fetch both stats and users in parallel for faster loading
      const [statsResponse, usersResponse] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/admin/users')
      ]);
      setStats(statsResponse.data);
      setUsers(usersResponse.data);
      setError('');
    } catch (err) {
      setError('Failed to fetch admin data.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleDeleteUser = async (userId) => {
    // Prevent admin from deleting themselves
    if (userId === adminUser._id) {
      alert("You cannot delete your own admin account.");
      return;
    }

    if (window.confirm('Are you sure you want to delete this user? This action cannot be undone.')) {
      try {
        await api.delete(`/admin/users/${userId}`);
        // Refresh the user list after deletion
        setUsers(prevUsers => prevUsers.filter(user => user._id !== userId));
      } catch (err) {
        alert('Failed to delete user.');
        console.error(err);
      }
    }
  };

  if (loading) {
    return <div className="text-center mt-8">Loading Admin Dashboard...</div>;
  }
  if (error) {
    return <div className="text-center mt-8 text-red-500">{error}</div>;
  }

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold text-gray-800 mb-6">Admin Dashboard</h1>

      {/* Stats Section */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h3 className="text-gray-500 text-sm font-semibold">Total Users</h3>
            <p className="text-3xl font-bold text-gray-800">{stats.users.total}</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h3 className="text-gray-500 text-sm font-semibold">Total Donations</h3>
            <p className="text-3xl font-bold text-gray-800">{stats.donations.total}</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h3 className="text-gray-500 text-sm font-semibold">Donations Delivered</h3>
            <p className="text-3xl font-bold text-green-600">{stats.donations.delivered}</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h3 className="text-gray-500 text-sm font-semibold">NGOs Supported</h3>
            <p className="text-3xl font-bold text-blue-600">{stats.ngosSupported}</p>
          </div>
        </div>
      )}
            {/* NEW: Charts Section */}
       {stats && stats.charts && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 my-8">
          
          {/* Chart 1 Container */}
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h3 className="text-xl font-semibold mb-4 text-center text-gray-700">Donations by Status</h3>
            <div className="relative h-80"> {/* <--- THIS IS THE KEY CHANGE */}
              <DonationsStatusPieChart chartData={stats.charts.donationsByStatus} />
            </div>
          </div>

          {/* Chart 2 Container */}
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h3 className="text-xl font-semibold mb-4 text-center text-gray-700">Users by Role</h3>
            <div className="relative h-80"> {/* <--- AND THIS IS THE KEY CHANGE */}
              <UserRolesDoughnutChart chartData={stats.charts.usersByRole} />
            </div>
          </div>

        </div>
      )}


      {/* User Management Section */}
      <div>
        <h2 className="text-2xl font-semibold text-gray-700 mb-4">User Management</h2>
        <div className="bg-white shadow-md rounded-lg overflow-x-auto">
          <table className="min-w-full leading-normal">
            <thead>
              <tr>
                <th className="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-600 uppercase">Name</th>
                <th className="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-600 uppercase">Email</th>
                <th className="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-600 uppercase">Role</th>
                <th className="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-600 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map(user => (
                <tr key={user._id} className="hover:bg-gray-50">
                  <td className="px-5 py-4 border-b border-gray-200 text-sm">{user.name}</td>
                  <td className="px-5 py-4 border-b border-gray-200 text-sm">{user.email}</td>
                  <td className="px-5 py-4 border-b border-gray-200 text-sm">
                    <span className="font-semibold">{user.role}</span>
                  </td>
                  <td className="px-5 py-4 border-b border-gray-200 text-sm">
                    <button 
                      onClick={() => handleDeleteUser(user._id)}
                      className="text-red-600 hover:text-red-900"
                      // Disable button if it's the current admin's own account
                      disabled={user._id === adminUser._id}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;