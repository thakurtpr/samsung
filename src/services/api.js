import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'https://wisemindapi.icodexa.com',
  headers: {
    'Accept': '*/*',
  }
});

// Request interceptor: Automatically attach adminToken
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('adminToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
      console.log(`[API Debug] Attaching adminToken: Bearer ${token.substring(0, 10)}...`);
    } else {
      console.log('[API Debug] No adminToken found in localStorage');
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor: Handle 401 Unauthorized globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      console.error('[API Debug] 401 Unauthorized detected. Clearing session.');
      localStorage.removeItem('adminToken');
      localStorage.removeItem('adminProfile');
      // Redirect to home/profile to trigger re-login
      window.location.reload(); 
    }
    return Promise.reject(error);
  }
);

export default api;


