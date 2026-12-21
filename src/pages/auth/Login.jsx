import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'react-hot-toast';
import { Loader2, Mail, Lock, AlertCircle, Eye, EyeOff } from 'lucide-react'; // Ajout de Eye et EyeOff
import { GoogleLogin } from '@react-oauth/google';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false); // État pour la visibilité
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const { login, loginWithGoogle } = useAuth(); // Ajout de loginWithGoogle si nécessaire
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    try {
      const result = await login(email, password);
      if (result.success) {
        toast.success("Bon retour parmi nous !");
        navigate('/shop');
      } else {
        setError(result.message || "Identifiants incorrects");
      }
    } catch (err) {
      setError("Une erreur de connexion est survenue");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleSuccess = async (credentialResponse) => {
    setIsSubmitting(true);
    try {
      const result = await loginWithGoogle(credentialResponse.credential);
      if (result.success) {
        toast.success("Connexion Google réussie !");
        navigate('/shop');
      } else {
        setError(result.message);
      }
    } catch (err) {
      setError("Échec de l'authentification Google");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4">
      <div className="max-w-md w-full bg-white p-10 rounded-3xl shadow-2xl border border-gray-100">
        
        {/* Logo et Header */}
        <div className="flex flex-col items-center mb-10">
          <img src="/logo.png" alt="Kongo Market" className="w-24 h-24 rounded-2xl shadow-lg object-cover mb-4" />
          <h2 className="text-3xl font-black text-gray-800 tracking-tight">Connexion</h2>
          <p className="text-gray-500 mt-2">Heureux de vous revoir !</p>
        </div>

        {/* Message d'erreur localisé */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-500 rounded-r-xl flex items-center text-red-700 animate-shake">
            <AlertCircle className="shrink-0 mr-3" size={20} />
            <p className="text-sm font-medium">{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Email */}
          <div className="space-y-1">
            <label className="text-sm font-bold text-gray-700 ml-1">Email</label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-12 pr-4 py-4 bg-gray-50 border-2 border-gray-100 rounded-2xl outline-none focus:border-kongo-red focus:bg-white transition-all"
                placeholder="votre@email.com"
              />
            </div>
          </div>

          {/* Mot de passe */}
          <div className="space-y-1">
            <div className="flex justify-between items-center ml-1">
              <label className="text-sm font-bold text-gray-700">Mot de passe</label>
              <Link 
                to="/forgot-password" 
                className="text-xs font-bold text-kongo-red hover:underline"
              >
                Mot de passe oublié ?
              </Link>
            </div>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
              <input
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-12 pr-12 py-4 bg-gray-50 border-2 border-gray-100 rounded-2xl outline-none focus:border-kongo-red focus:bg-white transition-all"
                placeholder="••••••••"
              />
              {/* Bouton pour afficher/masquer */}
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-kongo-red transition-colors"
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </div>

          {/* Bouton de connexion */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-4 bg-kongo-red text-white rounded-2xl font-bold shadow-lg shadow-red-200 hover:bg-red-700 hover:-translate-y-1 transition-all active:scale-95 flex items-center justify-center space-x-2 disabled:bg-gray-300 disabled:shadow-none"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="animate-spin" size={22} />
                <span>CONNEXION EN COURS...</span>
              </>
            ) : (
              <span>SE CONNECTER</span>
            )}
          </button>
        </form>

        <div className="relative my-8">
          <div className="absolute inset-0 flex items-center"><span className="w-full border-t border-gray-200"></span></div>
          <div className="relative flex justify-center text-xs uppercase"><span className="bg-white px-4 text-gray-400 font-semibold">Ou continuer avec</span></div>
        </div>

        {/* Bouton Google */}
        <div className="flex justify-center">
          <GoogleLogin
            onSuccess={handleGoogleSuccess}
            onError={() => setError("Erreur lors de la connexion Google")}
            useOneTap
            theme="outline"
            shape="pill"
            width="350"
          />
        </div>

        {/* Footer */}
        <p className="mt-8 text-center text-gray-500">
          Pas encore de compte ?{' '}
          <Link to="/register" className="text-kongo-red font-black hover:underline">
            S'inscrire
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Login;