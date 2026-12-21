import React, { useEffect, useState } from 'react';
import api from '../../api/axios';
import ProductCard from '../../components/shop/ProductCard';
import { Search, Filter, ChevronLeft, ChevronRight, SlidersHorizontal } from 'lucide-react';
import { toast } from 'react-hot-toast';

const Shop = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // États pour les filtres et la pagination
  const [filters, setFilters] = useState({
    keyword: '',
    categorie: '',
    minPrix: '',
    maxPrix: '',
    page: 0,
    size: 12
  });
  const [totalPages, setTotalPages] = useState(0);

  // Charger les catégories pour le menu déroulant
  useEffect(() => {
    api.get('/products/categories').then(res => setCategories(res.data));
  }, []);

  // Charger les produits quand les filtres ou la page changent
  useEffect(() => {
    fetchProducts();
  }, [filters.page, filters.categorie]);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const response = await api.get('/products', {
        params: {
          keyword: filters.keyword || null,
          categorie: filters.categorie || null,
          minPrix: filters.minPrix || null,
          maxPrix: filters.maxPrix || null,
          page: filters.page,
          size: filters.size
        }
      });
      setProducts(response.data.content);
      setTotalPages(response.data.totalPages);
    } catch (err) {
      toast.error("Erreur lors de la récupération des produits");
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setFilters({ ...filters, page: 0 });
    fetchProducts();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      {/* BARRE DE RECHERCHE ET FILTRES */}
      <div className="bg-white p-6 rounded-[2.5rem] shadow-sm border border-gray-100 mb-10">
        <form onSubmit={handleSearch} className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* Recherche par mot-clé */}
          <div className="relative col-span-1 md:col-span-1">
            <Search className="absolute left-4 top-3.5 text-gray-400" size={18} />
            <input 
              type="text" placeholder="Que cherchez-vous ?"
              className="w-full pl-12 pr-4 py-3 bg-gray-50 border-none rounded-2xl outline-none focus:ring-2 focus:ring-kongo-blue font-medium"
              value={filters.keyword}
              onChange={(e) => setFilters({...filters, keyword: e.target.value})}
            />
          </div>

          {/* Filtre Catégorie */}
          <div className="relative">
            <Filter className="absolute left-4 top-3.5 text-gray-400" size={18} />
            <select 
              className="w-full pl-12 pr-4 py-3 bg-gray-50 border-none rounded-2xl outline-none focus:ring-2 focus:ring-kongo-blue font-bold appearance-none"
              value={filters.categorie}
              onChange={(e) => setFilters({...filters, categorie: e.target.value, page: 0})}
            >
              <option value="">Tous les rayons</option>
              {categories.map(cat => (
                <option key={cat.id} value={cat.nom}>{cat.nom}</option>
              ))}
            </select>
          </div>

          {/* Prix Min/Max */}
          <div className="flex gap-2">
            <input 
              type="number" placeholder="Prix Min"
              className="w-1/2 px-4 py-3 bg-gray-50 border-none rounded-2xl outline-none focus:ring-2 focus:ring-kongo-blue font-medium"
              value={filters.minPrix}
              onChange={(e) => setFilters({...filters, minPrix: e.target.value})}
            />
            <input 
              type="number" placeholder="Prix Max"
              className="w-1/2 px-4 py-3 bg-gray-50 border-none rounded-2xl outline-none focus:ring-2 focus:ring-kongo-blue font-medium"
              value={filters.maxPrix}
              onChange={(e) => setFilters({...filters, maxPrix: e.target.value})}
            />
          </div>

          {/* Bouton de validation */}
          <button type="submit" className="bg-kongo-red text-white rounded-2xl font-black hover:bg-kongo-dark transition-all flex items-center justify-center gap-2">
            <SlidersHorizontal size={18} /> Filtrer
          </button>
        </form>
      </div>

      {/* GRILLE DE PRODUITS */}
      {loading ? (
        <div className="text-center py-20 font-bold text-gray-400">Chargement des produits...</div>
      ) : products.length > 0 ? (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {products.map(product => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          {/* PAGINATION */}
          {totalPages > 1 && (
            <div className="flex justify-center items-center gap-4 mt-16">
              <button 
                disabled={filters.page === 0}
                onClick={() => setFilters({...filters, page: filters.page - 1})}
                className="p-3 rounded-xl bg-white border border-gray-100 disabled:opacity-30 hover:text-kongo-red transition-all"
              >
                <ChevronLeft />
              </button>
              
              <span className="font-black text-gray-900">
                Page {filters.page + 1} sur {totalPages}
              </span>

              <button 
                disabled={filters.page >= totalPages - 1}
                onClick={() => setFilters({...filters, page: filters.page + 1})}
                className="p-3 rounded-xl bg-white border border-gray-100 disabled:opacity-30 hover:text-kongo-red transition-all"
              >
                <ChevronRight />
              </button>
            </div>
          )}
        </>
      ) : (
        <div className="text-center py-20 bg-gray-50 rounded-[3rem]">
          <p className="text-xl font-black text-gray-400">Aucun produit ne correspond à votre recherche.</p>
        </div>
      )}
    </div>
  );
};

export default Shop;