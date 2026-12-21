import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  withCredentials: true, // Crucial pour envoyer/recevoir les cookies
  headers: {
    'Content-Type': 'application/json'
  }
});

// Intercepteur pour gérer les erreurs globales (Bannissement, Session expirée)
api.interceptors.response.use(
  (response) => response, // Si la réponse est OK, on ne fait rien
  (error) => {
    if (error.response) {
      const status = error.response.status;

      // 401: Non authentifié (Session expirée)
      // 403: Interdit (Utilisateur banni ou droits insuffisants)
      if (status === 401 || status === 403) {
        
        // On vérifie si c'est un cas de bannissement (message envoyé par le backend)
        const isBanned = error.response.data && 
                         (error.response.data.message === "Ce compte est banni ou désactivé." || 
                          error.response.data === "Ce compte est banni ou désactivé.");

        if (isBanned) {
          // Redirection vers login avec un message spécifique
          window.location.href = '/login?error=banned';
        } else if (status === 401) {
          // Simple session expirée
          window.location.href = '/login?error=expired';
        }
      }
    }
    return Promise.reject(error);
  }
);

export default api;