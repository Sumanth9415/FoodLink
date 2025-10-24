import React, { createContext, useState, useEffect } from 'react';
// REMOVE: import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { jwtDecode } from 'jwt-decode'; 
export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  // REMOVE: const navigate = useNavigate();

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      const userData = JSON.parse(storedUser);
      const decodedToken = jwtDecode(userData.token);
      if (decodedToken.exp * 1000 < Date.now()) {
        localStorage.removeItem('user'); // Just remove item, no navigate
        setUser(null);
      } else {
        setUser(userData);
      }
    }
  }, []);

  const login = async (email, password) => {
    try {
      const response = await api.post('/auth/login', { email, password });
      const userData = response.data;
      localStorage.setItem('user', JSON.stringify(userData));
      setUser(userData);
      return userData; // Return user data on success
    } catch (error) {
      console.error('Login failed:', error);
      return false; // Return false on failure
    }
  };

  const register = async (name, email, password, role) => {
    try {
      const response = await api.post('/auth/register', { name, email, password, role });
      const userData = response.data;
      localStorage.setItem('user', JSON.stringify(userData));
      setUser(userData);
      return userData; // Return user data on success
    } catch (error) {
      console.error('Registration failed:', error);
      return false; // Return false on failure
    }
  };

  const logout = () => {
    localStorage.removeItem('user');
    setUser(null);
    // The component that calls logout will handle navigation
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};