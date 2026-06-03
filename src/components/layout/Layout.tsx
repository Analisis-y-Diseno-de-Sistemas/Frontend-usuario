import React from 'react';
import Navbar from './Navbar';

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  return (
    <div className="min-h-screen flex flex-col bg-fairplay-gray-light">
      <Navbar />
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 py-8">
        {children}
      </main>
      <footer className="bg-fairplay-black border-t-4 border-fairplay-red py-4 text-center">
        <p className="text-fairplay-gray-soft font-mono text-xs uppercase tracking-widest">
          Fairplay Bolivia — Sistema de Gestión de Compras y Proveedores © 2026
        </p>
      </footer>
    </div>
  );
};

export default Layout;
