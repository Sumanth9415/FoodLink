import axios from 'axios';

// Create an instance of axios with a base URL for our backend
const api = axios.create({
  baseURL: 'http://localhost:5001/api', // Your backend URL
});

// IMPORTANT: Add a request interceptor to include the token in all requests
api.interceptors.request.use((config) => {
  const user = JSON.parse(localStorage.getItem('user'));
  
  if (user && user.token) {
    config.headers.Authorization = `Bearer ${user.token}`;
  }
  
  return config;
});

export default api;