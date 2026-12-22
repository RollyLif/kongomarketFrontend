import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Home, ArrowLeft, Search } from 'lucide-react';

const NotFound = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-white flex items-center justify-center p-6 font-sans">
      <div className="max-w-2xl w-full text-center">
        
        {/* LOGO OFFICIEL DEPUIS /PUBLIC */}
        <div className="flex flex-col items-center mb-12">
          <img 
            src="/logo.png" 
            alt="KongoMarket Logo" 
            className="w-30 h-30 object-contain mb-4 drop-shadow-sm rounded-full border-2 border-kongo-red animate-bounce"
          />
          <h1 className="text-3xl font-black text-gray-900 tracking-tighter">
            Kongo<span className="text-kongo-red">Market</span>
          </h1>
        </div>

        {/* ILLUSTRATION VISUELLE 404 */}
        <div className="relative mb-10">
          <span className="text-[150px] sm:text-[200px] font-black text-gray-300 leading-none select-none">
            404
          </span>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <div className="bg-white p-6 rounded-[2.5rem] shadow-2xl shadow-blue-100 border border-gray-50 inline-block transform -rotate-3">
               <Search size={48} className="text-blue-600 animate-pulse" />
            </div>
          </div>
        </div>

        {/* TEXTE DE NAVIGATION */}
        <div className="space-y-4 mb-12 px-4">
          <h2 className="text-3xl font-black text-gray-900">Chemin introuvable</h2>
          <p className="text-gray-500 max-w-sm mx-auto leading-relaxed font-medium">
            Même les meilleurs explorateurs se perdent parfois sur <span className="text-kongo-red font-bold">KongoMarket</span>. 
            Laissez-nous vous ramener à bon port.
          </p>
        </div>

        {/* ACTIONS */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <button 
            onClick={() => navigate(-1)}
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-10 py-4 bg-gray-50 text-gray-700 font-bold rounded-2xl hover:bg-gray-100 transition-all active:scale-95"
          >
            <ArrowLeft size={18} /> Retour
          </button>
          
          <button 
            onClick={() => navigate('/')}
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-10 py-4 bg-blue-600 text-white font-bold rounded-2xl hover:bg-blue-700 transition-all shadow-lg shadow-blue-200 active:scale-95"
          >
            <Home size={18} /> Accueil
          </button>
        </div>
      </div>
    </div>
  );
};

export default NotFound;