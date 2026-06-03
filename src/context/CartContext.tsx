import React, { createContext, useContext, useState, useCallback } from 'react';
import type { CartItem, ProductoCatalogo } from '../types';

interface CartContextType {
  items: CartItem[];
  totalItems: number;
  totalMonto: number;
  addItem: (producto: ProductoCatalogo, cantidad: number) => void;
  removeItem: (idProducto: number) => void;
  updateCantidad: (idProducto: number, cantidad: number) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextType | null>(null);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [items, setItems] = useState<CartItem[]>([]);

  const addItem = useCallback((producto: ProductoCatalogo, cantidad: number) => {
    setItems((prev) => {
      const existing = prev.find((i) => i.idProducto === producto.idProducto);
      if (existing) {
        return prev.map((i) =>
          i.idProducto === producto.idProducto
            ? { ...i, cantidad: i.cantidad + cantidad, subtotal: (i.cantidad + cantidad) * i.precioUnitario }
            : i
        );
      }
      return [
        ...prev,
        {
          idProducto: producto.idProducto,
          nombre: producto.nombre,
          cantidad,
          precioUnitario: producto.precioUnitario,
          unidad: producto.unidad,
          nombreProveedor: producto.nombreProveedor,
          idProveedor: producto.idProveedor,
          subtotal: cantidad * producto.precioUnitario,
        },
      ];
    });
  }, []);

  const removeItem = useCallback((idProducto: number) => {
    setItems((prev) => prev.filter((i) => i.idProducto !== idProducto));
  }, []);

  const updateCantidad = useCallback((idProducto: number, cantidad: number) => {
    if (cantidad <= 0) {
      setItems((prev) => prev.filter((i) => i.idProducto !== idProducto));
      return;
    }
    setItems((prev) =>
      prev.map((i) =>
        i.idProducto === idProducto
          ? { ...i, cantidad, subtotal: cantidad * i.precioUnitario }
          : i
      )
    );
  }, []);

  const clearCart = useCallback(() => setItems([]), []);

  const totalItems = items.reduce((acc, i) => acc + i.cantidad, 0);
  const totalMonto = items.reduce((acc, i) => acc + i.subtotal, 0);

  return (
    <CartContext.Provider value={{ items, totalItems, totalMonto, addItem, removeItem, updateCantidad, clearCart }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
};
