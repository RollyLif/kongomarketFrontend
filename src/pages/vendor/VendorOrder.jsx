import React, { useEffect, useState } from 'react';
import api from '../../api/axios';
import { useNavigate } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Tooltip, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { 
  Package, DollarSign, CheckCircle, Truck, 
  MapPin, ChevronDown, ChevronUp, Phone, User, 
  Loader2, RefreshCw, Calendar, ArrowLeft, Search, Filter 
} from 'lucide-react';
import { toast } from 'react-hot-toast';

// --- Configuration des Icônes Leaflet ---
const createCustomIcon = (colorClass) => {
  return L.divIcon({
    html: `<div class="w-6 h-6 ${colorClass} rounded-full border-2 border-white shadow-lg flex items-center justify-center animate-pulse">
             <div class="w-2 h-2 bg-white rounded-full"></div>
           </div>`,
    className: 'custom-leaflet-icon',
    iconSize: [24, 24],
    iconAnchor: [12, 12]
  });
};

const icons = {
  PAID: createCustomIcon('bg-red-600'),
  SHIPPED: createCustomIcon('bg-blue-600'),
};

// --- Gestionnaire de Zoom Automatique ---
const MapBoundsHandler = ({ items }) => {
  const map = useMap();
  useEffect(() => {
    if (items.length > 0) {
      const bounds = L.latLngBounds(items.map(i => [i.order.latitude, i.order.longitude]));
      map.fitBounds(bounds, { padding: [50, 50], maxZoom: 15 });
    }
  }, [items, map]);
  return null;
};

const VendorOrders = () => {
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  
  // États pour la recherche et le filtrage
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const [isMapSectionOpen, setIsMapSectionOpen] = useState(true);
  const [isListSectionOpen, setIsListSectionOpen] = useState(true);

  const fetchVendorItems = async (silent = false) => {
    if (silent) setIsRefreshing(true);
    try {
      const response = await api.get('/vendor/orders/to-process');
      setItems(response.data);
    } catch (error) {
      toast.error("Erreur de synchronisation");
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => { fetchVendorItems(); }, []);

  // --- Logique de filtrage combinée ---
  const filteredItems = items.filter(item => {
    const matchesSearch = item.product.nom.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "ALL" || item.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  // Items pour la carte (uniquement PAID/SHIPPED parmi les filtrés)
  const mapItems = filteredItems.filter(item => item.status === 'PAID' || item.status === 'SHIPPED');

  const formatDate = (dateString) => {
    if (!dateString) return null;
    return new Date(dateString).toLocaleDateString('fr-FR', {
      day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
    });
  };

  const handleShip = async (Id) => {
    try {
      setIsRefreshing(true);
      await api.patch(`/vendor/orders/${Id}/ship`);
      toast.success("Article expédié");
      fetchVendorItems(true);
    } catch (e) { 
      toast.error("Erreur d'expédition");
      setIsRefreshing(false);
    }
  };

  const handleDeliver = async (itemId) => {
    try {
      setIsRefreshing(true);
      await api.patch(`/vendor/orders/${itemId}/deliver`);
      toast.success("Livraison confirmée");
      fetchVendorItems(true);
    } catch (e) { 
      toast.error("Erreur de livraison");
      setIsRefreshing(false);
    }
  };

  if (loading) return (
    <div className="h-screen flex flex-col items-center justify-center gap-4">
      <Loader2 className="animate-spin text-kongo-red" size={40} />
      <p className="font-black text-gray-900 uppercase tracking-widest text-xs">Chargement...</p>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto py-10 px-4 space-y-6 relative">
      
      {/* BARRE DE NAVIGATION HAUTE */}
      <div className="flex items-center justify-between mb-4">
        <button 
          onClick={() => navigate('/vendor/dashboard')}
          className="flex items-center gap-2 text-gray-500 hover:text-kongo-dark font-bold transition-colors group"
        >
          <div className="p-2 bg-white rounded-xl shadow-sm group-hover:shadow-md border border-gray-100">
            <ArrowLeft size={20} />
          </div>
          Retour au tableau de bord
        </button>

        {isRefreshing && (
          <div className="flex items-center gap-3 bg-white shadow-sm border border-gray-100 px-4 py-2 rounded-full animate-pulse">
            <RefreshCw size={14} className="animate-spin text-blue-600" />
            <span className="text-[10px] font-black uppercase text-gray-600">Synchronisation...</span>
          </div>
        )}
      </div>

      {/* STATS */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-gray-100 flex items-center gap-4">
          <div className="p-4 bg-green-50 text-green-600 rounded-2xl"><DollarSign /></div>
          <div>
            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Revenus Totaux</p>
            <p className="text-2xl font-black text-gray-900">
              {items.reduce((acc, curr) => acc + (curr.priceAtPurchase * curr.quantity), 0).toLocaleString()} $
            </p>
          </div>
        </div>
        <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-gray-100 flex items-center gap-4">
          <div className="p-4 bg-blue-50 text-blue-600 rounded-2xl"><Package /></div>
          <div>
            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">En cours de traitement</p>
            <p className="text-2xl font-black text-gray-900">
                {items.filter(i => i.status === 'PAID' || i.status === 'SHIPPED').length}
            </p>
          </div>
        </div>
      </div>

      {/* BARRE DE RECHERCHE ET FILTRES */}
      <div className="bg-white p-4 rounded-[2rem] shadow-sm border border-gray-100 flex flex-col md:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input 
            type="text"
            placeholder="Rechercher un produit..."
            className="w-full pl-12 pr-4 py-3 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-kongo-dark font-medium"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="flex items-center gap-3 bg-gray-50 px-4 py-1 rounded-2xl">
          <Filter size={18} className="text-gray-400" />
          <select 
            className="bg-transparent border-none focus:ring-0 font-bold text-sm text-gray-700"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="ALL">Tous les statuts</option>
            <option value="PAID">À expédier (PAID)</option>
            <option value="SHIPPED">En route (SHIPPED)</option>
            <option value="DELIVERED">Livrés (DELIVERED)</option>
            <option value="PENDING">En attente (PENDING)</option>
          </select>
        </div>
      </div>

      {/* SECTION 1 : CARTE */}
      <div className="bg-white rounded-[2.5rem] shadow-sm border border-gray-100 overflow-hidden">
        <button onClick={() => setIsMapSectionOpen(!isMapSectionOpen)} className="w-full p-6 flex justify-between items-center bg-gray-50/50">
          <div className="flex items-center gap-3">
            <MapPin className="text-kongo-red" />
            <h2 className="text-lg font-black text-gray-900">Localisation des livraisons ({mapItems.length})</h2>
          </div>
          {isMapSectionOpen ? <ChevronUp /> : <ChevronDown />}
        </button>
        
        {isMapSectionOpen && (
          <div className="h-[450px] w-full relative">
            <MapContainer center={[-4.325, 15.322]} zoom={12} className="h-full w-full z-0">
              <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
              <MapBoundsHandler items={mapItems} />
              {mapItems.map((item) => (
                <Marker key={`marker-${item.id}`} position={[item.order.latitude, item.order.longitude]} icon={item.status === 'PAID' ? icons.PAID : icons.SHIPPED}>
                  <Tooltip direction="top" offset={[0, -10]} opacity={1} sticky>
                    <div className="p-2 min-w-[180px]">
                      <p className="font-black text-gray-900 leading-tight mb-1">{item.order.client.nomComplet}</p>
                      <p className="text-[10px] text-gray-500 mb-2 truncate">{item.order.adresseLivraison}</p>
                      <div className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full inline-block ${item.status === 'PAID' ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'}`}>
                        {item.status}
                      </div>
                    </div>
                  </Tooltip>
                </Marker>
              ))}
            </MapContainer>
          </div>
        )}
      </div>

      {/* SECTION 2 : LISTE */}
      <div className="bg-white rounded-[2.5rem] shadow-sm border border-gray-100 overflow-hidden">
        <button onClick={() => setIsListSectionOpen(!isListSectionOpen)} className="w-full p-6 flex justify-between items-center bg-gray-50/50">
          <div className="flex items-center gap-3">
            <Package className="text-blue-600" />
            <h2 className="text-lg font-black text-gray-900">Liste des commandes ({filteredItems.length})</h2>
          </div>
          {isListSectionOpen ? <ChevronUp /> : <ChevronDown />}
        </button>

        {isListSectionOpen && (
          <div className="p-6 space-y-4">
            {filteredItems.length === 0 ? (
              <div className="text-center py-10">
                <p className="text-gray-400 font-bold">Aucun article ne correspond à votre recherche.</p>
              </div>
            ) : (
              filteredItems.map((item) => (
                <div key={item.id} className="flex flex-col lg:flex-row gap-6 p-6 border border-gray-100 rounded-[2rem] hover:border-gray-200 transition-all">
                  <div className="flex-1 flex items-start gap-4">
                    <div className={`h-12 w-12 rounded-2xl flex items-center justify-center font-black text-white shrink-0 ${item.status === 'PAID' ? 'bg-red-600' : 'bg-kongo-dark'}`}>
                      {item.quantity}
                    </div>
                    <div>
                      <h3 className="font-black text-gray-900 leading-tight">{item.product.nom}</h3>
                      <p className="text-[10px] text-gray-400 font-mono mt-1">ID: {item.id.substring(0,8)}</p>
                      
                      <div className="flex flex-wrap gap-2 mt-3">
                        <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase ${
                          item.status === 'PAID' ? 'bg-red-100 text-red-700' :
                          item.status === 'SHIPPED' ? 'bg-blue-100 text-blue-700' :
                          item.status === 'DELIVERED' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'
                        }`}>
                          {item.status}
                        </span>

                        {item.status === 'SHIPPED' && item.shippingDate && (
                          <div className="flex items-center gap-1.5 px-3 py-1 bg-blue-50 text-blue-600 rounded-full text-[10px] font-bold">
                            <Calendar size={12} /> Expédié le {formatDate(item.shippingDate)}
                          </div>
                        )}
                        {item.status === 'DELIVERED' && item.deliveryDate && (
                          <div className="flex items-center gap-1.5 px-3 py-1 bg-green-50 text-green-600 rounded-full text-[10px] font-bold">
                            <CheckCircle size={12} /> Livré le {formatDate(item.deliveryDate)}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex-1 space-y-1 border-l border-gray-100 pl-6">
                    <div className="flex items-center gap-2 text-sm font-bold text-gray-800"><User size={14} className="text-gray-400"/> {item.order.client.nomComplet}</div>
                    <div className="flex items-center gap-2 text-sm text-gray-500"><Phone size={14} className="text-gray-400"/> {item.order.client.telephone}</div>
                    <div className="flex items-center gap-2 text-sm text-gray-500 italic"><MapPin size={14} className="text-gray-400"/> {item.order.adresseLivraison}</div>
                  </div>

                  <div className="w-full lg:w-48 flex flex-col justify-center gap-2">
                    {item.status === 'PAID' && (
                      <button disabled={isRefreshing} onClick={() => handleShip(item.id)} className="bg-red-600 text-white py-3 rounded-xl font-bold text-sm flex items-center justify-center gap-2 hover:bg-red-700 transition-colors disabled:opacity-50">
                        <Truck size={16}/> Expédier
                      </button>
                    )}
                    {item.status === 'SHIPPED' && (
                      <button disabled={isRefreshing} onClick={() => handleDeliver(item.id)} className="bg-green-600 text-white py-3 rounded-xl font-bold text-sm flex items-center justify-center gap-2 hover:bg-green-700 transition-colors disabled:opacity-50">
                        <CheckCircle size={16}/> Livré
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default VendorOrders;