import React, { useEffect, useState } from 'react';
import { CreditCard, Receipt } from 'lucide-react';
import { pagoService } from '../services/api';
import type { Pago } from '../types';
import { PageHeader, LoadingSpinner, EmptyState } from '../components/ui';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

const PagosPage: React.FC = () => {
  const [pagos, setPagos] = useState<Pago[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    pagoService.getMisPagos()
      .then((res) => setPagos(res.data.data))
      .catch(() => setError('No se pudieron cargar los pagos.'))
      .finally(() => setLoading(false));
  }, []);

  const formatPrice = (price: number) =>
    new Intl.NumberFormat('es-BO', { style: 'currency', currency: 'BOB' }).format(price);

  const formatDate = (dateStr: string) => {
    try {
      return format(new Date(dateStr), "d 'de' MMMM yyyy", { locale: es });
    } catch { return dateStr; }
  };

  const totalPagado = pagos.reduce((acc, p) => acc + p.monto, 0);

  return (
    <div>
      <PageHeader
        title="Mis Pagos"
        subtitle="Historial de pagos registrados por el Área de Finanzas"
      />

      {/* Total card */}
      {pagos.length > 0 && (
        <div className="bg-fairplay-red border-2 border-fairplay-red-dark p-5 flex items-center gap-4 mb-8 animate-fade-up">
          <div className="bg-fairplay-red-dark p-3">
            <CreditCard size={28} className="text-white" />
          </div>
          <div>
            <p className="font-display font-semibold uppercase tracking-wider text-red-200 text-xs">
              Total Pagado Acumulado
            </p>
            <p className="font-display font-black text-white text-3xl">{formatPrice(totalPagado)}</p>
          </div>
        </div>
      )}

      {loading && <LoadingSpinner message="Cargando pagos..." />}

      {!loading && error && (
        <div className="card-red p-6 text-center">
          <p className="text-fairplay-red font-display font-bold uppercase tracking-wider">{error}</p>
        </div>
      )}

      {!loading && !error && pagos.length === 0 && (
        <EmptyState
          title="Sin pagos registrados"
          description="Finanzas registrará los pagos asociados a tus órdenes aquí."
        />
      )}

      {!loading && !error && pagos.length > 0 && (
        <div className="space-y-3">
          {pagos.map((pago, i) => (
            <div
              key={pago.idPago}
              className="card p-5 flex items-center gap-4 animate-fade-up"
              style={{ animationDelay: `${i * 0.05}s` }}
            >
              <div className="bg-fairplay-red-muted border-2 border-fairplay-red w-12 h-12 flex items-center justify-center flex-shrink-0">
                <Receipt size={20} className="text-fairplay-red" />
              </div>

              <div className="flex-1">
                <p className="font-display font-bold uppercase tracking-wide text-fairplay-black text-sm">
                  Pago — Orden {pago.numeroOrden}
                </p>
                <p className="font-mono text-xs text-fairplay-gray-soft mt-0.5">
                  {formatDate(pago.fecha)} · {pago.metodo}
                </p>
                <p className="font-mono text-xs text-fairplay-gray-soft">
                  Comprobante: {pago.comprobante}
                </p>
              </div>

              <div className="text-right flex-shrink-0">
                <p className="font-display font-black text-fairplay-red text-xl">
                  {formatPrice(pago.monto)}
                </p>
                <span className="badge-approved">Pagado</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default PagosPage;
