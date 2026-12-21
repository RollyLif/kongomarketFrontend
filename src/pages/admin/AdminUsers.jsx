import React, { useEffect, useState } from 'react';
import api from '../../api/axios';
import { 
  ShieldAlert, Trash2, Search, UserCheck, 
  ArrowLeft, Loader2, ChevronLeft, ChevronRight 
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [keyword, setKeyword] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  
  // États pour la pagination
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);

  const navigate = useNavigate();

  const fetchUsers = async (pageNumber = 0) => {
    setIsProcessing(true);
    try {
      // On passe la page et le mot-clé au backend
      const res = await api.get(`/admin/users?page=${pageNumber}&keyword=${keyword}`);
      
      // Mise à jour des états avec la structure Page de Spring
      setUsers(res.data.content);
      setTotalPages(res.data.totalPages);
      setPage(res.data.number);
      setTotalElements(res.data.totalElements);
    } catch (err) {
      toast.error("Erreur de chargement");
    } finally {
      setIsProcessing(false);
    }
  };

  // Déclencher la recherche quand le mot-clé ou la page change
  useEffect(() => {
    fetchUsers(page);
  }, [page]);

  // Reset la page à 0 lors d'une nouvelle recherche
  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      setPage(0);
      fetchUsers(0);
    }, 500); // Debounce pour éviter trop d'appels API
    return () => clearTimeout(delayDebounce);
  }, [keyword]);

  const getUserName = (id) => users.find(u => u.id === id)?.nomComplet || "Utilisateur";

  const handleToggleStatus = async (id) => {
    const name = getUserName(id);
    setIsProcessing(true);
    try {
      await api.patch(`/admin/users/${id}/toggle-status`);
      toast.success(`Statut de ${name} est mis à jour`);
      fetchUsers(page);
    } catch (err) { 
      toast.error("Erreur"); 
      setIsProcessing(false);
    }
  };

  const handleChangeRole = async (id, newRole) => {
    const name = getUserName(id);
    setIsProcessing(true);
    try {
      await api.patch(`/admin/users/${id}/role?newRole=${newRole}`);
      toast.success(`Le rôle de ${name} est modifié en ${newRole}`);
      fetchUsers(page);
    } catch (err) { 
      toast.error("Erreur"); 
      setIsProcessing(false);
    }
  };

  const handleDelete = async (id) => {
    const name = getUserName(id);
    if(window.confirm(`Supprimer définitivement l'utilisateur ${name} ?`)) {
      setIsProcessing(true);
      try {
        await api.delete(`/admin/users/${id}`);
        toast.success(`${name} a été supprimé`);
        fetchUsers(page);
      } catch (err) { 
        toast.error("L'utilisateur a peut-être des commandes en cours."); 
        setIsProcessing(false);
      }
    }
  };

  return (
    <div className="max-w-7xl mx-auto py-10 px-4 animate-in slide-in-from-right duration-500 fade-in relative">
      
      {isProcessing && (
        <div className="fixed top-0 left-0 w-full h-1 z-[110] bg-gray-100 overflow-hidden">
          <div className="h-full bg-kongo-red animate-progress origin-left-right"></div>
        </div>
      )}

      <div className="flex justify-between items-center mb-8">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => navigate('/admin/dashboard')}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-500 hover:text-kongo-red"
          >
            <ArrowLeft size={24} />
          </button>
          <h1 className="text-3xl font-black flex items-center gap-3">
            Utilisateurs
            {isProcessing && <Loader2 size={20} className="animate-spin text-kongo-red" />}
          </h1>
        </div>
        
        <div className="relative">
          <input 
            type="text" placeholder="Rechercher..." 
            className="pl-10 pr-4 py-2 rounded-xl bg-white border border-gray-100 outline-none focus:ring-2 focus:ring-kongo-red transition-all"
            onChange={(e) => setKeyword(e.target.value)}
          />
          <Search className="absolute left-3 top-2.5 text-gray-400" size={18} />
        </div>
      </div>

      <div className="bg-white rounded-[2.5rem] overflow-hidden shadow-sm border border-gray-100">
        <table className="w-full text-left">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr className="text-[10px] font-black text-gray-400 uppercase">
              <th className="p-6">Utilisateur</th>
              <th className="p-6">Rôle</th>
              <th className="p-6">Statut</th>
              <th className="p-6 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {users.map(user => (
              <tr key={user.id} className="hover:bg-gray-50/50 transition-colors">
                <td className="p-6">
                  <div className="font-bold text-gray-900">{user.nomComplet}</div>
                  <div className="text-[10px] text-gray-400 uppercase tracking-widest">{user.telephone || 'Pas de téléphone'}</div>
                </td>
                <td className="p-6">
                  <select 
                    disabled={isProcessing}
                    value={user.role} 
                    onChange={(e) => handleChangeRole(user.id, e.target.value)}
                    className="bg-gray-100 border-none rounded-lg text-xs font-bold p-2 outline-none cursor-pointer focus:ring-1 focus:ring-kongo-red"
                  >
                    <option value="CLIENT">CLIENT</option>
                    <option value="VENDEUR">VENDEUR</option>
                  </select>
                </td>
                <td className="p-6">
                  <span className={`px-3 py-1 rounded-full text-[10px] font-black \${user.isActif ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                    {user.isActif ? 'ACTIF' : 'BANNI'}
                  </span>
                </td>
                <td className="p-6 text-right space-x-2">
                  <button 
                    disabled={isProcessing}
                    onClick={() => handleToggleStatus(user.id)} 
                    className="p-2 hover:bg-gray-100 rounded-lg text-gray-400 hover:text-orange-500 disabled:opacity-50"
                  >
                    {user.isActif ? <ShieldAlert size={20}/> : <UserCheck size={20}/>}
                  </button>
                  <button 
                    disabled={isProcessing}
                    onClick={() => handleDelete(user.id)} 
                    className="p-2 hover:bg-gray-100 rounded-lg text-gray-400 hover:text-red-500 disabled:opacity-50"
                  >
                    <Trash2 size={20}/>
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* BARRE DE PAGINATION */}
        <div className="bg-gray-50/50 p-6 border-t border-gray-100 flex justify-between items-center">
          <p className="text-xs text-gray-400 font-bold uppercase">
            Total : <span className="text-gray-900">{totalElements}</span> utilisateurs
          </p>
          
          <div className="flex items-center gap-4">
            <span className="text-xs font-black text-gray-400 uppercase">
              Page {page + 1} / {totalPages || 1}
            </span>
            <div className="flex gap-2">
              <button 
                onClick={() => setPage(p => Math.max(0, p - 1))}
                disabled={page === 0 || isProcessing}
                className="p-2 rounded-xl bg-white border border-gray-200 text-gray-600 hover:text-kongo-red disabled:opacity-30 transition-all shadow-sm"
              >
                <ChevronLeft size={20} />
              </button>
              <button 
                onClick={() => setPage(p => p + 1)}
                disabled={page >= totalPages - 1 || isProcessing}
                className="p-2 rounded-xl bg-white border border-gray-200 text-gray-600 hover:text-kongo-red disabled:opacity-30 transition-all shadow-sm"
              >
                <ChevronRight size={20} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminUsers;