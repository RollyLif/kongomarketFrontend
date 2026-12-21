import React, { useEffect, useState } from 'react';
import api from '../../api/axios';
import { Truck, CheckCircle, Map as MapIcon, Clock, User, ArrowLeft, Search, XCircle } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

const AdminOrders = () => {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [pagination, setPagination] = useState({ currentPage: 0, totalPages: 1 });

  const fetchAllOrders = async (page = 0) => {
    try {
      setLoading(true);
      const response = await api.get('admin/orders', {
        params: { search, status: statusFilter, page }
      });
      setOrders(response.data.orders);
      setPagination({
        currentPage: response.data.currentPage,
        totalPages: response.data.totalPages
      });
    } catch (error) {
      toast.error("Erreur lors de la récupération des commandes");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      fetchAllOrders(0);
    }, 500); // Debounce pour la recherche
    return () => clearTimeout(delayDebounce);
  }, [search, statusFilter]);

  const handleCancelOrder = async (orderId) => {
    if (!window.confirm("Voulez-vous vraiment annuler cette commande ?")) return;
    try {
      await api.patch(`admin/orders/${orderId}/cancel`);
      toast.success("Commande annulée");
      fetchAllOrders(pagination.currentPage);
    } catch (error) {
      toast.error(error.response?.data || "Erreur lors de l'annulation");
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'PAID': return 'bg-purple-50 text-purple-600 border-purple-100';
      case 'PARTIALLY_SHIPPED': return 'bg-orange-50 text-orange-600 border-orange-100';
      case 'COMPLETED': return 'bg-green-50 text-green-600 border-green-100';
      case 'CANCELLED': return 'bg-red-50 text-red-600 border-red-100';
      case 'PENDING': return 'bg-gray-50 text-gray-600 border-gray-100';
      default: return 'bg-blue-50 text-blue-600 border-blue-100';
    }
  };

  return (
    <div className="max-w-7xl mx-auto py-10 px-4">
      {/* HEADER AVEC RETOUR */}
      <div className="flex items-center gap-4 mb-8">
        <button 
          onClick={() => navigate('/admin/dashboard')}
          className="p-3 bg-white shadow-sm border border-gray-100 rounded-2xl hover:bg-gray-50 transition-all"
        >
          <ArrowLeft size={20} className="text-gray-600" />
        </button>
        <div>
          <h1 className="text-3xl font-black text-gray-900">Gestion des Commandes</h1>
          <p className="text-gray-500 text-sm">Contrôle global et filtrage des ventes.</p>
        </div>
      </div>

      {/* RECHERCHE ET FILTRES */}
      <div className="flex flex-col lg:flex-row gap-4 mb-10">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input 
            type="text"
            placeholder="Rechercher un client..."
            className="w-full pl-12 pr-4 py-4 bg-white border border-gray-100 rounded-2xl shadow-sm focus:ring-2 focus:ring-kongo-blue outline-none transition-all"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex bg-gray-100 p-1 rounded-2xl overflow-x-auto whitespace-nowrap">
          {['ALL', 'PENDING', 'PAID', 'PARTIALLY_SHIPPED', 'COMPLETED', 'CANCELLED'].map((s) => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={`px-4 py-2 rounded-xl text-[10px] font-bold transition-all ${
                statusFilter === s ? 'bg-white shadow-sm text-blue-600' : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* LISTE */}
      <div className="grid grid-cols-1 gap-6">
        {loading ? (
          <div className="p-20 text-center animate-pulse text-gray-400">Chargement des commandes...</div>
        ) : orders.length === 0 ? (
          <div className="bg-white p-20 rounded-3xl text-center border-2 border-dashed border-gray-200 text-gray-400">
            Aucune commande trouvée.
          </div>
        ) : (
          orders.map((order) => (
            <div key={order.id} className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 flex flex-col lg:flex-row gap-8 items-start lg:items-center">
              
              <div className="flex-1 space-y-3">
                <div className="flex items-center gap-3">
                    <span className={`px-3 py-1 rounded-lg text-[10px] font-black border ${getStatusColor(order.status)}`}>
                        {order.status}
                    </span>
                    <span className="text-xs font-mono text-gray-400">#{order.id.substring(0, 8)}</span>
                </div>
                <div className="font-bold text-gray-900 flex items-center gap-2">
                  <User size={16} className="text-blue-500" /> {order.client.nomComplet}
                </div>
                <div className="text-sm text-gray-500 flex items-center gap-2">
                  <Clock size={16} /> {new Date(order.createdAt).toLocaleString()}
                </div>
              </div>

              <div className="flex-1 bg-gray-50 p-4 rounded-2xl w-full">
                <p className="text-[10px] font-bold text-gray-400 uppercase mb-2">Articles & Statuts</p>
                <div className="space-y-2">
                    {order.items.map((item, idx) => (
                        <div key={idx} className="flex justify-between items-center text-sm">
                            <span className="font-medium">{item.quantity} {item.unitSymbol || ''} {item.product.nom}</span>
                            <span className="text-[9px] font-bold px-2 py-0.5 bg-white border rounded text-gray-500 uppercase">
                              {item.status}
                            </span>
                        </div>
                    ))}
                </div>
                <p className="mt-3 font-black text-blue-600 text-lg">{order.totalAmount.toLocaleString()} $</p>
              </div>

              <div className="flex-1">
                <p className="text-[10px] font-bold text-gray-400 uppercase mb-1">Destination</p>
                <p className="text-sm font-medium text-gray-700">{order.adresseLivraison}</p>
              </div>

              <div className="flex gap-2 w-full lg:w-auto">
                {/* Action Annuler */}
                {order.status !== 'COMPLETED' && order.status !== 'CANCELLED' && (
                  <button 
                    onClick={() => handleCancelOrder(order.id)}
                    className="flex-1 lg:flex-none flex items-center justify-center gap-2 bg-red-50 text-red-600 px-4 py-3 rounded-2xl text-xs font-bold hover:bg-red-100 transition-all"
                  >
                    <XCircle size={18} /> Annuler
                  </button>
                )}
                {/* Autres actions (Expédier, etc.) peuvent être ajoutées ici */}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default AdminOrders;