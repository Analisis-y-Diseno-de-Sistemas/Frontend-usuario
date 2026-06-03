import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/layout/Layout';
import LoginPage from './pages/LoginPage';
import CatalogoPage from './pages/CatalogoPage';
import CarritoPage from './pages/CarritoPage';
import SolicitudesPage from './pages/SolicitudesPage';
import SolicitudDetailPage from './pages/SolicitudDetailPage';
import OrdenesPage from './pages/OrdenesPage';
import PagosPage from './pages/PagosPage';

const App: React.FC = () => {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <Routes>
            {/* Public */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/" element={<Navigate to="/catalogo" replace />} />

            {/* Protected — requires login */}
            <Route element={<ProtectedRoute />}>
              <Route element={<Layout><CatalogoPage /></Layout>} path="/catalogo" />
              <Route element={<Layout><CarritoPage /></Layout>} path="/carrito" />
              <Route element={<Layout><SolicitudesPage /></Layout>} path="/solicitudes" />
              <Route element={<Layout><SolicitudDetailPage /></Layout>} path="/solicitudes/:id" />
              <Route element={<Layout><OrdenesPage /></Layout>} path="/ordenes" />
              <Route element={<Layout><OrdenesPage /></Layout>} path="/ordenes/:id" />
              <Route element={<Layout><PagosPage /></Layout>} path="/pagos" />
            </Route>

            {/* 404 fallback */}
            <Route path="*" element={<Navigate to="/catalogo" replace />} />
          </Routes>
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  );
};

export default App;
