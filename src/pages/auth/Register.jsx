import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'react-hot-toast';
import { Eye, EyeOff, ShieldCheck, Mail, MapPin, User, Phone, CheckCircle2, XCircle, Loader2 } from 'lucide-react';

const Register = () => {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    nomComplet: '',
    email: '',
    adresseDefaut: '',
    telephone: '',
    motDePasse: '',
    confirmPassword: ''
  });

  // États pour la visibilité et la soumission
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false); // État de chargement

  // --- FORCE DU MOT DE PASSE ---
  useEffect(() => {
    const pass = formData.motDePasse;
    let score = 0;
    if (pass.length >= 8) score++;
    if (/[A-Z]/.test(pass)) score++;
    if (/[a-z]/.test(pass)) score++;
    if (/[0-9]/.test(pass)) score++;
    if (/[^A-Za-z0-9]/.test(pass)) score++;
    setPasswordStrength(score);
  }, [formData.motDePasse]);

  const getStrengthDetails = () => {
    if (passwordStrength <= 2) return { label: 'Faible', color: 'bg-red-500', width: 'w-1/4' };
    if (passwordStrength === 3) return { label: 'Moyen', color: 'bg-yellow-500', width: 'w-2/4' };
    if (passwordStrength === 4) return { label: 'Sécurisé', color: 'bg-blue-500', width: 'w-3/4' };
    return { label: 'Très sécurisé', color: 'bg-green-500', width: 'w-full' };
  };

  // --- RESTRICTIONS & FORMATAGE ---
  const handleTextChange = (e) => {
    const { name, value } = e.target;
    let cleanedValue = value.trimStart().replace(/\s\s+/g, ' ');
    setFormData({ ...formData, [name]: cleanedValue });
  };

  const formatTitleCase = (str) => {
    return str.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(' ');
  };

  // --- VALIDATION BOUTON ---
  const isMatch = formData.confirmPassword && formData.motDePasse === formData.confirmPassword;
  // Le bouton est désactivé si le formulaire est invalide OU si une soumission est en cours
  const isFormInvalid = !isMatch || passwordStrength < 5 || !formData.nomComplet || !formData.email || !formData.telephone;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isFormInvalid || isSubmitting) return;

    setIsSubmitting(true); // Activer le chargement

    const dataToSubmit = {
      nomComplet: formatTitleCase(formData.nomComplet),
      email: formData.email.toLowerCase().trim(),
      adresseDefaut: formatTitleCase(formData.adresseDefaut),
      telephone: formData.telephone.trim(),
      motDePasse: formData.motDePasse
    };

    try {
      const result = await register(dataToSubmit);
      if (result.success) {
        toast.success(result.message);
        navigate('/verify-otp', { state: { email: dataToSubmit.email } });
      } else {
        toast.error(result.message);
      }
    } catch (error) {
      toast.error("Une erreur inattendue est survenue");
    } finally {
      setIsSubmitting(false); // Désactiver le chargement quoi qu'il arrive
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-10 px-4">
      <form onSubmit={handleSubmit} className="max-w-md w-full bg-white p-8 rounded-3xl shadow-2xl space-y-4 border border-gray-100">
        
        <div className="flex flex-col items-center mb-2">
          <img src="/logo.png" alt="Logo" className="w-20 h-20 rounded-2xl shadow-md object-cover mb-2" />
          <h2 className="text-2xl font-black text-gray-800 tracking-tight text-center">KONGO MARKET</h2>
        </div>

        {/* Champs de saisie (inchangés) */}
        <div className="space-y-3">
          <div className="relative">
            <User className="absolute left-3 top-3.5 text-gray-400" size={18} />
            <input name="nomComplet" type="text" placeholder="Nom complet" required
              disabled={isSubmitting}
              className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-kongo-red/20 focus:border-kongo-red transition-all disabled:opacity-50"
              value={formData.nomComplet} onChange={handleTextChange} />
          </div>

          <div className="relative">
            <Mail className="absolute left-3 top-3.5 text-gray-400" size={18} />
            <input name="email" type="email" placeholder="Email" required
              disabled={isSubmitting}
              className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-kongo-red/20 focus:border-kongo-red transition-all disabled:opacity-50"
              value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value.trim()})} />
          </div>

          <div className="relative">
            <Phone className="absolute left-3 top-3.5 text-gray-400" size={18} />
            <input name="telephone" type="tel" placeholder="Téléphone" required
              disabled={isSubmitting}
              className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-kongo-red/20 focus:border-kongo-red transition-all disabled:opacity-50"
              value={formData.telephone} onChange={(e) => setFormData({...formData, telephone: e.target.value})} />
          </div>

          <div className="relative">
            <MapPin className="absolute left-3 top-3.5 text-gray-400" size={18} />
            <input name="adresseDefaut" type="text" placeholder="Adresse (Facultatif)"
              disabled={isSubmitting}
              className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-kongo-red/20 focus:border-kongo-red transition-all disabled:opacity-50"
              value={formData.adresseDefaut} onChange={handleTextChange} />
          </div>

          {/* Mot de passe */}
          <div className="relative">
            <ShieldCheck className="absolute left-3 top-3.5 text-gray-400" size={18} />
            <input name="motDePasse" type={showPassword ? "text" : "password"} placeholder="Mot de passe" required
              disabled={isSubmitting}
              className="w-full pl-10 pr-12 py-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-kongo-red/20 focus:border-kongo-red transition-all disabled:opacity-50"
              value={formData.motDePasse} onChange={(e) => setFormData({...formData, motDePasse: e.target.value})} />
            <button type="button" className="absolute right-3 top-3.5 text-gray-400" onClick={() => setShowPassword(!showPassword)}>
              {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>

          {/* Strength Meter */}
          {formData.motDePasse && (
            <div className="px-1">
              <div className="h-1.5 w-full bg-gray-100 rounded-full overflow-hidden">
                <div className={`h-full transition-all duration-500 ${getStrengthDetails().color} ${getStrengthDetails().width}`}></div>
              </div>
              <span className="text-[10px] uppercase font-bold text-gray-400">Sécurité : {getStrengthDetails().label}</span>
            </div>
          )}

          {/* Confirmation */}
          <div className="relative">
            <ShieldCheck className="absolute left-3 top-3.5 text-gray-400" size={18} />
            <input name="confirmPassword" type={showConfirmPassword ? "text" : "password"} placeholder="Confirmer mot de passe" required
              disabled={isSubmitting}
              className={`w-full pl-10 pr-12 py-3 bg-gray-50 border rounded-xl outline-none transition-all disabled:opacity-50 \${formData.confirmPassword ? (isMatch ? 'border-green-500' : 'border-red-500') : 'border-gray-200'}`}
              value={formData.confirmPassword} onChange={(e) => setFormData({...formData, confirmPassword: e.target.value})} />
            <div className="absolute right-3 top-3.5 flex items-center space-x-1">
              {formData.confirmPassword && (isMatch ? <CheckCircle2 size={18} className="text-green-500" /> : <XCircle size={18} className="text-red-500" />)}
              <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)}>{showConfirmPassword ? <EyeOff size={18}/> : <Eye size={18}/>}</button>
            </div>
          </div>
        </div>

        {/* BOUTON AVEC ANIMATION DE CHARGEMENT */}
        <button 
          type="submit" 
          disabled={isFormInvalid || isSubmitting}
          className={`w-full py-4 rounded-2xl font-bold shadow-lg transition-all transform active:scale-95 flex items-center justify-center space-x-2 mt-2
            ${(isFormInvalid || isSubmitting) 
              ? 'bg-gray-300 cursor-not-allowed text-gray-500 shadow-none' 
              : 'bg-kongo-red text-white hover:bg-red-700 hover:-translate-y-1'}`}
        >
          {isSubmitting ? (
            <>
              <Loader2 className="animate-spin" size={20} />
              <span>INSCRIPTION EN COURS...</span>
            </>
          ) : (
            <span>{isFormInvalid ? 'VÉRIFIER LES CHAMPS' : "S'INSCRIRE"}</span>
          )}
        </button>

        <p className="text-center text-sm text-gray-500 mt-4">
          Déjà membre ? <a href="/login" className="text-kongo-red font-bold hover:underline">Connexion</a>
        </p>
      </form>
    </div>
  );
};

export default Register;