import React, { useState, useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useLocation } from 'react-router-dom';
import { 
  ShoppingCart, LayoutDashboard, Package, 
  Store, Menu, X, LogOut, ChevronDown, Globe, Check, ShoppingBag
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';

const Navbar = () => {
  const { t, i18n } = useTranslation();
  const { user, logout } = useAuth();
  const { cartCount } = useCart();
  const location = useLocation();
  
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isLangOpen, setIsLangOpen] = useState(false);
  const langRef = useRef(null);

  const languages = [
    { code: 'fr', label: 'Français' },
    { code: 'en', label: 'English' },
    { code: 'ln', label: 'Lingala' }
  ];

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (langRef.current && !langRef.current.contains(e.target)) setIsLangOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    setIsMenuOpen(false);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [location]);

  const changeLanguage = (lng) => {
    i18n.changeLanguage(lng);
    setIsLangOpen(false);
  };

  return (
    <nav className="bg-kongo-dark/95 backdrop-blur-md text-white shadow-2xl sticky top-0 z-[100] border-b border-white/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-20 items-center">
          
          {/* 1. LOGO */}
          <Link to="/shop" className="flex items-center gap-3 group">
            <div className="w-11 h-11 rounded-full border-2 border-kongo-red overflow-hidden bg-white shadow-lg group-hover:scale-105 transition-transform">
              <img src="/logo.png" alt="Logo" className="w-full h-full object-cover" />
            </div>
            <span className="text-2xl font-black tracking-tighter">
              <span className="text-kongo-red">Kongo</span>Market
            </span>
          </Link>

          {/* 2. NAVIGATION CENTRALE */}
          <div className="hidden md:flex items-center bg-white/5 rounded-2xl p-1 border border-white/10">
            <Link 
              to="/shop" 
              className={`flex items-center gap-2 px-6 py-2 rounded-xl transition-all ${location.pathname === '/shop' ? 'bg-kongo-red text-white shadow-lg' : 'hover:bg-white/5 text-gray-300'}`}
            >
              <ShoppingBag size={18} />
              <span className="font-bold text-sm uppercase tracking-wide">{t('nav.shop')}</span>
            </Link>

            {/* Menu MES COMMANDES - AJOUTÉ ICI (Visible pour tout utilisateur connecté) */}
            {user && (
              <Link 
                to="/orders" 
                className={`flex items-center gap-2 px-6 py-2 rounded-xl transition-all ${location.pathname === '/orders' ? 'bg-white/10 text-white border border-white/10 shadow-lg' : 'hover:bg-white/5 text-gray-300'}`}
              >
                <Package size={18} className={location.pathname === '/orders' ? 'text-kongo-red' : ''} />
                <span className="font-bold text-sm uppercase tracking-wide">Mes Commandes</span>
              </Link>
            )}

            {/* Menu ADMIN */}
            {user?.role === 'ADMIN' && (
              <Link to="/admin/dashboard" className={`flex items-center gap-2 px-6 py-2 rounded-xl transition-all ${location.pathname.startsWith('/admin') ? 'text-kongo-red font-black' : 'text-gray-300 hover:text-white'} text-sm font-bold uppercase`}>
                <LayoutDashboard size={18} /> Admin
              </Link>
            )}

            {/* Menu VENDEUR */}
            {user?.role === 'VENDEUR' && (
              <Link to="/vendor/dashboard" className={`flex items-center gap-2 px-6 py-2 rounded-xl transition-all ${location.pathname.startsWith('/vendor') ? 'text-kongo-red font-black' : 'text-gray-300 hover:text-white'} text-sm font-bold uppercase`}>
                <Store size={18} /> Vendeur
              </Link>
            )}
          </div>

          {/* 3. ACTIONS DROITE */}
          <div className="flex items-center space-x-3">
            {/* SELECTEUR DE LANGUE */}
            <div className="relative hidden sm:block" ref={langRef}>
              <button 
                onClick={() => setIsLangOpen(!isLangOpen)}
                className="flex items-center gap-2 bg-white/5 hover:bg-white/10 px-4 py-2 rounded-full border border-white/10 transition-all"
              >
                <Globe size={16} className="text-kongo-red" />
                <span className="text-xs font-black uppercase">{i18n.language.substring(0, 2)}</span>
                <ChevronDown size={14} className={`transition-transform duration-300 ${isLangOpen ? 'rotate-180' : ''}`} />
              </button>

              {isLangOpen && (
                <div className="absolute right-0 mt-3 w-44 bg-[#1a1a1a] border border-white/10 rounded-2xl shadow-2xl py-2 animate-in fade-in zoom-in duration-200">
                  {languages.map((lang) => (
                    <button
                      key={lang.code}
                      onClick={() => changeLanguage(lang.code)}
                      className="w-full flex items-center justify-between px-4 py-3 text-sm hover:bg-kongo-red/20 transition-colors"
                    >
                      <span className={i18n.language === lang.code ? 'text-kongo-red font-bold' : 'text-gray-400'}>{lang.label}</span>
                      {i18n.language === lang.code && <Check size={14} className="text-kongo-red" />}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* PANIER */}
            <Link to="/cart" className="relative p-3 bg-white/5 hover:bg-kongo-red/10 rounded-full border border-white/10 transition-all group">
              <ShoppingCart size={22} className="group-hover:text-kongo-red transition-colors" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-kongo-red text-white text-[10px] font-black h-5 w-5 flex items-center justify-center rounded-full ring-4 ring-kongo-dark">
                  {cartCount}
                </span>
              )}
            </Link>

            {/* PROFIL / LOGIN */}
            <div className="hidden md:block">
              {user ? (
                <div className="flex items-center gap-2 bg-white/5 p-1 pr-3 rounded-full border border-white/10">
                  <div className="w-8 h-8 rounded-full bg-kongo-red flex items-center justify-center font-black text-xs shadow-inner uppercase">
                    {user.nomComplet.charAt(0)}
                  </div>
                  <button onClick={logout} title="Déconnexion" className="p-1.5 hover:text-kongo-red transition-colors">
                    <LogOut size={18} />
                  </button>
                </div>
              ) : (
                <Link to="/login" className="bg-white text-kongo-dark px-6 py-2.5 rounded-full font-black text-xs uppercase hover:bg-kongo-red hover:text-white transition-all shadow-xl">
                  {t('nav.login')}
                </Link>
              )}
            </div>

            {/* MOBILE TOGGLE */}
            <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="md:hidden p-2.5 bg-white/5 rounded-xl border border-white/10">
              {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* MOBILE MENU */}
      <div className={`md:hidden fixed inset-x-0 top-20 bg-kongo-dark/98 backdrop-blur-2xl border-b border-white/10 transition-all duration-300 ease-in-out overflow-hidden ${isMenuOpen ? 'max-h-[80vh] opacity-100' : 'max-h-0 opacity-0'}`}>
        <div className="p-6 space-y-4">
          <Link to="/shop" className="flex items-center gap-3 text-lg font-bold p-4 bg-white/5 rounded-2xl">
            <ShoppingBag className="text-kongo-red" /> {t('nav.shop')}
          </Link>
          
          {/* Menu Mes Commandes Mobile */}
          {user && (
            <Link to="/orders" className="flex items-center gap-3 text-lg font-bold p-4 bg-white/5 rounded-2xl">
              <Package className="text-kongo-red" /> Mes Commandes
            </Link>
          )}

          {/* Menu Vendeur Mobile */}
          {user?.role === 'VENDEUR' && (
            <Link to="/vendor/dashboard" className="flex items-center gap-3 text-lg font-bold p-4 bg-white/5 rounded-2xl">
              <Store className="text-kongo-red" /> Espace Vendeur
            </Link>
          )}

          {/* Menu Admin Mobile */}
          {user?.role === 'ADMIN' && (
            <Link to="/admin/dashboard" className="flex items-center gap-3 text-lg font-bold p-4 bg-white/5 rounded-2xl">
              <LayoutDashboard className="text-kongo-red" /> Administration
            </Link>
          )}
          
          <div className="grid grid-cols-3 gap-2 pt-4">
            {languages.map(l => (
              <button key={l.code} onClick={() => changeLanguage(l.code)} className={`p-3 rounded-xl text-xs font-black uppercase ${i18n.language === l.code ? 'bg-kongo-red' : 'bg-white/5'}`}>{l.code}</button>
            ))}
          </div>

          {user ? (
            <button onClick={logout} className="w-full flex items-center justify-center gap-2 bg-red-500/10 text-red-500 p-4 rounded-2xl font-bold mt-4">
              <LogOut size={20} /> Déconnexion
            </button>
          ) : (
            <Link to="/login" className="block w-full text-center bg-kongo-red p-4 rounded-2xl font-bold shadow-lg shadow-red-900/40 uppercase text-sm tracking-widest mt-4">
              {t('nav.login')}
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;