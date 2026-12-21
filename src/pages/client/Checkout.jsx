import React, { useState, useEffect } from 'react'; // Correction import
import { Navigate, useNavigate } from 'react-router-dom'; // Correction import
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/axios';
import { toast } from 'react-hot-toast'; // Utilisation des toasts
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
    iconUrl: markerIcon,
    shadowUrl: markerShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

const Checkout = () => {
  const { cartItems, getCartTotal, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [addressDetail, setAddressDetail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [position, setPosition] = useState([-4.4419, 15.2663]);
  const [gpsLoading, setGpsLoading] = useState(false);

  // Simulation des notifications
  const simulateNotifications = () => {
    // Notification Email
    toast.promise(
      new Promise((resolve) => setTimeout(resolve, 2000)),
      {
        loading: 'Envoi de l\'email de confirmation...',
        success: `Email envoyé à ${user?.email || 'votre adresse'}`,
        error: 'Erreur lors de l\'envoi de l\'email',
      }
    );
     if(user?.telephone !== null){
        setTimeout(() => {
        toast.success(`SMS de suivi envoyé au ${user?.telephone}`, {
          icon: '📱',
          duration: 5000
        });
      }, 2500);
     }
    // Notification SMS après un court délai
  };

  const handleConfirmOrder = async () => {
  if (!addressDetail) {
    toast.error("Veuillez préciser votre adresse (N°, Avenue...)");
    return;
  }

  setIsSubmitting(true);
  const loadingToast = toast.loading("Traitement de votre commande...");
  
  // Construction de l'objet selon OrderRequest et OrderItemRequest
  const orderData = {
    adresseLivraison: addressDetail,
    latitude: position[0],
    longitude: position[1],
    items: cartItems.map(item => ({
      productId: item.id, // UUID
      quantity: item.quantity // Integer
    }))
  };

    console.log("Payload envoyé au backend :", JSON.stringify(orderData, null, 2));

  try {
    // L'ID utilisateur sera extrait du Header 'Authorization: Bearer ...' par le backend
    const response = await api.post('/orders', orderData);
    if (response.status === 201 || response.status === 200) {
      toast.dismiss(loadingToast);
      toast.success("Commande validée avec succès !");
      
      simulateNotifications();

      setTimeout(() => {
        clearCart();
        navigate(`/order-success/{response.data.id}`);
      }, 3500);
    }
  } catch (error) {
    toast.dismiss(loadingToast);
    console.error("Erreur commande:", error.response?.data || error.message);
    toast.error(error.response?.data?.message || "Une erreur est survenue lors de la commande.");
  } finally {
    setIsSubmitting(false);
  }
};

  useEffect(() => {
    if ("geolocation" in navigator) {
      setGpsLoading(true);
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setPosition([pos.coords.latitude, pos.coords.longitude]);
          setGpsLoading(false);
        },
        (error) => {
          console.error("Erreur GPS:", error);
          setGpsLoading(false);
        }
      );
    }
  }, []);

  function ChangeView({ center }) {
    const map = useMap();
    map.setView(center, 16);
    return null;
  }

  function LocationMarker() {
    useMapEvents({
      click(e) {
        setPosition([e.latlng.lat, e.latlng.lng]);
      },
    });
    return <Marker position={position} draggable={true} />;
  }

  if (cartItems.length === 0) {
    return <Navigate to="/shop" replace />;
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <h2 className="text-3xl font-bold mb-8">Finaliser ma commande</h2>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
            <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
                <span className="bg-kongo-blue text-white w-8 h-8 rounded-full flex items-center justify-center text-sm">1</span>
                Informations de livraison
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">Nom complet</label>
                <input type="text" readOnly value={user?.nomComplet} className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl text-gray-500 cursor-not-allowed" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">Téléphone de contact</label>
                <input type="text" readOnly value={user?.telephone} className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl text-gray-500 cursor-not-allowed" />
              </div>

              <div className="md:col-span-2">
                <p className="text-sm text-gray-500 mb-4">
                  {gpsLoading ? "Récupération de votre position..." : "Cliquez sur la carte pour pointer votre adresse exacte."}
                </p>

                <div className="flex gap-4 mb-4">
                    <div className="flex-1 p-2 bg-gray-50 rounded text-xs text-gray-500 border">Lat: {position[0].toFixed(6)}</div>
                    <div className="flex-1 p-2 bg-gray-50 rounded text-xs text-gray-500 border">Long: {position[1].toFixed(6)}</div>
                </div>

                <div className="h-[400px] w-full rounded-2xl overflow-hidden border-2 border-gray-100 relative z-0">
                    <MapContainer center={position} zoom={16} style={{ height: '100%', width: '100%' }}>
                        <TileLayer
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                        attribution='&copy; OpenStreetMap'
                        />
                        <ChangeView center={position} />
                        <LocationMarker />
                    </MapContainer>
                </div>
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">Adresse exacte (Quartier, Avenue, N°)</label>
                <textarea 
                  required
                  value={addressDetail}
                  onChange={(e) => setAddressDetail(e.target.value)}
                  placeholder="Entrez votre adresse complète pour la livraison..."
                  className="w-full p-4 border rounded-2xl focus:ring-2 focus:ring-kongo-blue outline-none transition-all"
                  rows="3"
                ></textarea>
              </div>
            </div>
          </div>

          <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
            <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
                <span className="bg-kongo-blue text-white w-8 h-8 rounded-full flex items-center justify-center text-sm">2</span>
                Mode de paiement
            </h3>
            <div className="p-4 border-2 border-kongo-blue bg-blue-50 rounded-2xl flex items-center gap-4">
                <input type="radio" checked readOnly className="w-5 h-5 accent-kongo-blue" />
                <div>
                    <p className="font-bold">Confirmez la paiement avant la livraison</p>
                    <p className="text-sm text-gray-600">Payez via mobile money</p>
                </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-1">
          <div className="bg-gray-900 text-white p-8 rounded-3xl sticky top-24">
            <h3 className="text-xl font-bold mb-6">Résumé du panier</h3>
            
            <div className="space-y-4 mb-8 max-h-60 overflow-y-auto pr-2">
              {cartItems.map(item => (
                <div key={item.id} className="flex justify-between items-start">
                  <div>
                    <p className="font-medium line-clamp-1">{item.nom}</p>
                    <p className="text-gray-400 text-sm">Quantité : {item.quantity}</p>
                  </div>
                  <p className="font-bold">{(item.prix * item.quantity).toLocaleString()} $</p>
                </div>
              ))}
            </div>

            <div className="border-t border-gray-700 pt-6 space-y-3">
              <div className="flex justify-between text-gray-400">
                <span>Sous-total</span>
                <span>{getCartTotal().toLocaleString()} $</span>
              </div>
              <div className="flex justify-between text-gray-400">
                <span>Frais de livraison</span>
                <span className="text-green-400">Gratuit</span>
              </div>
              <div className="flex justify-between text-2xl font-bold pt-4 text-white">
                <span>Total</span>
                <span className="text-kongo-red">{getCartTotal().toLocaleString()} $</span>
              </div>
            </div>

            <button 
              onClick={handleConfirmOrder}
              disabled={isSubmitting}
              className={`w-full py-5 rounded-2xl mt-10 font-bold text-lg transition-all active:scale-95 shadow-xl shadow-red-900/20 ${
                isSubmitting ? 'bg-gray-600 cursor-not-allowed' : 'bg-kongo-red hover:bg-opacity-90'
              }`}
            >
              {isSubmitting ? "Traitement en cours..." : "Confirmer la commande"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;