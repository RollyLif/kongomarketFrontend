import React, { useEffect, useState } from 'react';
import api from '../../api/axios';
import { Link } from 'react-router-dom';
import { 
  TrendingUp, 
  ShoppingBag, 
  Package, 
  ArrowRight, 
  DollarSign,
  AlertCircle,
  Calendar as CalendarIcon
} from 'lucide-react';
import { toast } from 'react-hot-toast';

// Imports pour Chart.js
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Line } from 'react-chartjs-2';

// Enregistrement des composants Chart.js
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const VendorDashboard = () => {
  const [stats, setStats] = useState({ totalRevenue: 0, totalOrders: 0 });
  const [chartData, setChartData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [chartLoading, setChartLoading] = useState(false);

  // Intervalle de dates (par défaut : les 30 derniers jours)
  const [dateRange, setDateRange] = useState({
    start: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    end: new Date().toISOString().split('T')[0]
  });

  // 1. Charger les stats globales (Totaux)
  const fetchGlobalStats = async () => {
    try {
      const res = await api.get('/vendor/stats');
      setStats(res.data);
    } catch (err) {
      toast.error("Erreur lors du chargement des totaux");
    }
  };

  // 2. Charger les données du graphique (Intervalle)
  const fetchRangeStats = async () => {
    setChartLoading(true);
    try {
      const startISO = `${dateRange.start}T00:00:00`;
      const endISO = `${dateRange.end}T23:59:59`;
      const res = await api.get(`/vendor/stats/range?start=${startISO}&end=${endISO}`);
      setChartData(res.data);
    } catch (err) {
      console.error("Erreur graphique", err);
    } finally {
      setChartLoading(false);
    }
  };

  useEffect(() => {
    const initDashboard = async () => {
      await fetchGlobalStats();
      setLoading(false);
    };
    initDashboard();
  }, []);

  useEffect(() => {
    fetchRangeStats();
  }, [dateRange]);

  // Configuration du graphique
  const chartConfig = {
    labels: chartData.map(d => new Date(d.date).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' })),
    datasets: [
      {
        fill: true,
        label: 'Revenus ($)',
        data: chartData.map(d => d.revenue),
        borderColor: '#E11D48', // Kongo Red
        backgroundColor: 'rgba(225, 29, 72, 0.1)',
        tension: 0.4,
        pointRadius: 4,
        pointBackgroundColor: '#E11D48',
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#1F2937',
        padding: 12,
        titleFont: { size: 14, weight: 'bold' },
        callbacks: {
          label: (context) => `Revenu : ${context.parsed.y} $`
        }
      }
    },
    scales: {
      y: { 
        beginAtZero: true, 
        grid: { color: '#F3F4F6' },
        ticks: { callback: (value) => value + ' $' }
      },
      x: { grid: { display: false } }
    }
  };

  if (loading) return <div className="p-20 text-center font-bold text-gray-400 animate-pulse">Initialisation du Dashboard...</div>;

  return (
    <div className="max-w-7xl mx-auto py-10 px-4">
      
      {/* HEADER AVEC SÉLECTEUR DE DATES */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-10 gap-6">
        <div>
          <h1 className="text-4xl font-black text-gray-900 tracking-tight">Espace Vendeur</h1>
          <p className="text-gray-500 font-medium">Analysez vos ventes et gérez votre catalogue.</p>
        </div>

        <div className="flex items-center gap-3 bg-white p-2 rounded-[1.5rem] shadow-sm border border-gray-100">
          <div className="flex items-center gap-2 px-3 py-2 bg-gray-50 rounded-xl">
            <CalendarIcon size={16} className="text-gray-400" />
            <input 
              type="date" 
              value={dateRange.start}
              onChange={(e) => setDateRange({...dateRange, start: e.target.value})}
              className="bg-transparent text-xs font-bold outline-none text-gray-700"
            />
            <span className="text-gray-300 mx-1">au</span>
            <input 
              type="date" 
              value={dateRange.end}
              onChange={(e) => setDateRange({...dateRange, end: e.target.value})}
              className="bg-transparent text-xs font-bold outline-none text-gray-700"
            />
          </div>
        </div>
      </div>

      {/* GRILLE DES STATS */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-10">
        <div className="bg-gradient-to-br from-kongo-dark to-gray-800 p-8 rounded-[2.5rem] text-white shadow-xl relative overflow-hidden group">
            <div className="relative z-10">
                <div className="flex justify-between items-start mb-4">
                    <div className="p-3 bg-white/10 rounded-2xl"><DollarSign className="text-kongo-blue" size={28} /></div>
                    <TrendingUp className="text-green-400" size={20} />
                </div>
                <p className="text-gray-400 text-xs font-bold uppercase tracking-widest">Chiffre d'Affaires Total</p>
                <h2 className="text-4xl font-black mt-2">{stats.totalRevenue.toLocaleString()} $</h2>
            </div>
            <div className="absolute -right-10 -bottom-10 w-40 h-40 bg-white/5 rounded-full blur-3xl group-hover:bg-white/10 transition-all"></div>
        </div>

        <div className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm">
          <div className="p-3 bg-blue-50 w-fit rounded-2xl mb-4"><ShoppingBag className="text-blue-600" size={28} /></div>
          <p className="text-gray-400 text-xs font-bold uppercase tracking-widest">Commandes Reçues</p>
          <h2 className="text-4xl font-black text-gray-900 mt-2">{stats.totalOrders}</h2>
        </div>

        <div className="bg-orange-50 p-8 rounded-[2.5rem] border border-orange-100 flex flex-col justify-center">
          <div className="flex items-center gap-3 text-orange-700 mb-2">
            <AlertCircle size={20} />
            <span className="font-bold">Conseil Vendeur</span>
          </div>
          <p className="text-orange-600/80 text-sm font-medium leading-relaxed">
            Les produits avec des images de haute qualité se vendent 2x plus vite.
          </p>
        </div>
      </div>

      {/* SECTION GRAPHIQUE */}
      <div className="bg-white p-8 rounded-[3rem] border border-gray-100 shadow-sm mb-10">
        <div className="flex justify-between items-center mb-8">
            <h3 className="text-xl font-black text-gray-900">Évolution des revenus</h3>
            {chartLoading && <div className="text-xs font-bold text-kongo-red animate-pulse">Mise à jour...</div>}
        </div>
        
        <div className="h-[350px] w-full">
            {chartData.length > 0 ? (
                <Line data={chartConfig} options={chartOptions} />
            ) : (
                <div className="h-full flex flex-col items-center justify-center text-gray-400 gap-2">
                    <Package size={48} className="opacity-20" />
                    <p className="font-bold">Aucune donnée pour cette période</p>
                </div>
            )}
        </div>
      </div>

      {/* ACTIONS RAPIDES */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Link to="/vendor/products" className="group bg-white p-8 rounded-[2.5rem] border border-gray-100 hover:border-kongo-red transition-all flex justify-between items-center shadow-sm">
          <div className="flex items-center gap-6">
            <div className="p-4 bg-gray-50 rounded-2xl group-hover:bg-kongo-red/10 transition-colors">
              <Package className="text-gray-400 group-hover:text-kongo-red" size={32} />
            </div>
            <div>
              <h4 className="text-lg font-black text-gray-900">Catalogue Produits</h4>
              <p className="text-sm text-gray-500 font-medium">Gérer vos articles et stocks.</p>
            </div>
          </div>
          <ArrowRight className="text-gray-300 group-hover:text-kongo-red group-hover:translate-x-2 transition-all" />
        </Link>

        <Link to="/vendor/orders" className="group bg-white p-8 rounded-[2.5rem] border border-gray-100 hover:border-kongo-blue transition-all flex justify-between items-center shadow-sm">
          <div className="flex items-center gap-6">
            <div className="p-4 bg-gray-50 rounded-2xl group-hover:bg-kongo-blue/10 transition-colors">
              <ShoppingBag className="text-gray-400 group-hover:text-kongo-blue" size={32} />
            </div>
            <div>
              <h4 className="text-lg font-black text-gray-900">Suivi des Ventes</h4>
              <p className="text-sm text-gray-500 font-medium">Commandes clients et expéditions.</p>
            </div>
          </div>
          <ArrowRight className="text-gray-300 group-hover:text-kongo-blue group-hover:translate-x-2 transition-all" />
        </Link>
      </div>
    </div>
  );
};

export default VendorDashboard;