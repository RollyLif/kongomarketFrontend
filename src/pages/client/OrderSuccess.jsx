import { Link, useParams } from 'react-router-dom';
import { CheckCircle } from 'lucide-react';

const OrderSuccess = () => {
  const { id } = useParams();

  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center px-4 text-center">
      <div className="bg-green-100 p-6 rounded-full mb-6">
        <CheckCircle size={80} className="text-green-600" />
      </div>
      <h1 className="text-4xl font-bold text-gray-900 mb-2">Commande confirmée !</h1>
      <p className="text-gray-600 text-lg mb-8">
        Merci pour votre achat. Votre commande <span className="font-bold text-kongo-blue">#{id}</span> est en cours de préparation.
      </p>
      <div className="flex flex-col sm:flex-row gap-4">
        <Link to="/shop" className="bg-kongo-blue text-white px-8 py-3 rounded-xl font-bold">
          Continuer mes achats
        </Link>
        <Link to="/profile/orders" className="border-2 border-gray-200 px-8 py-3 rounded-xl font-bold hover:bg-gray-50">
          Voir mes commandes
        </Link>
      </div>
    </div>
  );
};

export default OrderSuccess;