import React, { useState } from 'react';
import { ShoppingCart, Plus, Minus, Star } from 'lucide-react';
import type { ProductoCatalogo } from '../../types';
import { useCart } from '../../context/CartContext';

interface ProductCardProps {
  producto: ProductoCatalogo;
}

const ProductCard: React.FC<ProductCardProps> = ({ producto }) => {
  const { addItem } = useCart();
  const [cantidad, setCantidad] = useState(1);
  const [added, setAdded] = useState(false);

  const handleAdd = () => {
    addItem(producto, cantidad);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  const formatPrice = (price: number) =>
    new Intl.NumberFormat('es-BO', { style: 'currency', currency: 'BOB' }).format(price);

  return (
    <div className="card group hover:shadow-fp transition-shadow duration-200 flex flex-col animate-fade-up">
      {/* Image area */}
      <div className="relative bg-fairplay-gray-light h-44 flex items-center justify-center border-b-2 border-fairplay-black overflow-hidden">
        {producto.imagen ? (
          <img
            src={producto.imagen}
            alt={producto.nombre}
            className="object-cover h-full w-full group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="flex flex-col items-center gap-2 text-fairplay-gray-soft">
            <span className="font-display font-black text-4xl uppercase tracking-widest opacity-20">
              {producto.nombre.charAt(0)}
            </span>
            <span className="font-mono text-xs uppercase tracking-widest">Sin imagen</span>
          </div>
        )}
        {/* Category tag */}
        <div className="absolute top-2 left-2 bg-fairplay-black px-2 py-0.5">
          <span className="font-display font-semibold uppercase text-xs tracking-wider text-fairplay-gray-soft">
            {producto.categoria}
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="flex flex-col flex-1 p-4 gap-3">
        <div>
          <h3 className="font-display font-bold uppercase tracking-wide text-fairplay-black leading-tight text-lg">
            {producto.nombre}
          </h3>
          <p className="text-fairplay-gray-soft text-xs font-body mt-1 line-clamp-2">
            {producto.descripcion}
          </p>
        </div>

        {/* Proveedor */}
        <div className="flex items-center gap-1 text-fairplay-gray-mid">
          <Star size={12} className="text-fairplay-red" />
          <span className="font-mono text-xs">{producto.nombreProveedor}</span>
        </div>

        {/* Price + unit */}
        <div className="flex items-baseline gap-2">
          <span className="font-display font-black text-2xl text-fairplay-red">
            {formatPrice(producto.precioUnitario)}
          </span>
          <span className="font-mono text-xs text-fairplay-gray-soft uppercase">
            / {producto.unidad}
          </span>
        </div>

        {/* Stock */}
        <div className="font-mono text-xs text-fairplay-gray-soft uppercase tracking-wider">
          Stock:{' '}
          <span className={producto.stockDisponible > 0 ? 'text-green-600' : 'text-fairplay-red'}>
            {producto.stockDisponible > 0 ? `${producto.stockDisponible} disponibles` : 'Sin stock'}
          </span>
        </div>

        {/* Quantity + Add */}
        <div className="mt-auto flex items-center gap-2">
          <div className="flex items-center border-2 border-fairplay-black">
            <button
              onClick={() => setCantidad((c) => Math.max(1, c - 1))}
              className="w-8 h-8 flex items-center justify-center hover:bg-fairplay-gray-light transition-colors"
            >
              <Minus size={14} />
            </button>
            <span className="w-10 text-center font-mono text-sm font-semibold">{cantidad}</span>
            <button
              onClick={() => setCantidad((c) => c + 1)}
              className="w-8 h-8 flex items-center justify-center hover:bg-fairplay-gray-light transition-colors"
            >
              <Plus size={14} />
            </button>
          </div>

          <button
            onClick={handleAdd}
            disabled={producto.stockDisponible === 0}
            className={`flex-1 flex items-center justify-center gap-2 py-2 font-display font-bold uppercase tracking-wider text-sm border-2 transition-all duration-150
              ${added
                ? 'bg-green-600 border-green-600 text-white'
                : 'bg-fairplay-red border-fairplay-red text-white hover:bg-fairplay-red-dark disabled:bg-fairplay-gray-soft disabled:border-fairplay-gray-soft disabled:cursor-not-allowed'
              }`}
          >
            <ShoppingCart size={16} />
            {added ? '¡Agregado!' : 'Agregar'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
