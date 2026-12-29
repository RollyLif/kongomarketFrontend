import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { ChevronLeft, ShoppingCart, ShieldCheck, Truck, Zap } from 'lucide-react';
import api from '../../api/axios';

const ProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  
  const { addToCart, clearCart } = useCart(); 
  const { user } = useAuth();

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const response = await api.get(`/products/${id}`);
        console.log(response);
        setProduct(response.data);
      } catch (err) {
        console.error("Erreur lors du chargement du produit", err);
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id]);

  const handleAddToCart = () => {
    addToCart(product, quantity);
  };

  const handleBuyNow = () => {
      // Option choisie : On vide le panier pour ne commander QUE ce produit
      clearCart(); 
      addToCart(product, quantity);

      if (!user) {
        // Redirection vers login avec retour vers checkout après connexion
        navigate('/login', { state: { from: '/checkout' } });
      } else {
        navigate('/checkout');
      }
  };

  const maxAllowed = product?.quantifiable ? product.stock : 10;

  if (loading) return <div className="h-screen flex justify-center items-center">Chargement...</div>;
  if (!product) return <div className="text-center py-20">Produit non trouvé.</div>;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <button 
        onClick={() => navigate(-1)}
        className="flex items-center text-gray-600 hover:text-kongo-blue mb-8 transition-colors"
      >
        <ChevronLeft size={20} />
        <span>Retour à la boutique</span>
      </button>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
        <div className="relative w-full aspect-square max-h-[600px] rounded-3xl overflow-hidden bg-white border border-gray-100">
          <img src={product.imageUrl} alt={product.nom} className="absolute inset-0 w-full h-full object-cover" />
        </div>

        <div className="flex flex-col">
          <span className="text-kongo-blue font-bold tracking-widest text-sm uppercase mb-2">
            {product.category?.nom}
          </span>
          <h1 className="text-4xl font-extrabold text-gray-900 mb-4">{product.nom}</h1>
          
          <div className="flex items-center gap-4 mb-6">
            <span className="text-3xl font-bold text-kongo-red">{product.prix} $</span>
            <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
              (!product.quantifiable || product.stock > 0) 
                ? 'bg-green-100 text-green-700' 
                : 'bg-red-100 text-red-700'
            }`}>
              {(!product.quantifiable || product.stock > 0) ? 'En Stock' : 'Rupture de stock'}
            </span>
          </div>

          <p className="text-gray-600 leading-relaxed mb-8 text-lg">{product.description}</p>

          <div className="flex flex-col gap-4 mt-auto">
            <div className="flex items-center gap-4">
              <div className="flex items-center border rounded-xl overflow-hidden">
                <button 
                  onClick={() => setQuantity(Math.max(1, quantity - 1))} 
                  className="px-4 py-2 hover:bg-gray-100 transition-colors"
                  disabled={quantity <= 1}
                >
                  -
                </button>
                
                <span className="px-4 py-2 font-bold w-12 text-center border-x">
                  {quantity}
                </span>
                
                <button 
                  onClick={() => setQuantity(Math.min(maxAllowed, quantity + 1))} 
                  className="px-4 py-2 hover:bg-gray-100 transition-colors"
                  disabled={quantity >= maxAllowed}
                >
                  +
                </button>
              </div>
              {product.quantifiable && (
                <p className="text-sm text-gray-400">
                  {product.stock} {product.unit?.nom || 'unités'} disponibles
                </p>
              )}
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
                <button 
                onClick={handleAddToCart}
                className="flex-1 bg-white border-2 border-kongo-blue text-kongo-blue hover:bg-blue-50 py-4 rounded-2xl font-bold flex items-center justify-center gap-3 transition-all">
                <ShoppingCart size={22} />
                Ajouter au panier
                </button>

                <button 
                onClick={handleBuyNow}
                className="flex-1 bg-kongo-red text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-3 hover:bg-opacity-90 shadow-lg shadow-red-100 transition-all"
                >
                <Zap size={22} fill="currentColor" />
                Commander maintenant
                </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 mt-10 pt-10 border-t border-gray-100">
            <div className="flex items-center gap-3 text-sm text-gray-500">
              <Truck className="text-kongo-blue" size={20} />
              <span>Livraison rapide</span>
            </div>
            <div className="flex items-center gap-3 text-sm text-gray-500">
              <ShieldCheck className="text-kongo-blue" size={20} />
              <span>Garantie Qualité</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetails;