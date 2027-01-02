import React, { useEffect, useState } from 'react';
import api from '../../api/axios';
import { 
  Plus, Edit2, Trash2, Layers, Check, 
  AlignLeft, Search, Loader2, ArrowLeft, X 
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { useNavigate } from 'react-router-dom'; // Import pour la navigation

const AdminCategories = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [keyword, setKeyword] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  
  const [newCat, setNewCat] = useState({ nom: '', description: '' });
  const [editingId, setEditingId] = useState(null);
  const [editData, setEditData] = useState({ nom: '', description: '' });

  const navigate = useNavigate();

  // Fonction de formatage : Pas d'espaces inutiles + Title Case
  const formatInput = (text) => {
    if (!text) return '';
    return text
      .trim()
      .replace(/\s+/g, ' ')
      .toLowerCase()
      .split(' ')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };

  const fetchCategories = async (searchKeyword = '') => {
    try {
      const res = await api.get(`/products/categories?keyword=${searchKeyword}`);
      setCategories(res.data);
    } catch (err) {
      toast.error("Erreur de chargement");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      fetchCategories(keyword);
    }, 400);
    return () => clearTimeout(delayDebounce);
  }, [keyword]);

  const handleCreate = async (e) => {
    e.preventDefault();
    const formattedNom = formatInput(newCat.nom);
    const formattedDesc = formatInput(newCat.description);

    if (!formattedNom) return toast.error("Le nom est obligatoire");
    
    setIsProcessing(true);
    try {
      await api.post('/admin/categories', { nom: formattedNom, description: formattedDesc });
      toast.success("Catégorie ajoutée");
      setNewCat({ nom: '', description: '' });
      fetchCategories(keyword);
    } catch (err) {
      toast.error("Erreur lors de l'ajout");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleUpdate = async (id) => {
    const formattedNom = formatInput(editData.nom);
    const formattedDesc = formatInput(editData.description);

    setIsProcessing(true);
    try {
      await api.put(`/admin/categories/${id}`, { nom: formattedNom, description: formattedDesc });
      toast.success("Catégorie mise à jour");
      setEditingId(null);
      fetchCategories(keyword);
    } catch (err) {
      toast.error("Erreur lors de la modification");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Supprimer cette catégorie ?")) {
      setIsProcessing(true);
      try {
        await api.delete(`/admin/categories/${id}`);
        toast.success("Supprimée");
        fetchCategories(keyword);
      } catch (err) {
        toast.error("Erreur : des produits y sont peut-être liés.");
      } finally {
        setIsProcessing(false);
      }
    }
  };

  if (loading) return <div className="p-20 text-center font-bold">Chargement...</div>;

  return (
    <div className="max-w-5xl mx-auto py-10 px-4 h-screen flex flex-col animate-in slide-in-from-right duration-500 fade-in">
      
      {/* HEADER AVEC FLÈCHE ET RECHERCHE */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8 shrink-0">
        <div className="flex items-center gap-4">
          {/* Flèche de retour au dashboard */}
          <button 
            onClick={() => navigate('/admin/dashboard')}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-500 hover:text-kongo-red"
          >
            <ArrowLeft size={24} />
          </button>
          <h1 className="text-3xl font-black text-gray-900">Catégories</h1>
        </div>

        <div className="relative w-full md:w-64">
          <Search className="absolute left-3 top-2.5 text-gray-400" size={18} />
          <input 
            type="text" placeholder="Rechercher un rayon..."
            className="w-full pl-10 pr-4 py-2 bg-white border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-kongo-red font-medium transition-all"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
          />
        </div>
      </div>

      {/* FORMULAIRE D'AJOUT */}
      <div className="bg-white p-6 rounded-[2.5rem] shadow-sm border border-gray-100 mb-6 shrink-0">
        <form onSubmit={handleCreate} className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Layers className="absolute left-4 top-3.5 text-gray-400" size={18} />
            <input 
              type="text" placeholder="Nom du rayon"
              className="w-full pl-12 pr-4 py-3 bg-gray-50 border-none rounded-xl outline-none focus:ring-2 focus:ring-kongo-red font-bold"
              value={newCat.nom}
              onChange={(e) => setNewCat({...newCat, nom: e.target.value})}
            />
          </div>
          <div className="relative flex-1">
            <AlignLeft className="absolute left-4 top-3.5 text-gray-400" size={18} />
            <input 
              type="text" placeholder="Description"
              className="w-full pl-12 pr-4 py-3 bg-gray-50 border-none rounded-xl outline-none focus:ring-2 focus:ring-kongo-red font-medium"
              value={newCat.description}
              onChange={(e) => setNewCat({...newCat, description: e.target.value})}
            />
          </div>
          <button 
            disabled={isProcessing}
            type="submit" 
            className="bg-kongo-dark text-white px-8 py-3 rounded-xl font-black hover:bg-kongo-red transition-all flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {isProcessing ? <Loader2 className="animate-spin" size={18} /> : <Plus size={18} />}
            Enregistrer
          </button>
        </form>
      </div>

      {/* LISTE SCROLLABLE */}
      <div className="flex-1 overflow-y-auto pr-2 space-y-4 custom-scrollbar pb-10">
        {categories.length === 0 ? (
          <div className="text-center py-10 text-gray-400 font-medium">Aucune catégorie trouvée.</div>
        ) : (
          categories.map(cat => (
            <div key={cat.id} className="bg-white p-5 rounded-[2rem] border border-gray-100 shadow-sm hover:border-kongo-red/30 transition-all">
              {editingId === cat.id ? (
                <div className="flex flex-col md:flex-row gap-3">
                  <input 
                    type="text" className="flex-1 bg-gray-50 border-none rounded-xl p-3 font-bold ring-2 ring-kongo-red outline-none"
                    value={editData.nom}
                    onChange={(e) => setEditData({...editData, nom: e.target.value})}
                  />
                  <input 
                    type="text" className="flex-1 bg-gray-50 border-none rounded-xl p-3 font-medium ring-2 ring-kongo-red outline-none"
                    value={editData.description}
                    onChange={(e) => setEditData({...editData, description: e.target.value})}
                  />
                  <div className="flex gap-2">
                    <button onClick={() => handleUpdate(cat.id)} className="p-3 bg-green-500 text-white rounded-xl hover:bg-green-600"><Check size={20}/></button>
                    <button onClick={() => setEditingId(null)} className="p-3 bg-gray-100 text-gray-500 rounded-xl hover:bg-gray-200"><X size={20}/></button>
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-gray-50 rounded-xl flex items-center justify-center text-kongo-red shrink-0 font-black">
                      {cat.nom.charAt(0)}
                    </div>
                    <div>
                      <h3 className="font-black text-gray-900">{cat.nom}</h3>
                      <p className="text-gray-500 text-xs line-clamp-1">{cat.description || "Pas de description."}</p>
                    </div>
                  </div>
                  <div className="flex gap-1 shrink-0">
                    <button 
                      onClick={() => { setEditingId(cat.id); setEditData({ nom: cat.nom, description: cat.description || '' }); }}
                      className="p-2 text-gray-400 hover:text-kongo-red hover:bg-red-50 rounded-lg transition-all"
                    >
                      <Edit2 size={18} />
                    </button>
                    <button 
                      onClick={() => handleDelete(cat.id)}
                      disabled={true}
                      className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default AdminCategories;