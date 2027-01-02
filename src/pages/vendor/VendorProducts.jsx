import React, { useEffect, useState } from 'react';
import api from '../../api/axios';
import { 
  Plus, Package, Edit3, Trash2, TrendingUp, 
  ArrowLeft, Loader2, Layers, DollarSign, 
  Eye, EyeOff, X, Settings2
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import AddProductModal from './AddProductModal';

const VendorProducts = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const navigate = useNavigate();

  const [selectedProduct, setSelectedProduct] = useState(null);
  const [isStockModalOpen, setIsStockModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  const fetchProducts = async () => {
    try {
      const res = await api.get('/vendor/products');
      setProducts(res.data);
    } catch (err) {
      toast.error("Erreur de chargement");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchProducts(); }, []);

  const handleAddStock = async (id, quantity) => {
    try {
      const res = await api.patch(`/vendor/products/${id}/stock?quantity=${quantity}`);
      setProducts(products.map(p => p.id === id ? res.data : p));
      toast.success(`Stock mis à jour (+${quantity})`);
      setIsStockModalOpen(false);
    } catch (err) {
      toast.error("Erreur d'approvisionnement");
    }
  };

  const handleQuickUpdate = async (id, updateData) => {
    try {
      // Sécurité : S'assurer que le prix est bien un nombre pour éviter la 400
      const payload = {
        ...updateData,
        prix: parseFloat(updateData.prix)
      };

      await api.patch(`/vendor/products/${id}/quick-update`, payload);
      fetchProducts();
      toast.success("Produit mis à jour");
      setIsEditModalOpen(false);
    } catch (err) {
      // Afficher le message d'erreur du backend si disponible
      const errorMsg = err.response?.data || "Erreur lors de la modification";
      toast.error(typeof errorMsg === 'string' ? errorMsg : "Données invalides (400)");
      console.error("Détails erreur 400:", err.response?.data);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Supprimer ce produit définitivement ?")) {
      try {
        await api.delete(`/vendor/products/${id}`);
        setProducts(products.filter(p => p.id !== id));
        toast.success("Produit supprimé");
      } catch (err) {
        toast.error("Erreur de suppression");
      }
    }
  };

  if (loading) return (
    <div className="flex flex-col items-center justify-center h-screen gap-4">
      <Loader2 className="animate-spin text-kongo-red" size={40} />
      <p className="font-black text-gray-400 uppercase tracking-widest text-xs text-center">Synchronisation de l'inventaire...</p>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto py-10 px-4 animate-in fade-in duration-500">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-10">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate('/vendor/dashboard')} className="p-3 bg-white shadow-sm border border-gray-100 rounded-2xl hover:bg-gray-50 transition-all">
            <ArrowLeft size={20} />
          </button>
          <div>
            <h1 className="text-3xl font-black text-gray-900">Catalogue</h1>
            <p className="text-gray-500 font-bold text-sm">{products.length} articles</p>
          </div>
        </div>
        <button onClick={() => setIsAddModalOpen(true)} className="bg-kongo-dark text-white px-8 py-4 rounded-[1.5rem] flex items-center gap-3 font-black shadow-xl hover:bg-kongo-red transition-all w-full md:w-auto justify-center">
          <Plus size={20} /> Mettre en vente
        </button>
      </div>

      {/* Table */}
      <div className="bg-white rounded-[2.5rem] shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50/50 border-b border-gray-100">
                <th className="p-6 text-[10px] font-black text-gray-400 uppercase tracking-widest">Article</th>
                <th className="p-6 text-[10px] font-black text-gray-400 uppercase tracking-widest">Prix</th>
                <th className="p-6 text-[10px] font-black text-gray-400 uppercase tracking-widest">Stock</th>
                <th className="p-6 text-[10px] font-black text-gray-400 uppercase tracking-widest text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {products.map(product => (
                <tr key={product.id} className="hover:bg-gray-50/80 transition-colors">
                  <td className="p-6">
                    <div className="flex items-center gap-4">
                      <img src={product.imageUrl} alt="" className="w-12 h-12 rounded-xl object-cover border border-gray-100" />
                      <span className="font-black text-gray-900 truncate max-w-[180px]">{product.nom}</span>
                    </div>
                  </td>
                  <td className="p-6 font-black text-kongo-dark">{product.prix} $</td>
                  <td className="p-6">
                    <span className="px-3 py-1 rounded-full text-[10px] font-black bg-green-50 text-green-600">
                      {product.quantifiable ? `${product.stock} ${product.unit?.nom || 'unité'}` : 'disponible'}
                    </span>
                  </td>
                  <td className="p-6">
                    <div className="flex justify-end gap-2">
                      <button 
                        onClick={() => { 
                          if (product.quantifiable) {
                            setSelectedProduct(product); 
                            setIsStockModalOpen(true); 
                          }
                        }} 
                        disabled={!product.quantifiable}
                        title={!product.quantifiable ? "Action impossible : Produit non quantifiable" : "Approvisionner"}
                        className={`p-2.5 rounded-xl transition-all ${
                          product.quantifiable 
                            ? "bg-gray-50 text-gray-600 hover:bg-kongo-red hover:text-white" 
                            : "bg-gray-100 text-gray-300 cursor-not-allowed opacity-50"
                        }`}
                      >
                        <TrendingUp size={16} />
                      </button>
                      <button onClick={() => { setSelectedProduct(product); setIsEditModalOpen(true); }} className="p-2.5 bg-gray-50 text-gray-600 hover:bg-kongo-dark hover:text-white rounded-xl transition-all"><Edit3 size={16} /></button>
                      <button onClick={() => handleDelete(product.id)} disabled={true} className="p-2.5 bg-gray-50 text-gray-400 hover:bg-red-50 hover:text-red-600 rounded-xl transition-all"><Trash2 size={16} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <AddProductModal isOpen={isAddModalOpen} onClose={() => setIsAddModalOpen(false)} onRefresh={fetchProducts} />

      {isStockModalOpen && (
        <StockActionModal product={selectedProduct} onClose={() => setIsStockModalOpen(false)} onConfirm={handleAddStock} />
      )}

      {isEditModalOpen && (
        <QuickUpdateModal product={selectedProduct} onClose={() => setIsEditModalOpen(false)} onConfirm={handleQuickUpdate} />
      )}
    </div>
  );
};

// --- MODALE STOCK ---
const StockActionModal = ({ product, onClose, onConfirm }) => {
  const [qty, setQty] = useState(1);
  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-kongo-dark/60 backdrop-blur-sm">
      <div className="bg-white rounded-[2rem] p-8 w-full max-w-sm shadow-2xl animate-in zoom-in duration-200">
        <h3 className="text-xl font-black mb-1">Approvisionner</h3>
        <p className="text-gray-500 text-xs mb-6 break-words">Ajouter du stock pour : <span className="text-kongo-red font-bold">{product.nom}</span></p>
        <div className="flex items-center gap-4 mb-8 bg-gray-50 p-4 rounded-2xl border border-gray-100">
          <input type="number" min="1" className="w-full bg-transparent border-none p-0 text-3xl font-black focus:ring-0 text-center" value={qty} onChange={(e) => setQty(parseInt(e.target.value) || 0)} />
          <span className="font-black text-gray-400 uppercase text-[10px] tracking-widest">{product.unit?.nom || 'Unités'}</span>
        </div>
        <div className="flex gap-3">
          <button onClick={onClose} className="flex-1 py-4 font-bold text-gray-400 hover:bg-gray-50 rounded-2xl transition-colors">Annuler</button>
          <button onClick={() => onConfirm(product.id, qty)} className="flex-1 py-4 bg-kongo-red text-white font-black rounded-2xl shadow-lg shadow-red-100">Confirmer</button>
        </div>
      </div>
    </div>
  );
};

// --- MODALE QUICK UPDATE ---
const QuickUpdateModal = ({ product, onClose, onConfirm }) => {
  const [data, setData] = useState({
    nom: product.nom || '',
    description: product.description || '',
    prix: product.prix || 0,
    isActif: product.estActif ?? true,
    categoryName: product.category?.nom || '',
    // CORRECTION ICI : Extraire le nom si c'est un objet
    isQuantifiable: product.quantifiable ?? false,
    unit: typeof product.unit === 'object' ? product.unit?.nom : (product.unit || '')
  });


  const [categories, setCategories] = useState([]);
  const [units, setUnits] = useState([]);
  const [loadingOptions, setLoadingOptions] = useState(true);

  useEffect(() => {
    const loadOptions = async () => {
      try {
        const [catRes, unitRes] = await Promise.all([
          api.get('/products/categories'),
          api.get('/vendor/products/units')
        ]);
        setCategories(catRes.data);
        setUnits(unitRes.data);
      } catch (err) {
        console.error("Erreur options", err);
      } finally {
        setLoadingOptions(false);
      }
    };
    loadOptions();
  }, []);

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-kongo-dark/60 backdrop-blur-sm">
      <div className="bg-white rounded-[2.5rem] w-full max-w-md shadow-2xl animate-in zoom-in duration-200 overflow-hidden flex flex-col max-h-[90vh]">
        
        <div className="p-8 pb-4 flex justify-between items-center border-b border-gray-50">
          <div>
            <h3 className="text-xl font-black text-gray-900">Édition rapide</h3>
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">ID: {product.id.substring(0,8)}</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-red-50 text-gray-400 hover:text-red-500 rounded-xl transition-colors"><X size={20}/></button>
        </div>

        <div className="p-8 pt-6 space-y-6 overflow-y-auto flex-1">
          <div>
            <label className="text-[10px] font-black uppercase text-gray-400 ml-2 tracking-widest">Nom</label>
            <input type="text" className="w-full mt-1 bg-gray-50 border-none rounded-2xl p-4 font-bold focus:ring-2 focus:ring-kongo-dark outline-none" value={data.nom} onChange={(e) => setData({...data, nom: e.target.value})} />
          </div>

          <div>
            <label className="text-[10px] font-black uppercase text-gray-400 ml-2 tracking-widest">Description</label>
            <textarea rows="3" className="w-full mt-1 bg-gray-50 border-none rounded-2xl p-4 font-medium text-sm focus:ring-2 focus:ring-kongo-dark outline-none resize-none" value={data.description} onChange={(e) => setData({...data, description: e.target.value})} />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-[10px] font-black uppercase text-gray-400 ml-2 tracking-widest">Prix ($)</label>
              <div className="relative mt-1">
                <input type="number" step="0.01" className="w-full bg-gray-50 border-none rounded-2xl p-4 pl-10 font-black focus:ring-2 focus:ring-kongo-dark outline-none" value={data.prix} onChange={(e) => setData({...data, prix: e.target.value})} />
                <DollarSign className="absolute left-3 top-4 text-gray-300" size={18}/>
              </div>
            </div>

            <div>
              <label className="text-[10px] font-black uppercase text-gray-400 ml-2 tracking-widest">Catégorie</label>
              <select className="w-full mt-1 bg-gray-50 border-none rounded-2xl p-4 font-bold focus:ring-2 focus:ring-kongo-dark outline-none appearance-none" value={data.categoryName || ""} onChange={(e) => setData({...data, categoryName: e.target.value})}>
                <option value="">Général</option>
                {categories && categories.map(c => <option key={c.id} value={c.nom}>{c.nom}</option>)}
              </select>
            </div>
          </div>

          <div className="p-5 bg-gray-50 rounded-[2rem] space-y-4 border border-gray-100">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-white rounded-lg shadow-sm text-kongo-dark"><Settings2 size={16}/></div>
                <p className="text-xs font-black uppercase tracking-tighter">Stock physique</p>
              </div>
              <button onClick={() => setData({...data, isQuantifiable: !data.isQuantifiable})} className={`w-10 h-5 rounded-full transition-all relative ${data.isQuantifiable ? 'bg-kongo-dark' : 'bg-gray-300'}`}>
                <div className={`absolute top-1 bg-white w-3 h-3 rounded-full transition-all ${data.isQuantifiable ? 'right-1' : 'left-1'}`} />
              </button>
            </div>
            
            {data.isQuantifiable && (
              <div className="animate-in slide-in-from-top-2 duration-200 pt-2 border-t border-gray-200/50">
                <label className="text-[9px] font-black uppercase text-gray-400 tracking-widest ml-1">Unité</label>
                <select 
                  className="w-full mt-1 bg-white border-none rounded-xl p-3 text-sm font-bold focus:ring-2 focus:ring-kongo-dark outline-none shadow-sm" 
                  value={data.unit || ""} 
                  onChange={(e) => setData({...data, unit: e.target.value})}
                >
                  <option value="">Choisir...</option>
                  {units && units.map((u, idx) => {
                    // On s'assure d'extraire la String peu importe le format du backend
                    const val = typeof u === 'object' ? u.nom : u;
                    return <option key={idx} value={val}>{val}</option>;
                  })}
                </select>
              </div>
            )}
          </div>

          <div className="flex items-center justify-between p-4 border-2 border-gray-50 rounded-[1.5rem]">
            <div className="flex items-center gap-3">
              {data.isActif ? <Eye className="text-green-500"/> : <EyeOff className="text-gray-300"/>}
              <span className="text-xs font-black uppercase tracking-tighter">Visible en boutique</span>
            </div>
            <button onClick={() => setData({...data, isActif: !data.isActif})} className={`w-12 h-6 rounded-full transition-all relative ${data.isActif ? 'bg-green-500' : 'bg-gray-300'}`}>
              <div className={`absolute top-1 bg-white w-4 h-4 rounded-full transition-all ${data.isActif ? 'right-1' : 'left-1'}`} />
            </button>
          </div>
        </div>

        <div className="p-8 pt-4 bg-white border-t border-gray-50">
          <button disabled={loadingOptions} onClick={() => onConfirm(product.id, data)} className="w-full py-4 bg-kongo-dark text-white font-black rounded-2xl shadow-xl hover:bg-kongo-red transition-all active:scale-95 disabled:opacity-50">
            {loadingOptions ? 'Chargement...' : "Enregistrer les modifications"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default VendorProducts;