import React, { useState, useRef, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'react-hot-toast';
import { 
  Lock, Eye, EyeOff, ShieldCheck, 
  CheckCircle2, AlertCircle, Loader2, Check, X
} from 'lucide-react';

const ResetPassword = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { resetPassword } = useAuth();

  const [email] = useState(location.state?.email || "");
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const inputRefs = useRef([]);

  useEffect(() => {
    if (!email) {
      toast.error("Session expirée");
      navigate('/forgot-password');
    }
  }, [email, navigate]);

  // --- Logique OTP ---
  const handleOtpChange = (index, value) => {
    if (isNaN(value)) return;
    const newOtp = [...otp];
    newOtp[index] = value.substring(value.length - 1);
    setOtp(newOtp);
    if (value && index < 5) inputRefs.current[index + 1].focus();
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) inputRefs.current[index - 1].focus();
  };

  // --- Évaluation de la sécurité du mot de passe ---
  const passwordCriteria = [
    { label: "8+ caractères", met: password.length >= 8 },
    { label: "Majuscule", met: /[A-Z]/.test(password) },
    { label: "Minuscule", met: /[a-z]/.test(password) },
    { label: "Chiffre", met: /[0-9]/.test(password) },
    { label: "Symbole (@#$%...)", met: /[^A-Za-z0-9]/.test(password) },
  ];

  const strengthScore = passwordCriteria.filter(c => c.met).length;

  const getStrengthColor = () => {
    if (strengthScore <= 2) return 'bg-red-500';
    if (strengthScore <= 3) return 'bg-orange-400';
    if (strengthScore === 4) return 'bg-yellow-400';
    return 'bg-green-500';
  };

  const getStrengthLabel = () => {
    if (strengthScore === 0) return "";
    if (strengthScore <= 2) return "Très faible";
    if (strengthScore === 3) return "Moyen";
    if (strengthScore === 4) return "Sécurisé";
    return "Très sécurisé";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const codeValue = otp.join(''); // On construit le string de 6 chiffres

    // Validations locales
    if (codeValue.length < 6) return setError("Code OTP incomplet");
    if (strengthScore < 5) return setError("Le mot de passe n'est pas assez sécurisé");
    if (password !== confirmPassword) return setError("Les mots de passe ne correspondent pas");

    setIsSubmitting(true);
    try {
        // APPEL AU CONTEXTE : on passe les 3 variables
        const result = await resetPassword(email, codeValue, password);
        
        if (result.success) {
            toast.success("Mot de passe mis à jour !");
            navigate('/login');
        } else {
            // Affichage du message d'erreur précis venant du backend
            setError(result.message);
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
        
        <div className="flex flex-col items-center mb-8">
          <img src="/logo.png" alt="Logo" className="w-20 h-20 rounded-2xl shadow-md mb-4" />
          <h2 className="text-2xl font-black text-gray-800">Réinitialisation</h2>
          <p className="text-gray-500 text-sm text-center mt-2">Code envoyé à <span className="font-bold">{email}</span></p>
        </div>

        {error && (
            <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-500 rounded-r-xl flex items-center text-red-700 animate-shake">
                <AlertCircle className="shrink-0 mr-3" size={20} />
                {/* On s'assure que error est traité comme du texte */}
                <p className="text-sm font-medium">
                {typeof error === 'string' ? error : "Une erreur est survenue"}
                </p>
            </div>
        )}


        <form onSubmit={handleSubmit} className="space-y-6">
          {/* OTP Cases */}
          <div className="flex justify-between gap-2">
            {otp.map((data, index) => (
              <input
                key={index}
                type="text"
                maxLength="1"
                ref={(el) => (inputRefs.current[index] = el)}
                value={data}
                onChange={(e) => handleOtpChange(index, e.target.value)}
                onKeyDown={(e) => handleKeyDown(index, e)}
                className="w-12 h-14 text-center text-xl font-black bg-gray-50 border-2 border-gray-100 rounded-xl focus:border-kongo-red outline-none transition-all"
              />
            ))}
          </div>

          {/* Password Input */}
          <div className="space-y-2">
            <label className="text-sm font-bold text-gray-700 ml-1">Nouveau mot de passe</label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
              <input
                type={showPassword ? "text" : "password"}
                className="w-full pl-12 pr-12 py-4 bg-gray-50 border-2 border-gray-100 rounded-2xl outline-none focus:border-kongo-red focus:bg-white transition-all"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-kongo-red">
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>

            {/* Progress Bar & Label */}
            {password && (
              <div className="space-y-2 px-1">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] font-bold uppercase text-gray-400">Sécurité</span>
                  <span className={`text-[10px] font-bold uppercase ${getStrengthColor().replace('bg-', 'text-')}`}>
                    {getStrengthLabel()}
                  </span>
                </div>
                <div className="h-1.5 w-full bg-gray-100 rounded-full overflow-hidden">
                  <div 
                    className={`h-full transition-all duration-500 ${getStrengthColor()}`}
                    style={{ width: `${(strengthScore / 5) * 100}%` }}
                  />
                </div>
                {/* Checklist visuelle */}
                <div className="grid grid-cols-2 gap-y-1 mt-3">
                  {passwordCriteria.map((c, i) => (
                    <div key={i} className="flex items-center space-x-2">
                      {c.met ? <Check size={12} className="text-green-500" /> : <X size={12} className="text-gray-300" />}
                      <span className={`text-[10px] ${c.met ? 'text-gray-700 font-medium' : 'text-gray-400'}`}>{c.label}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Confirmation Input */}
          <div className="space-y-1">
            <label className="text-sm font-bold text-gray-700 ml-1">Confirmer</label>
            <div className="relative">
              <ShieldCheck className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
              <input
                type={showPassword ? "text" : "password"}
                className={`w-full pl-12 pr-12 py-4 bg-gray-50 border-2 rounded-2xl outline-none transition-all ${confirmPassword ? (password === confirmPassword ? 'border-green-500 bg-green-50' : 'border-red-300 bg-red-50') : 'border-gray-100 focus:border-kongo-red'}`}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
              {confirmPassword && password === confirmPassword && (
                <CheckCircle2 className="absolute right-4 top-1/2 -translate-y-1/2 text-green-500" size={20} />
              )}
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting || strengthScore < 5 || password !== confirmPassword}
            className="w-full py-4 bg-kongo-red text-white rounded-2xl font-bold shadow-lg hover:bg-red-700 hover:-translate-y-1 transition-all disabled:bg-gray-300 disabled:transform-none"
          >
            {isSubmitting ? <Loader2 className="animate-spin mx-auto" size={22} /> : "RÉINITIALISER"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ResetPassword;