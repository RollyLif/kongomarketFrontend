import { createContext, useContext, useState } from 'react';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState([]);

  const addToCart = (product, amount = 1) => {
    setCartItems((prev) => {
      const existing = prev.find(item => item.id === product.id);
      
      if (existing) {
        // Si le produit existe, on AJOUTE la nouvelle quantité à l'ancienne
        return prev.map(item => 
          item.id === product.id 
            ? { ...item, quantity: item.quantity + Number(amount) } 
            : item
        );
      }
      
      // Si c'est un nouveau produit, on utilise la quantité reçue (amount)
      return [...prev, { ...product, quantity: Number(amount) }];
    });
  };

  const clearCart = () => {
    setCartItems([]);
  };

  const updateQuantity = (id, qte) => {
    if (qte < 1) return;
    setCartItems(prev => prev.map(item => item.id === id ? { ...item, quantity: qte } : item));
  };

  const removeFromCart = (id) => {
    setCartItems(prev => prev.filter(item => item.id !== id));
  };

  const getCartTotal = () => {
  return cartItems.reduce((total, item) => {
    // On s'assure que prix et quantité sont bien des nombres
    const price = Number(item.prix) || 0;
    const qty = Number(item.quantity) || 0;
    return total + (price * qty);
  }, 0);
};


  // Calcul du nombre d'articles pour le badge de la Navbar
  const cartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <CartContext.Provider value={{ 
      cartItems, 
      addToCart, 
      removeFromCart, 
      updateQuantity, 
      getCartTotal,
      cartCount,
      clearCart // Ajouté pour faciliter l'affichage dans la Navbar
    }}>
      {children}
    </CartContext.Provider>
  );
};

// 2. IL MANQUAIT CECI : L'export du hook personnalisé
export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart doit être utilisé à l'intérieur d'un CartProvider");
  }
  return context;
};