
import { useState } from 'react';
import { Routes, Route } from 'react-router-dom';

import ScrollToTop from './components/ScrollToTop';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import CartPanel from './components/CartPanel';
import FavoritesPanel from './components/FavoritesPanel';
import Toast from './components/Toast';

import Home from './pages/Home';
import Catalog from './pages/Catalog';
import ProductDetail from './pages/ProductDetail';
import Contact from './pages/Contact';
import AdminProductForm from './pages/AdminProductForm';
import AdminProducts from './pages/AdminProducts';

import {
  CART_STORAGE_KEY,
  FAVORITES_STORAGE_KEY,
  CartProvider,
} from './context/CartContext';

import { AuthProvider, useAuth } from './context/AuthContext';

import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Register from './pages/Register';
import Profile from './pages/Profile';
import MyOrders from './pages/MyOrders';
import Checkout from './pages/Checkout';

// Carga el carrito y los favoritos correspondientes a una sesión.
function CartSession({ storageKey, favoritesStorageKey }) {
  const [cart, setCart] = useState(() => {
    try {
      const stored = localStorage.getItem(storageKey);
      const parsed = stored ? JSON.parse(stored) : [];

      return Array.isArray(parsed) ? parsed.map(String) : [];
    } catch {
      return [];
    }
  });

  return (
    <CartProvider
      cart={cart}
      setCart={setCart}
      storageKey={storageKey}
      favoritesStorageKey={favoritesStorageKey}
    >
      <>
        <ScrollToTop />

        <Navbar cartCount={cart.length} />

        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/catalogo" element={<Catalog />} />
          <Route path="/productos" element={<Catalog />} />
          <Route path="/productos/:id" element={<ProductDetail />} />
          <Route path="/contacto" element={<Contact />} />

          <Route path="/login" element={<Login />} />
          <Route path="/registro" element={<Register />} />

          <Route
            path="/perfil"
            element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            }
          />

          <Route
            path="/mis-pedidos"
            element={
              <ProtectedRoute>
                <MyOrders />
              </ProtectedRoute>
            }
          />

          <Route
            path="/checkout"
            element={
              <ProtectedRoute>
                <Checkout />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/productos"
            element={
              <ProtectedRoute requiredRole="admin">
                <AdminProducts />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/crear-producto"
            element={
              <ProtectedRoute requiredRole="admin">
                <AdminProductForm />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/editar-producto/:id"
            element={
              <ProtectedRoute requiredRole="admin">
                <AdminProductForm />
              </ProtectedRoute>
            }
          />
        </Routes>

        <Footer />
        <CartPanel />
        <FavoritesPanel />
        <Toast />
      </>
    </CartProvider>
  );
}

// Determina las claves de almacenamiento según el usuario autenticado.
function AppContent() {
  const { user, token } = useAuth();

  const userSuffix =
    token && user?.id ? `:${user.id}` : '';

  const storageKey = `${CART_STORAGE_KEY}${userSuffix}`;

  const favoritesStorageKey =
    `${FAVORITES_STORAGE_KEY}${userSuffix}`;

  return (
    <CartSession
      key={storageKey}
      storageKey={storageKey}
      favoritesStorageKey={favoritesStorageKey}
    />
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
