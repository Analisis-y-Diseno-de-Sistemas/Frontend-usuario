import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronRight, PackageCheck } from 'lucide-react';
import { ordenService } from '../services/api';
import type { OrdenCompra } from '../types';
import { PageHeader, LoadingSpinner, EmptyState, StatusBadge } from '../components/ui';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

const OrdenesPage: React.FC = () => {
  const [ordenes, setOrdenes] = useState<OrdenCompra[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    ordenService.getMisOrdenes()
      .then((res) => setOrdenes(res.data.data))
      .catch(() => setError('No se pudieron cargar las órdenes.'))
      .finally(() => setLoading(false));
  }, []);

  const formatPrice = (price: number) =>
    new Intl.NumberFormat('es-BO', { style: 'currency', currency: 'BOB' }).format(price);

  const formatDate = (dateStr: string) => {
    try {
      return format(new Date(dateStr), "d MMM yyyy", { locale: es });
    } catch { return dateStr; }
  };

  const handleConfirmEntrega = async (e: React.MouseEvent, idOrden: number) => {
    e.stopPropagation();
    try {
      await ordenService.confirmarEntrega(idOrden);
      setOrdenes((prev) =>
        prev.map((o) => o.idOrden === idOrden ? { ...o, estado: 'Entregada' } : o)
      );
    } catch {
      alert('No se pudo confirmar la entrega.');
    }
  };

  return (
    <div>
      <PageHeader
        title="Órdenes de Compra"
        subtitle="Seguimiento de órdenes generadas a partir de tus solicitudes aprobadas"
      />

      {loading && <LoadingSpinner message="Cargando órdenes..." />}

      {!loading && error && (
        <div className="card-red p-6 text-center">
          <p className="text-fairplay-red font-display font-bold uppercase tracking-wider">{error}</p>
        </div>
      )}

      {!loading && !error && ordenes.length === 0 && (
        <EmptyState
          title="Sin órdenes"
          description="Tus solicitudes aprobadas generarán órdenes de compra aquí."
        />
      )}

      {!loading && !error && ordenes.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full border-2 border-fairplay-black">
            <thead>
              <tr className="bg-fairplay-black text-white">
                <th className="font-display font-bold uppercase tracking-wider text-xs px-4 py-3 text-left">N° Orden</th>
                <th className="font-display font-bold uppercase tracking-wider text-xs px-4 py-3 text-left">Fecha</th>
                <th className="font-display font-bold uppercase tracking-wider text-xs px-4 py-3 text-left">Proveedor</th>
                <th className="font-display font-bold uppercase tracking-wider text-xs px-4 py-3 text-left">Total</th>
                <th className="font-display font-bold uppercase tracking-wider text-xs px-4 py-3 text-left">Estado</th>
                <th className="font-display font-bold uppercase tracking-wider text-xs px-4 py-3 text-left">Acción</th>
              </tr>
            </thead>
            <tbody>
              {ordenes.map((orden, i) => (
                <tr
                  key={orden.idOrden}
                  onClick={() => navigate(`/ordenes/${orden.idOrden}`)}
                  className={`border-b-2 border-fairplay-gray-light cursor-pointer hover:bg-fairplay-red-muted transition-colors ${i % 2 === 0 ? 'bg-white' : 'bg-fairplay-gray-light'}`}
                >
                  <td className="px-4 py-3 font-mono text-sm font-bold text-fairplay-black">{orden.numero}</td>
                  <td className="px-4 py-3 font-body text-sm text-fairplay-gray-mid">{formatDate(orden.fecha)}</td>
                  <td className="px-4 py-3 font-body text-sm text-fairplay-black">{orden.nombreProveedor}</td>
                  <td className="px-4 py-3 font-display font-bold text-fairplay-red">{formatPrice(orden.montoTotal)}</td>
                  <td className="px-4 py-3"><StatusBadge status={orden.estado} /></td>
                  <td className="px-4 py-3">
                    {orden.estado === 'Aprobada' && (
                      <button
                        onClick={(e) => handleConfirmEntrega(e, orden.idOrden)}
                        className="flex items-center gap-1 text-xs font-display font-bold uppercase tracking-wider text-green-700 hover:text-green-900 border-2 border-green-600 px-2 py-1 hover:bg-green-50 transition-colors"
                      >
                        <PackageCheck size={14} />
                        Confirmar Entrega
                      </button>
                    )}
                    {orden.estado !== 'Aprobada' && (
                      <ChevronRight size={16} className="text-fairplay-gray-soft" />
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default OrdenesPage;
