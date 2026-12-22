import axios from 'axios';

// Dev : '/api' (le proxy Vite redirige vers VITE_API_URL)
// Prod : VITE_API_URL + '/api'
const API_URL = import.meta.env.PROD && import.meta.env.VITE_API_URL
  ? `${import.meta.env.VITE_API_URL.replace(/\/$/, '')}/api`
  : '/api';

const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json'
  }
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      const status = error.response.status;

      if (status === 401 || status === 403) {
        const isBanned = error.response.data &&
                         (error.response.data.message === "Ce compte est banni ou désactivé." ||
                          error.response.data === "Ce compte est banni ou désactivé.");

        if (isBanned) {
          window.location.href = '/login?error=banned';
        } else if (status === 401) {
          window.location.href = '/login?error=expired';
        }
      }
    }
    return Promise.reject(error);
  }
);

export default api;