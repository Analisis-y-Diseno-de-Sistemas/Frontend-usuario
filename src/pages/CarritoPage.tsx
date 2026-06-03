import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight, AlertCircle } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { solicitudService } from '../services/api';
import { PageHeader, EmptyState } from '../components/ui';

const CarritoPage: React.FC = () => {
  const { items, totalMonto, updateCantidad, removeItem, clearCart } = useCart();
  const navigate = useNavigate();
  const [descripcion, setDescripcion] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const formatPrice = (price: number) =>
    new Intl.NumberFormat('es-BO', { style: 'currency', currency: 'BOB' }).format(price);

  const handleSubmit = async () => {
    if (!descripcion.trim()) {
      setError('Debes agregar una descripción/justificación para la solicitud.');
      return;
    }
    if (items.length === 0) return;

    setError('');
    setSubmitting(true);
    try {
      await solicitudService.crearSolicitud({
        descripcion,
        estado: 'Pendiente',
        items,
        montoTotal: totalMonto,
      });
      clearCart();
      navigate('/solicitudes', { state: { success: true } });
    } catch {
      setError('No se pudo enviar la solicitud. Intenta nuevamente.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Mi Carrito"
        subtitle="Revisa los artículos antes de enviar la solicitud de compra"
      />

      {items.length === 0 ? (
        <EmptyState
          title="Carrito vacío"
          description="Agrega productos del catálogo para crear una solicitud."
          action={
            <button onClick={() => navigate('/catalogo')} className="btn-primary flex items-center gap-2">
              <ShoppingBag size={18} />
              Ir al Catálogo
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Items list */}
          <div className="lg:col-span-2 space-y-3">
            {items.map((item) => (
              <div key={item.idProducto} className="card p-4 flex gap-4 items-start animate-fade-up">
                {/* Color block initial */}
                <div className="bg-fairplay-red w-12 h-12 flex items-center justify-center flex-shrink-0">
                  <span className="font-display font-black text-white text-xl uppercase">
                    {item.nombre.charAt(0)}
                  </span>
                </div>

                <div className="flex-1 min-w-0">
                  <h3 className="font-display font-bold uppercase tracking-wide text-fairplay-black text-sm leading-tight">
                    {item.nombre}
                  </h3>
                  <p className="text-fairplay-gray-soft font-mono text-xs mt-0.5">
                    Proveedor: {item.nombreProveedor}
                  </p>
                  <p className="text-fairplay-gray-mid font-mono text-xs mt-0.5">
                    {formatPrice(item.precioUnitario)} / {item.unidad}
                  </p>
                </div>

                {/* Quantity */}
                <div className="flex items-center border-2 border-fairplay-black flex-shrink-0">
                  <button
                    onClick={() => updateCantidad(item.idProducto, item.cantidad - 1)}
                    className="w-7 h-7 flex items-center justify-center hover:bg-fairplay-gray-light"
                  >
                    <Minus size={12} />
                  </button>
                  <span className="w-8 text-center font-mono text-sm font-semibold">{item.cantidad}</span>
                  <button
                    onClick={() => updateCantidad(item.idProducto, item.cantidad + 1)}
                    className="w-7 h-7 flex items-center justify-center hover:bg-fairplay-gray-light"
                  >
                    <Plus size={12} />
                  </button>
                </div>

                {/* Subtotal */}
                <div className="text-right flex-shrink-0 min-w-[90px]">
                  <p className="font-display font-black text-fairplay-red text-lg">
                    {formatPrice(item.subtotal)}
                  </p>
                  <button
                    onClick={() => removeItem(item.idProducto)}
                    className="mt-1 text-fairplay-gray-soft hover:text-fairplay-red transition-colors"
                    title="Eliminar"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Order summary */}
          <div className="space-y-4">
            <div className="card-red p-5">
              <h3 className="font-display font-bold uppercase tracking-wider text-fairplay-black mb-4 border-b-2 border-fairplay-gray-light pb-3">
                Resumen de Solicitud
              </h3>

              <div className="space-y-2 mb-4">
                {items.map((item) => (
                  <div key={item.idProducto} className="flex justify-between text-xs font-mono text-fairplay-gray-mid">
                    <span className="truncate mr-2">{item.nombre} ×{item.cantidad}</span>
                    <span className="flex-shrink-0">{formatPrice(item.subtotal)}</span>
                  </div>
                ))}
              </div>

              <div className="flex justify-between items-center border-t-2 border-fairplay-black pt-3 mb-5">
                <span className="font-display font-bold uppercase tracking-wider text-sm">Total Estimado</span>
                <span className="font-display font-black text-fairplay-red text-2xl">{formatPrice(totalMonto)}</span>
              </div>

              {/* Description */}
              <div className="mb-4">
                <label className="label-fp">Justificación / Descripción *</label>
                <textarea
                  value={descripcion}
                  onChange={(e) => setDescripcion(e.target.value)}
                  rows={3}
                  className="input-fp resize-none"
                  placeholder="Ej: Compra de uniformes para temporada 2026..."
                />
              </div>

              {error && (
                <div className="flex items-start gap-2 bg-fairplay-red-muted border-2 border-fairplay-red px-3 py-2 mb-4">
                  <AlertCircle size={16} className="text-fairplay-red flex-shrink-0 mt-0.5" />
                  <p className="text-fairplay-red text-xs font-body">{error}</p>
                </div>
              )}

              <button
                onClick={handleSubmit}
                disabled={submitting}
                className="btn-primary w-full flex items-center justify-center gap-2 disabled:opacity-60"
              >
                {submitting ? (
                  <span className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full" />
                ) : (
                  <>
                    Enviar Solicitud
                    <ArrowRight size={18} />
                  </>
                )}
              </button>

              <button
                onClick={clearCart}
                className="w-full mt-2 text-center text-fairplay-gray-soft font-display font-semibold uppercase tracking-wider text-xs hover:text-fairplay-red transition-colors py-2"
              >
                Limpiar carrito
              </button>
            </div>

            <p className="text-fairplay-gray-soft font-mono text-xs text-center">
              La solicitud será revisada y aprobada por el Departamento de Compras
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default CarritoPage;
