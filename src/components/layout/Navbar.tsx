import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ShoppingCart, ClipboardList, LogOut, Menu, X, User, ChevronDown } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';

const Navbar: React.FC = () => {
  const { usuario, logout } = useAuth();
  const { totalItems } = useCart();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // Reemplaza el array navLinks por esto:
const todosLosLinks = [
  { to: '/catalogo',   label: 'Catálogo',    roles: ['Compras'] },
  { to: '/solicitudes',label: 'Solicitudes', roles: ['Compras', 'Finanzas', 'Gerencia'] },
  { to: '/ordenes',    label: 'Órdenes',     roles: ['Compras', 'Finanzas', 'Gerencia'] },
  { to: '/pagos',      label: 'Pagos',       roles: ['Compras', 'Finanzas', 'Gerencia'] },
  { to: '/proveedores',label: 'Proveedores', roles: ['Gerencia'] },
  { to: '/productos',  label: 'Productos',   roles: ['Gerencia'] },
  { to: '/contratos',  label: 'Contratos',   roles: ['Finanzas'] },
  { to: '/presupuesto',label: 'Presupuesto', roles: ['Finanzas', 'Gerencia'] },
  { to: '/reportes',   label: 'Reportes',    roles: ['Gerencia'] },
];

const navLinks = todosLosLinks.filter(
  (link) => usuario?.rol && link.roles.includes(usuario.rol)
);

  const isActive = (path: string) => location.pathname.startsWith(path);

  return (
    <nav className="bg-fairplay-black border-b-4 border-fairplay-red sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between h-16">

          {/* Logo */}
          <Link to="/catalogo" className="flex items-center gap-3 group">
            <div className="bg-black px-3 py-1.5 transition-colors flex items-center justify-center">
              <img src="/fairplay.logo.webp" alt="Fairplay" className="h-6 w-auto" />
            </div>
            <span className="font-display font-semibold text-fairplay-gray-soft text-xs uppercase tracking-widest hidden sm:block">
              Portal de Compras
            </span>
          </Link>

          {/* Desktop nav links */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className={`font-display font-semibold uppercase tracking-wider text-sm px-4 py-2 border-b-2 transition-all duration-150
                  ${isActive(link.to)
                    ? 'text-fairplay-red border-fairplay-red'
                    : 'text-fairplay-gray-soft border-transparent hover:text-white hover:border-fairplay-red'
                  }`}
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* Right side actions */}
          <div className="flex items-center gap-3">
            {/* Cart */}
            <Link
              to="/carrito"
              className="relative p-2 text-fairplay-gray-soft hover:text-fairplay-red transition-colors"
              title="Mi carrito"
            >
              <ShoppingCart size={22} />
              {totalItems > 0 && (
                <span className="absolute -top-1 -right-1 bg-fairplay-red text-white text-xs font-mono font-bold w-5 h-5 flex items-center justify-center rounded-full animate-pulse-red">
                  {totalItems > 99 ? '99+' : totalItems}
                </span>
              )}
            </Link>

            {/* Solicitudes quick */}
            <Link
              to="/solicitudes"
              className="p-2 text-fairplay-gray-soft hover:text-fairplay-red transition-colors hidden sm:block"
              title="Mis solicitudes"
            >
              <ClipboardList size={22} />
            </Link>

            {/* User menu */}
            <div className="relative">
              <button
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                className="flex items-center gap-2 text-fairplay-gray-soft hover:text-white transition-colors px-2 py-1"
              >
                <div className="w-8 h-8 bg-fairplay-red flex items-center justify-center">
                  <User size={16} className="text-white" />
                </div>
                <span className="font-display font-semibold text-sm uppercase tracking-wider hidden sm:block">
                  {usuario?.nombre.split(' ')[0]}
                </span>
                <ChevronDown size={14} className={`transition-transform ${userMenuOpen ? 'rotate-180' : ''}`} />
              </button>

              {userMenuOpen && (
                <div className="absolute right-0 top-full mt-1 w-48 bg-fairplay-gray-dark border-2 border-fairplay-red animate-slide-in">
                  <div className="px-4 py-3 border-b border-fairplay-gray-mid">
                    <p className="text-white font-display font-semibold text-sm uppercase tracking-wide truncate">
                      {usuario?.nombre}
                    </p>
                    <p className="text-fairplay-gray-soft text-xs font-mono mt-0.5">
                      {usuario?.rol}
                    </p>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-3 px-4 py-3 text-fairplay-gray-soft hover:text-fairplay-red hover:bg-fairplay-black transition-colors font-display font-semibold uppercase tracking-wider text-sm"
                  >
                    <LogOut size={16} />
                    Cerrar Sesión
                  </button>
                </div>
              )}
            </div>

            {/* Mobile toggle */}
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="md:hidden p-2 text-fairplay-gray-soft hover:text-white"
            >
              {mobileOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile nav */}
      {mobileOpen && (
        <div className="md:hidden bg-fairplay-gray-dark border-t-2 border-fairplay-gray-mid animate-slide-in">
          {navLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              onClick={() => setMobileOpen(false)}
              className={`block px-6 py-3 font-display font-semibold uppercase tracking-wider text-sm border-l-4 transition-all
                ${isActive(link.to)
                  ? 'text-fairplay-red border-fairplay-red bg-fairplay-black'
                  : 'text-fairplay-gray-soft border-transparent hover:text-white hover:border-fairplay-red'
                }`}
            >
              {link.label}
            </Link>
          ))}
        </div>
      )}
    </nav>
  );
};

export default Navbar;
