import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import * as Icons from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const Footer = () => {
  const { t } = useTranslation();
  const { user } = useAuth();

  // Sécurité icônes
  const FacebookIcon = Icons.Facebook || Icons.Globe; 
  const InstagramIcon = Icons.Instagram || Icons.Globe;

  return (
    <footer className="bg-[#0a0a0a] text-white pt-10 pb-6 border-t border-white/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          
          {/* 1. BRANDING (Plus compact) */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full border border-kongo-red overflow-hidden bg-white">
                <img src="/logo.png" alt="Logo" className="w-full h-full object-cover" />
              </div>
              <h2 className="text-xl font-black tracking-tighter">
                <span className="text-kongo-red">Kongo</span>Market
              </h2>
            </div>
            <p className="text-gray-400 text-xs leading-relaxed max-w-xs">
              {t('footer.description')}
            </p>
            <div className="flex gap-3">
              <a href="#" className="p-1.5 bg-white/5 rounded-full hover:bg-kongo-red transition-colors">
                <FacebookIcon size={16} className="text-gray-400 hover:text-white" />
              </a>
              <a href="#" className="p-1.5 bg-white/5 rounded-full hover:bg-kongo-red transition-colors">
                <InstagramIcon size={16} className="text-gray-400 hover:text-white" />
              </a>
            </div>
          </div>

          {/* 2. LIENS (Espacement réduit) */}
          <div>
            <h3 className="text-[10px] font-black uppercase tracking-widest text-kongo-red mb-3">Liens</h3>
            <ul className="space-y-2">
              <li>
                <Link to="/shop" className="text-gray-400 hover:text-white text-sm transition-colors flex items-center gap-2">
                  <Icons.ChevronRight size={12} className="text-kongo-red" />
                  {t('nav.shop')}
                </Link>
              </li>
              {!user && (
                <li>
                  <Link to="/login" className="text-gray-400 hover:text-white text-sm transition-colors flex items-center gap-2">
                    <Icons.ChevronRight size={12} className="text-kongo-red" />
                    {t('nav.login')}
                  </Link>
                </li>
              )}
            </ul>
          </div>

          {/* 3. CONTACT (Plus serré) */}
          <div>
            <h3 className="text-[10px] font-black uppercase tracking-widest text-kongo-red mb-3">Contact</h3>
            <ul className="space-y-2">
              <li className="flex items-center gap-2 text-gray-400 text-xs">
                <Icons.MapPin size={14} className="text-kongo-red" />
                <span>Kinshasa, RD Congo</span>
              </li>
              <li className="flex items-center gap-2 text-gray-400 text-xs">
                <Icons.Mail size={14} className="text-kongo-red" />
                <span>contact@kongomarket.com</span>
              </li>
            </ul>
          </div>

          {/* 4. NEWSLETTER (Plus petit) */}
          <div>
            <h3 className="text-[10px] font-black uppercase tracking-widest text-kongo-red mb-3">Newsletter</h3>
            <div className="relative max-w-[200px]">
              <input 
                type="email" 
                placeholder="Email" 
                className="w-full bg-white/5 border border-white/10 rounded-lg py-2 px-3 text-xs outline-none focus:border-kongo-red" 
              />
              <button className="absolute right-1 top-1/2 -translate-y-1/2 bg-kongo-red p-1.5 rounded-md">
                <Icons.Send size={12} />
              </button>
            </div>
          </div>
        </div>

        {/* COPYRIGHT (Marge réduite) */}
        <div className="mt-8 pt-4 border-t border-white/5 flex justify-between items-center">
          <p className="text-gray-500 text-[9px] uppercase tracking-[0.2em]">
            © {new Date().getFullYear()} KongoMarket
          </p>
          <div className="flex gap-4 text-[9px] uppercase font-bold text-gray-600">
            <Link to="/terms" className="hover:text-white">Terms</Link>
            <Link to="/privacy" className="hover:text-white">Privacy</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;