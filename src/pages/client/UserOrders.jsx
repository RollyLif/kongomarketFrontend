import React, { useEffect, useState } from 'react';
import api from '../../api/axios';
import { Package, Clock, MapPin, CreditCard, ChevronRight } from 'lucide-react';
import { toast } from 'react-hot-toast';

const UserOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const response = await api.get('/orders/my-orders');
        setOrders(response.data);
        console.log(orders);
      } catch (error) {
        toast.error("Impossible de récupérer vos commandes");
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  const getStatusStyle = (status) => {
    switch (status) {
      case 'PENDING': return 'bg-yellow-100 text-yellow-700';
      case 'SHIPPED': return 'bg-blue-100 text-blue-700';
      case 'DELIVERED': return 'bg-green-100 text-green-700';
      case 'CANCELLED': return 'bg-red-100 text-red-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const handlePayment = async (orderId) => {
  const loadingToast = toast.loading("Connexion au service de paiement...");
    try {
        // On appelle votre endpoint d'updateStatus (ou un endpoint dédié au paiement)
        // Ici, je simule l'appel qui passe le statut à PAID
        await api.patch(`/orders/${orderId}/pay`);
        
        toast.dismiss(loadingToast);
        toast.success("Paiement validé ! Votre commande va être préparée.");
        
        // Rafraîchir la liste
        setOrders(orders.map(o => o.id === orderId ? { ...o, status: 'PAID' } : o));
    } catch (error) {
        toast.dismiss(loadingToast);
        toast.error("Échec du paiement simulé");
    }
 };

  if (loading) return <div className="py-20 text-center">Chargement de vos commandes...</div>;

  return (
    <div className="max-w-4xl mx-auto py-12 px-4">
      <h1 className="text-3xl font-bold mb-8 flex items-center gap-3">
        <Package className="text-kongo-red" /> Mes Commandes
      </h1>

      {orders.length === 0 ? (
        <div className="bg-white p-10 rounded-3xl text-center shadow-sm border">
          <p className="text-gray-500 mb-4">Vous n'avez pas encore passé de commande.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {orders.map((order) => (
            <div key={order.id} className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
              <div className="flex flex-wrap justify-between items-center gap-4 mb-4">
                <div>
                  <p className="text-sm text-gray-400">Commande #{order.id.substring(0, 8)}</p>
                  <p className="font-bold text-lg">{new Date(order.createdAt).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                </div>
                <span className={`px-4 py-1 rounded-full text-xs font-bold ${getStatusStyle(order.status)}`}>
                  {order.status}
                </span>
                {order.status === 'PENDING' && (
                <button 
                    onClick={() => handlePayment(order.id)}
                    className="mt-4 w-full bg-green-600 text-white py-2 rounded-xl font-bold hover:bg-green-700 transition-colors flex items-center justify-center gap-2"
                >
                    <CreditCard size={18} /> Payer la commande (Simulation)
                </button>
                )}
              </div>

              <div className="border-t border-b border-gray-50 py-4 my-4 space-y-2">
                {order.items.map((item, idx) => (
                  <div key={idx} className="flex justify-between text-sm">
                    <span className="text-gray-600">{item.quantity} {item.product.nom}</span>
                    <span className="font-medium">{item.priceAtPurchase.toLocaleString()} $</span>
                  </div>
                ))}
              </div>

              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2 text-gray-500 text-sm">
                  <MapPin size={16} />
                  <span className="truncate max-w-[200px]">{order.adresseLivraison}</span>
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-400">Total</p>
                  <p className="text-xl font-bold text-kongo-blue">{order.totalAmount.toLocaleString()} $</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default UserOrders;