import React, { useState, useEffect } from 'react';
import api from '../../api/axios';
import { X, Upload, Package, DollarSign, Layers, Info, AlignLeft, Trash2, Loader2, Scale, CheckCircle2 } from 'lucide-react';
import { toast } from 'react-hot-toast';

const AddProductModal = ({ isOpen, onClose, onRefresh }) => {
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState([]);
  const [units, setUnits] = useState([]); // Nouveau : Liste des unités
  const [previewUrl, setPreviewUrl] = useState(null);

  const [formData, setFormData] = useState({
    nom: '',
    description: '',
    prix: '',
    stock: 0,
    categorie: '',
    quantifiable: true, // Nouveau
    unitSymbol: '',     // Nouveau
    estActif: true,     // Nouveau
    image: null
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        // On récupère les catégories et les unités en parallèle
        const [resCat, resUnits] = await Promise.all([
          api.get('products/categories'), // Ajusté selon vos routes standards
          api.get('vendor/products/units')       // La nouvelle route pour les unités
        ]);
        setCategories(resCat.data);
        setUnits(resUnits.data);
      } catch (err) {
        toast.error("Impossible de charger les formulaires");
      }
    };
    if (isOpen) fetchData();
  }, [isOpen]);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFormData({ ...formData, image: file });
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const data = new FormData();
    const productDTO = {
      nom: formData.nom,
      description: formData.description,
      prix: parseFloat(formData.prix),
      stock: formData.quantifiable ? parseInt(formData.stock) : 0,
      categorie: formData.categorie,
      quantifiable: formData.quantifiable,
      unit: formData.unit,
    };

    data.append('product', new Blob([JSON.stringify(productDTO)], {
      type: 'application/json'
    }));
    
    if (formData.image) {
      data.append('image', formData.image);
    }

    try {
      await api.post('/vendor/products', data, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      toast.success("Produit mis en vente !");
      onRefresh();
      onClose();
      // Reset complet
      setFormData({ 
        nom: '', description: '', prix: '', stock: 0, 
        categorie: '', quantifiable: true, unitSymbol: '', 
        estActif: true, image: null 
      });
      setPreviewUrl(null);
    } catch (error) {
      const msg = error.response?.data || "Erreur lors de l'ajout";
      toast.error(typeof msg === 'string' ? msg : "Erreur serveur");
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-white rounded-[3rem] w-full max-w-2xl overflow-hidden shadow-2xl animate-in fade-in zoom-in duration-300 border border-white/20">
        
        {/* Header */}
        <div className="flex justify-between items-center p-8 bg-gray-50/50 border-b border-gray-100">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl border-2 border-kongo-red p-1 bg-white shadow-sm flex items-center justify-center overflow-hidden">
              <img src="/logo.png" alt="Logo" className="w-full h-full object-contain" />
            </div>
            <div>
              <h2 className="text-2xl font-black text-gray-900 leading-tight">Nouveau Produit</h2>
              <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Espace Vendeur</p>
            </div>
          </div>
          <button onClick={onClose} className="p-3 hover:bg-red-50 hover:text-red-500 rounded-full transition-all text-gray-400">
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-6 max-h-[75vh] overflow-y-auto custom-scrollbar">
          
          {/* Upload Image */}
          <div className={`relative group border-2 border-dashed rounded-[2rem] transition-all duration-300 flex flex-col items-center justify-center overflow-hidden ${previewUrl ? 'border-kongo-red' : 'border-gray-200 bg-gray-50 hover:border-kongo-red/50'}`}>
            {previewUrl ? (
              <div className="relative w-full h-56 bg-white">
                <img src={previewUrl} alt="Preview" className="w-full h-full object-contain" />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <button type="button" onClick={() => {setPreviewUrl(null); setFormData({...formData, image: null})}} className="bg-white text-red-500 px-4 py-2 rounded-xl font-bold flex items-center gap-2 shadow-xl hover:scale-105 transition-transform">
                    <Trash2 size={18} /> Remplacer
                  </button>
                </div>
              </div>
            ) : (
              <label className="w-full py-12 flex flex-col items-center cursor-pointer">
                <div className="w-16 h-16 bg-white rounded-2xl shadow-sm flex items-center justify-center text-kongo-red mb-4 group-hover:scale-110 transition-transform">
                  <Upload size={32} />
                </div>
                <span className="text-sm font-black text-gray-900">Uploader la photo du produit</span>
                <input type="file" className="hidden" accept="image/*" onChange={handleFileChange} required />
              </label>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Nom */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-black uppercase text-gray-400 ml-4 tracking-widest">Nom</label>
              <div className="relative group">
                <input type="text" required className="w-full bg-gray-50 border border-gray-100 rounded-2xl p-4 pl-12 focus:ring-2 focus:ring-kongo-red focus:bg-white outline-none font-bold transition-all" value={formData.nom} onChange={(e) => setFormData({...formData, nom: e.target.value})} />
                <Package className="absolute left-4 top-4 text-gray-300 group-focus-within:text-kongo-red" size={20} />
              </div>
            </div>

            {/* Catégorie */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-black uppercase text-gray-400 ml-4 tracking-widest">Catégorie</label>
              <div className="relative group">
                <select required className="w-full bg-gray-50 border border-gray-100 rounded-2xl p-4 pl-12 focus:ring-2 focus:ring-kongo-red focus:bg-white outline-none font-bold appearance-none" value={formData.categorie} onChange={(e) => setFormData({...formData, categorie: e.target.value})}>
                  <option value="">Choisir...</option>
                  {categories.map(cat => <option key={cat.id} value={cat.nom}>{cat.nom}</option>)}
                </select>
                <Layers className="absolute left-4 top-4 text-gray-300 group-focus-within:text-kongo-red" size={20} />
              </div>
            </div>

            {/* Unité (Nouveau) */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-black uppercase text-gray-400 ml-4 tracking-widest">Unité de mesure</label>
              <div className="relative group">
                <select required className="w-full bg-gray-50 border border-gray-100 rounded-2xl p-4 pl-12 focus:ring-2 focus:ring-kongo-red focus:bg-white outline-none font-bold appearance-none" value={formData.unit} onChange={(e) => setFormData({...formData, unit: e.target.value})}>
                  <option value="">Choisir l'unité...</option>
                  {units.map(u => <option key={u.id} value={u.nom}>{u.nom} ({u.symbole})</option>)}
                </select>
                <Scale className="absolute left-4 top-4 text-gray-300 group-focus-within:text-kongo-red" size={20} />
              </div>
            </div>

            {/* Prix */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-black uppercase text-gray-400 ml-4 tracking-widest">Prix ($)</label>
              <div className="relative group">
                <input type="number" required step="0.01" className="w-full bg-gray-50 border border-gray-100 rounded-2xl p-4 pl-12 focus:ring-2 focus:ring-kongo-red focus:bg-white outline-none font-bold" value={formData.prix} onChange={(e) => setFormData({...formData, prix: e.target.value})} />
                <DollarSign className="absolute left-4 top-4 text-gray-300 group-focus-within:text-kongo-red" size={20} />
              </div>
            </div>
          </div>

          {/* Options de Gestion (Nouveau) */}
          <div className="grid grid-cols-2 gap-4 p-4 bg-gray-50 rounded-3xl border border-gray-100">
            <label className="flex items-center gap-3 cursor-pointer">
              <input type="checkbox" className="w-5 h-5 accent-kongo-red" checked={formData.quantifiable} onChange={(e) => setFormData({...formData, quantifiable: e.target.checked})} />
              <span className="text-xs font-black text-gray-700 uppercase">Gérer le stock</span>
            </label>
          </div>

          {/* Stock (Conditionnel) */}
          {formData.quantifiable && (
            <div className="space-y-1.5 animate-in slide-in-from-top-2 duration-300">
              <label className="text-[10px] font-black uppercase text-gray-400 ml-4 tracking-widest">Quantité en stock</label>
              <div className="relative group">
                <input type="number" required={formData.quantifiable} className="w-full bg-gray-50 border border-gray-100 rounded-2xl p-4 pl-12 focus:ring-2 focus:ring-kongo-red focus:bg-white outline-none font-bold" value={formData.stock} onChange={(e) => setFormData({...formData, stock: e.target.value})} />
                <Info className="absolute left-4 top-4 text-gray-300 group-focus-within:text-kongo-red" size={20} />
              </div>
            </div>
          )}

          {/* Description */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-black uppercase text-gray-400 ml-4 tracking-widest">Description</label>
            <div className="relative group">
              <textarea required rows="3" className="w-full bg-gray-50 border border-gray-100 rounded-2xl p-4 pl-12 focus:ring-2 focus:ring-kongo-red focus:bg-white outline-none font-medium" value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})}></textarea>
              <AlignLeft className="absolute left-4 top-4 text-gray-300 group-focus-within:text-kongo-red" size={20} />
            </div>
          </div>

          <button type="submit" disabled={loading} className={`w-full py-5 rounded-[1.5rem] font-black text-white text-lg shadow-2xl transition-all active:scale-[0.97] flex items-center justify-center gap-3 ${loading ? 'bg-gray-400' : 'bg-kongo-dark hover:bg-kongo-red'}`}>
            {loading ? <Loader2 className="animate-spin" /> : 'Mettre en vente'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default AddProductModal;