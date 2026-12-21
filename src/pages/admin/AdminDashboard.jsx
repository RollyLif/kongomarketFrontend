import React, { useEffect, useState } from 'react';
import api from '../../api/axios';
import { Link } from 'react-router-dom';
import { 
  Users, Store, Package, ShoppingCart, 
  DollarSign, Clock, ArrowRight, Scale 
} from 'lucide-react';
import { toast } from 'react-hot-toast';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsRes, ordersRes] = await Promise.all([
          api.get('/admin/dashboard/stats'),
          api.get('/admin/dashboard/recent-orders')
        ]);
        setStats(statsRes.data);
        setRecentOrders(ordersRes.data || []);
      } catch (err) {
        toast.error("Erreur de chargement des données admin");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="font-bold text-gray-500">Chargement du centre de contrôle...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto py-10 px-4">
      <h1 className="text-3xl font-black text-gray-900 mb-10 tracking-tight">Tableau de Bord Admin</h1>

      {/* CARTES DE STATISTIQUES - Sécurisées avec le Optional Chaining ?. */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-12">
        <StatCard title="Clients" value={stats?.totalUsers || 0} icon={<Users />} color="bg-blue-500" />
        <StatCard title="Vendeurs" value={stats?.totalVendors || 0} icon={<Store />} color="bg-orange-500" />
        <StatCard title="Produits" value={stats?.totalProducts || 0} icon={<Package />} color="bg-purple-500" />
        <StatCard title="Commandes" value={stats?.totalOrders || 0} icon={<ShoppingCart />} color="bg-green-500" />
        <StatCard title="Revenu Global" value={`${stats?.totalRevenue || 0} $`} icon={<DollarSign />} color="bg-red-600" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* DERNIÈRES COMMANDES */}
        <div className="lg:col-span-2 bg-white rounded-[2.5rem] p-8 shadow-sm border border-gray-100">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-black flex items-center gap-2 text-gray-800">
              <Clock className="text-gray-400" size={22} /> Commandes Récentes
            </h2>
            <Link 
                to="/admin/orders" 
                className="text-blue-600 font-bold text-sm flex items-center gap-1 hover:underline transition-all"
            >
                Voir tout <ArrowRight size={14} />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="text-xs font-black text-gray-400 uppercase border-b border-gray-50">
                  <th className="pb-4">ID Commande</th>
                  <th className="pb-4">Montant</th>
                  <th className="pb-4">Statut</th>
                  <th className="pb-4">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {recentOrders.length > 0 ? (
                  recentOrders.map(order => (
                    <tr key={order.id} className="text-sm hover:bg-gray-50/80 transition-colors group">
                      <td className="py-4 font-mono text-[11px] text-gray-400">
                        #{order.id?.substring(0, 8)}
                      </td>
                      <td className="py-4 font-black text-gray-900">{order.totalAmount} $</td>
                      <td className="py-4">
                        <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase border ${
                          order.status === 'PAID' ? 'bg-purple-50 text-purple-600 border-purple-100' : 
                          order.status === 'CANCELLED' ? 'bg-red-50 text-red-600 border-red-100' : 'bg-gray-100 text-gray-600 border-gray-200'
                        }`}>
                          {order.status}
                        </span>
                      </td>
                      <td className="py-4 text-gray-500">
                        {new Date(order.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="4" className="py-10 text-center text-gray-400 italic">Aucune commande récente</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* RACCOURCIS GESTION */}
        <div className="space-y-4">
          <QuickActionLink 
            to="/admin/users" 
            title="Gérer les Utilisateurs" 
            desc="Bannir ou changer les rôles" 
            icon={<Users />} 
          />
          <QuickActionLink 
            to="/admin/categories" 
            title="Gérer les Catégories" 
            desc="Ajouter ou modifier les rayons" 
            icon={<Package />} 
          />
          <QuickActionLink 
            to="/admin/units" 
            title="Gérer les Unités" 
            desc="Gérer les formats (kg, sac, pc...)" 
            icon={<Scale />} 
          />
        </div>
      </div>
    </div>
  );
};

// Sous-composants optimisés
const StatCard = ({ title, value, icon, color }) => (
  <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-gray-100 transition-transform hover:scale-[1.02]">
    <div className={`w-10 h-10 ${color} text-white rounded-xl flex items-center justify-center mb-4 shadow-lg shadow-gray-100`}>
      {React.cloneElement(icon, { size: 20 })}
    </div>
    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">{title}</p>
    <p className="text-2xl font-black text-gray-900">{value}</p>
  </div>
);

const QuickActionLink = ({ to, title, desc, icon }) => (
  <Link to={to} className="flex items-center gap-4 p-6 bg-white rounded-[2rem] border border-gray-100 hover:border-blue-600 hover:shadow-md transition-all group">
    <div className="p-4 bg-gray-50 rounded-2xl group-hover:bg-blue-50 text-gray-400 group-hover:text-blue-600 transition-colors">
      {React.cloneElement(icon, { size: 24 })}
    </div>
    <div>
      <h4 className="font-black text-gray-900 group-hover:text-blue-600 transition-colors">{title}</h4>
      <p className="text-xs text-gray-500">{desc}</p>
    </div>
  </Link>
);

export default AdminDashboard;
