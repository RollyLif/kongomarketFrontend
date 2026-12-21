import { useNavigate, Link } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { Trash2, Plus, Minus, ShoppingBag } from 'lucide-react';

const Cart = () => {
  // Assurez-vous que ces noms correspondent bien à ce que votre CartContext exporte
  const { cartItems = [], removeFromCart, updateQuantity, getCartTotal } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  if (cartItems.length === 0) {
    return (
      <div className="text-center py-20">
        <ShoppingBag size={64} className="mx-auto text-gray-300 mb-4" />
        <h2 className="text-2xl font-bold text-gray-900">Votre panier est vide</h2>
        <Link to="/shop" className="text-kongo-blue font-semibold hover:underline mt-4 inline-block">
          Retourner à la boutique
        </Link>
      </div>
    );
  }

  const handleProceedToCheckout = () => {
    if (user) {
      navigate('/checkout');
    } else {
      navigate('/login', { state: { from: '/checkout' } });
    }
  };

  return (
    <div className="py-10 max-w-5xl mx-auto px-4">
      <h1 className="text-3xl font-bold mb-10">Mon Panier</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* Liste des produits */}
        <div className="lg:col-span-2 space-y-4">
          {cartItems.map((item) => (
            <div key={item.id} className="flex items-center gap-4 bg-white p-4 rounded-2xl border border-gray-100 shadow-sm">
              <img 
                src={item.imageUrl || 'https://via.placeholder.com/400'} 
                className="w-24 h-24 object-cover rounded-xl" 
                alt={item.nom} 
              />
              <div className="flex-grow">
                {/* CORRECTION : item.nom au lieu de item.name */}
                <h3 className="font-bold text-gray-900">{item.nom}</h3>
                {/* CORRECTION : item.prix au lieu de item.price */}
                <p className="text-kongo-red font-bold">
                  {item.prix?.toLocaleString()} $
                </p>
              </div>
              
              <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden">
                <button 
                  onClick={() => updateQuantity(item.id, item.quantity - 1)} 
                  className="p-2 hover:bg-gray-100 text-gray-600 transition-colors"
                >
                  <Minus size={16}/>
                </button>
                <span className="px-3 font-bold text-gray-800">{item.quantity}</span>
                <button 
                  onClick={() => updateQuantity(item.id, item.quantity + 1)} 
                  className="p-2 hover:bg-gray-100 text-gray-600 transition-colors"
                >
                  <Plus size={16}/>
                </button>
              </div>

              <button 
                onClick={() => removeFromCart(item.id)} 
                className="text-gray-400 hover:text-red-500 transition-colors p-2"
              >
                <Trash2 size={20} />
              </button>
            </div>
          ))}
        </div>

        {/* Résumé de la commande */}
        <div className="bg-gray-50 p-6 rounded-3xl h-fit border border-gray-100 sticky top-24">
          <h2 className="text-xl font-bold mb-6">Résumé</h2>
          <div className="space-y-4 mb-6">
            <div className="flex justify-between text-gray-600">
              <span>Sous-total</span>
              <span className="font-semibold">{getCartTotal()?.toLocaleString()} $</span>
            </div>
            <div className="flex justify-between text-gray-600">
              <span>Livraison</span>
              <span className="text-green-600 font-medium">Gratuite</span>
            </div>
            <div className="border-t border-gray-200 pt-4 flex justify-between font-bold text-xl">
              <span>Total</span>
              <span className="text-kongo-blue">{getCartTotal()?.toLocaleString()} $</span>
            </div>
          </div>
          <button 
            onClick={handleProceedToCheckout}
            className="w-full bg-kongo-blue text-white py-4 rounded-2xl font-bold shadow-lg shadow-blue-100 hover:bg-opacity-90 transition-all active:scale-[0.98]"
          >
            Passer la commande
          </button>
        </div>
      </div>
    </div>
  );
};

export default Cart;