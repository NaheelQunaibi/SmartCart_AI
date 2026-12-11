import axios from 'axios';

// Single axios instance. Base URL comes from .env (VITE_API_URL) - never hardcode it in pages.
const client = axios.create({ baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1' });

// Attach JWT to every request
client.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// 401 => token invalid/expired: clear session and go to login
client.interceptors.response.use(
  (res) => res,
  (err) => {
    const isLoginCall = err.config?.url === '/login';
    if (err.response?.status === 401 && !isLoginCall) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

// Turn any error into a readable message (backend sends { success:false, message })
export const errorMessage = (err) =>
  err.response?.data?.message || (err.request ? 'Cannot reach the server. Check that the API is running.' : err.message);

export default client;
