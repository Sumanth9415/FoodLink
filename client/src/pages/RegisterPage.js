import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom'; // Import useNavigate here
import { AuthContext } from '../context/AuthContext';

const RegisterPage = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('Donor');
  const { register } = useContext(AuthContext);
  const navigate = useNavigate(); // Initialize navigate here

  const handleSubmit = async (e) => { // Make this function async
    e.preventDefault();
    const success = await register(name, email, password, role);
    if (success) {
      // Navigate only if registration was successful
      navigate(`/${success.role.toLowerCase()}/dashboard`);
    } else {
      // Optional: Handle registration failure (e.g., show an error message)
      alert('Registration failed. The email might already be in use.');
    }
  };

  // ... the rest of your JSX form remains the same
  return (
    <div className="flex items-center justify-center h-full">
      <form onSubmit={handleSubmit} className="p-8 bg-white shadow-md rounded-lg w-full max-w-sm">
        <h2 className="text-2xl font-bold mb-6 text-center text-gray-800">Create Account</h2>
        <div className="mb-4">
            <label className="block text-gray-700 mb-2" htmlFor="name">Full Name</label>
            <input type="text" id="name" value={name} onChange={(e) => setName(e.target.value)} className="w-full px-3 py-2 border rounded-lg" required />
        </div>
        <div className="mb-4">
            <label className="block text-gray-700 mb-2" htmlFor="email">Email</label>
            <input type="email" id="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-3 py-2 border rounded-lg" required />
        </div>
        <div className="mb-4">
            <label className="block text-gray-700 mb-2" htmlFor="password">Password</label>
            <input type="password" id="password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full px-3 py-2 border rounded-lg" required />
        </div>
        <div className="mb-6">
          <label className="block text-gray-700 mb-2" htmlFor="role">I am a...</label>
          <select id="role" value={role} onChange={(e) => setRole(e.target.value)} className="w-full px-3 py-2 border rounded-lg bg-white">
            <option value="Donor">Donor (Restaurant, Supermarket, etc.)</option>
            <option value="NGO">NGO / Charity Organization</option>
            <option value="Volunteer">Volunteer</option>
          </select>
        </div>
        <button type="submit" className="w-full bg-orange-500 text-white py-2 rounded-lg hover:bg-orange-600 transition duration-300">
          Register
        </button>
      </form>
    </div>
  );
};

export default RegisterPage;