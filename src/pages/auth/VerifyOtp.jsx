import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'react-hot-toast';
import { Loader2, ArrowLeft } from 'lucide-react';

const VerifyOtp = () => {
  const { verifyOtp } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  
  // Récupérer l'email passé depuis la page d'inscription
  const email = location.state?.email || "";

  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const inputRefs = useRef([]);

  // Rediriger si l'email est manquant
  useEffect(() => {
    if (!email) {
      toast.error("Session expirée, veuillez vous réinscrire");
      navigate('/register');
    }
  }, [email, navigate]);

  const handleChange = (index, value) => {
    // On ne prend que le dernier caractère (si l'utilisateur tape vite)
    const char = value.slice(-1);
    if (!/^\d*$/.test(char)) return; // Autoriser uniquement les chiffres

    const newOtp = [...otp];
    newOtp[index] = char;
    setOtp(newOtp);

    // Passer à la case suivante si on a entré un chiffre
    if (char && index < 5) {
      inputRefs.current[index + 1].focus();
    }
  };

  const handleKeyDown = (index, e) => {
    // Revenir à la case précédente avec Backspace
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1].focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pasteData = e.clipboardData.getData('text').slice(0, 6).split('');
    if (pasteData.every(char => /^\d$/.test(char))) {
      const newOtp = [...otp];
      pasteData.forEach((char, i) => {
        newOtp[i] = char;
        if (inputRefs.current[i]) inputRefs.current[i].value = char;
      });
      setOtp(newOtp);
      // Focus sur la dernière case remplie ou la suivante
      const nextIndex = Math.min(pasteData.length, 5);
      inputRefs.current[nextIndex].focus();
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const fullCode = otp.join('');
    
    if (fullCode.length < 6) {
      toast.error("Veuillez entrer les 6 chiffres");
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await verifyOtp(email, fullCode);
      if (result.success) {
        toast.success("Compte activé avec succès !");
        navigate('/shop');
      } else {
        toast.error(result.message);
      }
    } catch (error) {
      toast.error("Erreur lors de la vérification");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-10 px-4">
      <div className="max-w-md w-full bg-white p-8 rounded-3xl shadow-2xl border border-gray-100">
        
        {/* Logo et Header */}
        <div className="flex flex-col items-center mb-8">
          <img src="/logo.png" alt="Logo" className="w-20 h-20 rounded-2xl shadow-md object-cover mb-4" />
          <h2 className="text-2xl font-black text-gray-800 tracking-tight">Vérification</h2>
          <p className="text-gray-500 text-center mt-2 text-sm">
            Nous avons envoyé un code à 6 chiffres sur <br />
            <span className="font-semibold text-gray-700">{email}</span>
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Cases OTP */}
          <div className="flex justify-between gap-2" onPaste={handlePaste}>
            {otp.map((digit, index) => (
              <input
                key={index}
                ref={(el) => (inputRefs.current[index] = el)}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={digit}
                onChange={(e) => handleChange(index, e.target.value)}
                onKeyDown={(e) => handleKeyDown(index, e)}
                disabled={isSubmitting}
                className="w-12 h-14 sm:w-14 sm:h-16 text-center text-2xl font-bold bg-gray-50 border-2 border-gray-200 rounded-xl outline-none focus:border-kongo-red focus:ring-4 focus:ring-kongo-red/10 transition-all disabled:opacity-50"
              />
            ))}
          </div>

          {/* Bouton de validation */}
          <button
            type="submit"
            disabled={isSubmitting || otp.includes('')}
            className={`w-full py-4 rounded-2xl font-bold shadow-lg transition-all transform active:scale-95 flex items-center justify-center space-x-2
              ${(isSubmitting || otp.includes('')) 
                ? 'bg-gray-300 cursor-not-allowed text-gray-500 shadow-none' 
                : 'bg-kongo-red text-white hover:bg-red-700 hover:-translate-y-1'}`}
          >
            {isSubmitting ? (
              <>
                <Loader2 className="animate-spin" size={20} />
                <span>VÉRIFICATION...</span>
              </>
            ) : (
              <span>ACTIVER MON COMPTE</span>
            )}
          </button>
        </form>

        {/* Liens de retour */}
        <div className="mt-8 flex flex-col items-center space-y-4">
          <button 
            onClick={() => navigate('/register')}
            className="flex items-center text-sm text-gray-500 hover:text-kongo-red transition-colors"
          >
            <ArrowLeft size={16} className="mr-2" />
            Modifier l'adresse email
          </button>
          
          <p className="text-sm text-gray-400">
            Vous n'avez pas reçu de code ? <br />
            <button className="text-kongo-red font-bold hover:underline mt-1">Renvoyer le code</button>
          </p>
        </div>
      </div>
    </div>
  );
};

export default VerifyOtp;