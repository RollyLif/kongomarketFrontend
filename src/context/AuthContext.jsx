import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../api/axios'; 
import ForgotPassword from '../pages/auth/ForgotPassword';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isBackendStarting, setIsBackendStarting] = useState(false);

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
      // Si après 2 secondes le backend n'a pas répondu, on active l'alerte réveil
      const timer = setTimeout(() => {
        setIsBackendStarting(true);
      }, 2000);

      await fetchUserProfile();
      
      clearTimeout(timer);
      setIsBackendStarting(false);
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
      {loading ? (
        <div className="min-h-screen w-full flex flex-col items-center justify-center bg-[#F8F9FA]">
          <div className="relative flex items-center justify-center">
            
            {/* 1. Le Spinner (Cercle extérieur) */}
            <div className="w-28 h-28 border-[3px] border-gray-200 border-t-red-600 rounded-full animate-spin"></div>
            
            {/* 2. Le Halo (Petit effet d'ombre interne pour la profondeur) */}
            <div className="absolute w-24 h-24 rounded-full bg-white shadow-sm flex items-center justify-center border border-gray-50">
              
              {/* 3. Le Logo (Arrondi parfait) */}
              <div className="w-20 h-20 overflow-hidden rounded-full shadow-inner">
                <img 
                  src="/logo.png" 
                  alt="Logo"
                  className="w-full h-full object-cover transform scale-110" // scale-110 pour bien remplir le cercle
                />
              </div>
              
            </div>
          </div>
          
          {/* 4. Texte de chargement élégant */}
          <div className="mt-8 flex flex-col items-center">
            <span className="text-sm font-bold tracking-widest uppercase text-gray-400 animate-pulse">
              Chargement
            </span>
            {/* Barre de progression discrète en dessous du texte */}
            <div className="w-12 h-[2px] bg-gray-100 mt-2 overflow-hidden">
              <div className="w-full h-full bg-red-600 animate-[loading-bar_1.5s_infinite]"></div>
            </div>
          </div>

          {/* Style CSS pour l'animation de la petite barre (à mettre dans votre index.css idéalement) */}
          <style>{`
            @keyframes loading-bar {
              0% { transform: translateX(-100%); }
              100% { transform: translateX(100%); }
            }
          `}</style>
        </div>
      ) : (
        children
      )}
    </AuthContext.Provider>
  );

};

export const useAuth = () => useContext(AuthContext);