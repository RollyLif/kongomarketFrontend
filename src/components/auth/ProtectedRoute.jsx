import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const ProtectedRoute = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-kongo-blue"></div>
      </div>
    );
  }

  // Si pas d'utilisateur, on redirige vers /login
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Si l'utilisateur est connecté, on affiche le contenu de la route (Outlet)
  return <Outlet />;
};

export default ProtectedRoute;