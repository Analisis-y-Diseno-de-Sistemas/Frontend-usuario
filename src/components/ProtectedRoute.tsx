import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Qué rutas puede ver cada rol
const ACCESO: Record<string, string[]> = {
  Compras:  ['/catalogo', '/carrito', '/solicitudes', '/ordenes', '/pagos', '/evaluacion'],
  Finanzas: ['/solicitudes', '/ordenes', '/pagos', '/contratos', '/presupuesto'],
  Gerencia: ['/solicitudes', '/ordenes', '/pagos', '/proveedores', '/productos', '/reportes', '/presupuesto'],
};

const ProtectedRoute: React.FC = () => {
  const { isAuthenticated, usuario } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) return <Navigate to="/login" replace />;

  const rutasPermitidas = ACCESO[usuario?.rol ?? ''] ?? [];
  const tieneAcceso = rutasPermitidas.some((r) => location.pathname.startsWith(r));

  if (!tieneAcceso) {
    // Redirigir a la primera ruta permitida
    return <Navigate to={rutasPermitidas[0] ?? '/login'} replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;