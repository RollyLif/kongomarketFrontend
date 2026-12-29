import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../api/axios'; 
import ForgotPassword from '../pages/auth/ForgotPassword';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchUserProfile = async () => {
    try {
      const response = await api.get('/users/me');
      setUser(response.data);
      return response.data;
    } catch (err) {
      setUser(null);
      return null;
    }
  };

  useEffect(() => {
    const checkAuth = async () => {
      await fetchUserProfile();
      setLoading(false);
    };
    checkAuth();
  }, []);

  const login = async (email, motDePasse) => {
    try {
      const response = await api.post('/auth/login', { email, motDePasse });
      if (response.status === 200) {
        await new Promise(resolve => setTimeout(resolve, 100));
        const userData = await fetchUserProfile();
        return { success: true, user: userData };
      }
      return { success: false };
    } catch (error) {
      console.error("Erreur de connexion:", error);
      return { success: false, message: 'Identifiants invalides' };
    }
  };

  // --- NOUVELLE FONCTION GOOGLE LOGIN ---
  const googleLogin = async (idToken) => {
    try {
      // On envoie le token Google au backend
      // Note: Le backend doit s'attendre à recevoir une chaîne brute ou un objet {token: ...}
      const response = await api.post('/auth/google', idToken, {
        headers: { 'Content-Type': 'text/plain' } 
      });

      if (response.status === 200) {
        const userData = await fetchUserProfile();
        return { success: true, user: userData };
      }
      return { success: false };
    } catch (error) {
      console.error("Erreur connexion Google:", error);
      return { success: false, message: 'Échec de la connexion avec Google' };
    }
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } finally {
      setUser(null);
      window.location.href = '/login';
    }
  };

  const register = async (userData) => {
    try {
      const response = await api.post('/auth/register', userData);
      return { success: true, message: response.data };
    } catch (error) {
      return { success: false, message: error.response?.data || "Erreur d'inscription" };
    }
  };

  const verifyOtp = async (email, code) => {
    try {
      await api.post('/auth/verify-otp', { email, code });
      return { success: true };
    } catch (error) {
      return { success: false, message: error.response?.data || "Code invalide" };
    }
  };

  const forgotPassword = async (email) => {
    try {
      await api.post('/auth/forgot-password', { email });
      return { success: true };
    } catch (error) {
      return { success: false };
    }
  };

  const resetPassword = async (email, code, password) => {
    try {
      // On envoie un OBJET JSON avec les clés correspondant EXACTEMENT au Record Java
      const response = await api.post('/auth/reset-password', { 
        email: email, 
        code: code, 
        password: password 
      });
      
      // On retourne success et le message du backend
      return { success: true, data: response.data };
    } catch (error) {
      // On récupère le message d'erreur envoyé par le ResponseEntity.badRequest() du Java
      return { 
        success: false, 
        message: error.response?.data || "Erreur lors de la réinitialisation" 
      };
    }
};

  return (
    <AuthContext.Provider value={{ user, login, logout, googleLogin, register, verifyOtp, forgotPassword, resetPassword, loading }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);