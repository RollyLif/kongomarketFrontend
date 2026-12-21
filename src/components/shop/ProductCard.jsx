import { ShoppingCart, Eye } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCart } from '../../context/CartContext'; // 1. Importez le hook

const ProductCard = ({ product }) => {
  const { addToCart } = useCart(); // 2. Récupérez la fonction

  // 3. Fonction pour gérer l'ajout sans déclencher le lien de la carte
  const handleAddToCart = (e) => {
    e.preventDefault(); // Empêche la navigation vers la page détail
    e.stopPropagation(); // Empêche l'événement de remonter au Link parent
    addToCart(product);
  };

  return (
    <Link to={`/product/${product.id}`} className="group">
      <div className="group bg-white rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden border border-gray-100 flex flex-col h-full">
        
        {/* --- IMAGE SECTION --- */}
        <div className="relative overflow-hidden aspect-square">
          <span className="absolute top-3 left-3 z-10 bg-white/90 backdrop-blur-sm text-kongo-blue text-[10px] font-bold px-2 py-1 rounded-lg uppercase tracking-wider shadow-sm">
            {product.category?.nom || "Général"}
          </span>
          
          <img
            src={product.imageUrl || 'https://via.placeholder.com/400'}
            alt={product.nom}
            className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-500"
          />

          <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-3">
            <button className="bg-white p-3 rounded-full text-kongo-blue hover:bg-kongo-blue hover:text-white transition-colors shadow-lg">
              <Eye size={20} />
            </button>
          </div>
        </div>

        {/* --- CONTENT SECTION --- */}
        <div className="p-5 flex flex-col flex-grow">
          <div className="flex-grow">
            <h3 className="text-gray-800 font-semibold text-lg mb-1 line-clamp-1 group-hover:text-kongo-blue transition-colors">
              {product.nom}
            </h3>
            <p className="text-gray-500 text-sm line-clamp-2 mb-4 leading-relaxed">
              {product.description}
            </p>
          </div>

          <div className="flex items-center justify-between mt-auto">
            <div className="flex flex-col">
              <span className="text-xs text-gray-400 uppercase font-medium">Prix</span>
              <span className="text-xl font-bold text-kongo-red">
                {product.prix?.toLocaleString()} $
              </span>
            </div>

            {/* 4. Bouton avec handleAddToCart */}
            <button 
              onClick={handleAddToCart}
              className="bg-kongo-blue hover:bg-opacity-90 text-white p-3 rounded-xl transition-all active:scale-95 shadow-md shadow-blue-100"
              title="Ajouter au panier"
            >
              <ShoppingCart size={22} />
            </button>
          </div>
        </div>
        
        {product.stock <= 5 && product.stock > 0 && (
          <div className="bg-orange-50 text-orange-600 text-[10px] text-center py-1 font-medium">
            Plus que {product.stock} articles en stock !
          </div>
        )}
      </div>
    </Link>
  );
};

export default ProductCard;