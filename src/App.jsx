import { Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { useAuth } from './context/AuthContext';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import Home from './pages/client/Home';
import Login from './pages/auth/Login';
import Shop from './pages/client/Shop';
import Cart from './pages/client/Cart';
import AdminOrders from './pages/admin/AdminOrders';
import UserOrders from './pages/client/UserOrders';
import OrderSuccess from './pages/client/OrderSuccess';
import Checkout from './pages/client/Checkout';
import ProductDetails from './pages/client/ProductDetails';
import VendorProducts from './pages/vendor/VendorProducts';
import VendorOrders from './pages/vendor/VendorOrder';
import VendorDashboard from './pages/vendor/VendorDashboard';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminUsers from './pages/admin/AdminUsers';
import AdminCategories from './pages/admin/AdminCategories';
import AdminUnits from './pages/admin/AdminUnits';
import ProtectedRoute from './components/auth/ProtectedRoute';
import Register from './pages/auth/Register';
import VerifyOtp from './pages/auth/VerifyOtp';
import ResetPassword from './pages/auth/ResetPassword';
import ForgotPassword from './pages/auth/ForgotPassword';
import NotFound from './pages/auth/NotFound';

const Profile = () => <h1 className="py-10 text-2xl text-center">Mon Profil (Page Protégée)</h1>;

function App() {
  // 2. Récupérez l'utilisateur et l'état de chargement depuis le contexte
  const { user, loading } = useAuth();

  // 3. Gestion du chargement : évite de rediriger l'utilisateur 
  // pendant que le serveur vérifie le cookie au rafraîchissement de la page.
  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-kongo-red"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-kongo-light flex flex-col">
      <Toaster 
        position="top-center"
        toastOptions={{
          duration: 4000,
          style: { borderRadius: '12px', background: '#333', color: '#fff' },
        }}
      />
      
      <Navbar />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full flex-grow">
        <Routes>
          {/* --- ROUTES PUBLIQUES --- */}
          <Route path="/" element={<Shop/>} />
          <Route path="/login" element={<Login/>} />
          <Route path="/shop" element={<Shop/>} />
          <Route path="/product/:id" element={<ProductDetails />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/register" element={<Register />} />
          <Route path="/verify-otp" element={<VerifyOtp />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />


          {/* --- ROUTES PROTÉGÉES --- */}
          <Route element={<ProtectedRoute />}>
            <Route path="/profile" element={<Profile />}/>
            <Route path="/orders" element={<UserOrders />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/order-success/:id" element={<OrderSuccess />} />
            <Route path="/vendor/products" element={user?.role === 'VENDEUR' ? <VendorProducts /> : <Navigate to="/" replace />} />
            <Route path="/vendor/orders" element={user?.role === 'VENDEUR' ? <VendorOrders /> : <Navigate to="/" replace />} />
            <Route path="/vendor/dashboard" element={user?.role === 'VENDEUR' ? <VendorDashboard /> : <Navigate to="/" />} />
            
            {/* 4. Utilisation du rôle de l'utilisateur du contexte */}
            <Route path="/admin/orders" element={user?.role === 'ADMIN' ? <AdminOrders /> : <Navigate to="/" replace />} />
            <Route path="/admin/dashboard" element={user?.role === 'ADMIN' ? <AdminDashboard /> : <Navigate to="/" replace /> } />
            <Route path="/admin/users" element={user?.role === 'ADMIN' ? <AdminUsers /> : <Navigate to="/" replace />} />
            <Route path="/admin/categories" element={ user?.role === 'ADMIN' ? <AdminCategories /> : <Navigate to="/" replace /> } />
            <Route path="/admin/units" element={ user?.role === 'ADMIN' ? <AdminUnits /> : <Navigate to="/" replace /> } />
          </Route>
          
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      
      <Footer/>
    </div>
  );
}

export default App;