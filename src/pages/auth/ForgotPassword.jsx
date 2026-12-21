import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'react-hot-toast';
import { Mail, ArrowLeft, Loader2, AlertCircle } from 'lucide-react';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  
  const { forgotPassword } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    try {
      const result = await forgotPassword(email);
      if (result.success) {
        toast.success("Si un compte existe, un code a été envoyé.");
        // On passe l'email à la page suivante pour éviter de le retaper
        navigate('/reset-password', { state: { email } });
      } else {
        setError(result.message || "Une erreur est survenue");
      }
    } catch (err) {
      setError("Impossible de contacter le serveur");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4">
      <div className="max-w-md w-full bg-white p-10 rounded-3xl shadow-2xl border border-gray-100">
        
        {/* Logo et Header */}
        <div className="flex flex-col items-center mb-8">
          <img 
            src="/logo.png" 
            alt="Logo" 
            className="w-20 h-20 rounded-2xl shadow-md object-cover mb-4" 
          />
          <h2 className="text-2xl font-black text-gray-800 tracking-tight text-center">
            Mot de passe oublié ?
          </h2>
          <p className="text-gray-500 text-center mt-2 text-sm px-4">
            Pas de panique ! Entrez votre email pour recevoir un code de réinitialisation.
          </p>
        </div>

        {/* Message d'erreur localisé */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-500 rounded-r-xl flex items-center text-red-700 animate-shake">
            <AlertCircle className="shrink-0 mr-3" size={20} />
            <p className="text-sm font-medium">{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Champ Email */}
          <div className="space-y-1">
            <label className="text-sm font-bold text-gray-700 ml-1">Votre Email</label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="email"
                required
                placeholder="votre@email.com"
                className="w-full pl-12 pr-4 py-4 bg-gray-50 border-2 border-gray-100 rounded-2xl outline-none focus:border-kongo-red focus:bg-white transition-all"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>

          {/* Bouton d'action */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-4 bg-kongo-red text-white rounded-2xl font-bold shadow-lg shadow-red-100 hover:bg-red-700 hover:-translate-y-1 transition-all active:scale-95 flex items-center justify-center space-x-2 disabled:bg-gray-300 disabled:shadow-none"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="animate-spin" size={22} />
                <span>ENVOI EN COURS...</span>
              </>
            ) : (
              <span>RECEVOIR LE CODE</span>
            )}
          </button>
        </form>

        {/* Lien de retour */}
        <div className="mt-8 text-center">
          <Link 
            to="/login" 
            className="inline-flex items-center text-sm font-bold text-gray-500 hover:text-kongo-red transition-colors"
          >
            <ArrowLeft size={16} className="mr-2" />
            Retour à la connexion
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;