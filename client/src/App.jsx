import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import AuthProvider, { useAuth } from './contexts/AuthProvider';
import { ThemeProvider } from './context/ThemeContext';
import Navbar from './components/Navbar/Navbar';
import Footer from './components/Footer/Footer';
import Home from './pages/Home/Home';
import Explore from './pages/Explore/Explore';
import ProductDetail from './pages/ProductDetail/ProductDetail';
import Cart from './pages/Cart/Cart';
import Login from './pages/Login/Login';
import Register from './pages/Register/Register';
import UserDashboard from './pages/Dashboard/UserDashboard';
import AdminDashboard from './pages/Dashboard/AdminDashboard';
import Wishlist from './pages/Wishlist/Wishlist';
import CustomBuilder from './pages/CustomBuilder/CustomBuilder';
import Subscribe from './pages/Subscribe/Subscribe';
import NotFound from './pages/NotFound/NotFound';
import PrivateRoute from './routes/PrivateRoute';
import AdminRoute from './routes/AdminRoute';
import { syncCart } from './services/api';
import './App.css';

const AppContent = () => {
  const { user, dbUser, isAdmin } = useAuth();
  const [cart, setCart] = useState([]);
  const [isInitialLoad, setIsInitialLoad] = useState(true);

  // Load cart from database when user logs in
  useEffect(() => {
    if (dbUser?.savedCart && isInitialLoad) {
      setCart(dbUser.savedCart);
      setIsInitialLoad(false);
    } else if (!user) {
      setCart([]);
      setIsInitialLoad(true);
    }
  }, [dbUser, user, isInitialLoad]);

  // Sync cart to database when it changes
  useEffect(() => {
    if (user && !isInitialLoad) {
      const debounce = setTimeout(() => {
        syncCart(user.email, cart).catch(console.error);
      }, 1000);
      return () => clearTimeout(debounce);
    }
  }, [cart, user, isInitialLoad]);

  const handleAddToCart = (item) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.productId === item.productId);
      if (existing) {
        return prev.map((i) =>
          i.productId === item.productId
            ? { ...i, quantity: i.quantity + item.quantity }
            : i
        );
      }
      return [...prev, item];
    });
  };

  return (
    <Router>
      <div className="app-wrapper">
        <Navbar cartCount={cart.reduce((sum, i) => sum + i.quantity, 0)} />
        <main className="main-content">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/explore" element={<Explore />} />
            <Route path="/product/:id" element={<ProductDetail onAddToCart={handleAddToCart} />} />
            <Route
              path="/cart"
              element={
                <PrivateRoute>
                  <Cart cart={cart} setCart={setCart} />
                </PrivateRoute>
              }
            />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route
              path="/dashboard"
              element={
                <PrivateRoute>
                  {isAdmin ? <Navigate to="/dashboard/admin" replace /> : <UserDashboard setCart={setCart} />}
                </PrivateRoute>
              }
            />
            <Route
              path="/dashboard/admin"
              element={
                <AdminRoute>
                  <AdminDashboard />
                </AdminRoute>
              }
            />
            <Route
              path="/wishlist"
              element={
                <PrivateRoute>
                  <Wishlist />
                </PrivateRoute>
              }
            />
            <Route path="/custom-candle" element={<CustomBuilder setCart={setCart} />} />
            <Route path="/subscribe" element={<Subscribe setCart={setCart} />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </Router>
  );
};

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
