import React, { useEffect, useState } from 'react';
import api from '../../api/axios';
import { ArrowLeft, Plus, Edit2, Trash2, Scale, Save, X } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

const AdminUnits = () => {
  const navigate = useNavigate();
  const [units, setUnits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUnit, setEditingUnit] = useState(null);
  
  // Formulaire
  const [formData, setFormData] = useState({ nom: '', symbole: '' });

  const fetchUnits = async () => {
    try {
      setLoading(true);
      const response = await api.get('admin/units');
      setUnits(response.data);
    } catch (error) {
      toast.error("Erreur lors du chargement des unités");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUnits();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingUnit) {
        await api.put(`admin/units/${editingUnit.id}`, formData);
        toast.success("Unité mise à jour");
      } else {
        await api.post('admin/units', formData);
        toast.success("Unité créée avec succès");
      }
      setFormData({ nom: '', symbole: '' });
      setEditingUnit(null);
      setIsModalOpen(false);
      fetchUnits();
    } catch (error) {
      toast.error("Erreur lors de l'enregistrement");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Supprimer cette unité ? Cela pourrait affecter les produits liés.")) return;
    try {
      await api.delete(`admin/units/${id}`);
      toast.success("Unité supprimée");
      fetchUnits();
    } catch (error) {
      toast.error("Impossible de supprimer cette unité");
    }
  };

  const openEditModal = (unit) => {
    setEditingUnit(unit);
    setFormData({ nom: unit.nom, symbole: unit.symbole });
    setIsModalOpen(true);
  };

  return (
    <div className="max-w-5xl mx-auto py-10 px-4">
      {/* HEADER AVEC LOGO ET RETOUR */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-6">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => navigate('/admin/dashboard')}
            className="p-3 bg-white shadow-sm border border-gray-100 rounded-2xl hover:bg-gray-50 transition-all"
          >
            <ArrowLeft size={20} className="text-gray-600" />
          </button>
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-blue-200">
              <Scale size={24} />
            </div>
            <div>
              <h1 className="text-2xl font-black text-gray-900">Unités de Mesure</h1>
              <p className="text-gray-500 text-sm">Gérez les quantités et formats de vente.</p>
            </div>
          </div>
        </div>

        <button 
          onClick={() => { setEditingUnit(null); setFormData({nom:'', symbole:''}); setIsModalOpen(true); }}
          className="flex items-center gap-2 bg-gray-900 text-white px-6 py-3 rounded-2xl font-bold hover:bg-blue-600 transition-all shadow-lg shadow-gray-200"
        >
          <Plus size={20} /> Nouvelle Unité
        </button>
      </div>

      {/* TABLEAU DES UNITÉS */}
      <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
        {loading ? (
          <div className="p-20 text-center text-gray-400 animate-pulse font-bold">Chargement des unités...</div>
        ) : (
          <table className="w-full text-left">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="px-8 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Nom de l'unité</th>
                <th className="px-8 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Symbole</th>
                <th className="px-8 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {units.map((unit) => (
                <tr key={unit.id} className="hover:bg-gray-50/50 transition-colors">
                  <td className="px-8 py-5 font-bold text-gray-800">{unit.nom}</td>
                  <td className="px-8 py-5">
                    <span className="px-3 py-1 bg-blue-50 text-blue-600 rounded-lg text-xs font-black border border-blue-100">
                      {unit.symbole || 'N/A'}
                    </span>
                  </td>
                  <td className="px-8 py-5 text-right">
                    <div className="flex justify-end gap-2">
                      <button 
                        onClick={() => openEditModal(unit)}
                        className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all"
                      >
                        <Edit2 size={18} />
                      </button>
                      <button 
                        onClick={() => handleDelete(unit.id)}
                        disabled={true}
                        className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* MODAL AJOUT / EDITION */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-[32px] w-full max-w-md p-8 shadow-2xl animate-in fade-in zoom-in duration-200">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-black text-gray-900">
                {editingUnit ? "Modifier l'unité" : "Ajouter une unité"}
              </h2>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                <X size={24} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Nom complet</label>
                <input 
                  type="text"
                  required
                  placeholder="Ex: Kilogramme, Sac, Pièce..."
                  className="w-full mt-1 px-5 py-4 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-blue-600 outline-none font-medium"
                  value={formData.nom}
                  onChange={(e) => setFormData({...formData, nom: e.target.value})}
                />
              </div>

              <div>
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Symbole / Abréviation</label>
                <input 
                  type="text"
                  required
                  placeholder="Ex: kg, pc, l..."
                  className="w-full mt-1 px-5 py-4 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-blue-600 outline-none font-medium"
                  value={formData.symbole}
                  onChange={(e) => setFormData({...formData, symbole: e.target.value})}
                />
              </div>

              <button 
                type="submit"
                className="w-full bg-blue-600 text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-blue-700 transition-all shadow-lg shadow-blue-100 mt-4"
              >
                <Save size={20} />
                {editingUnit ? "Mettre à jour" : "Enregistrer l'unité"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminUnits;