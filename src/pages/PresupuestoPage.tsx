import React, { useEffect, useState } from 'react';
import { DollarSign, CreditCard, TrendingUp, Wallet, CheckCircle, Clock } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { PageHeader, LoadingSpinner, EmptyState, StatCard, StatusBadge } from '../components/ui';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import Swal from 'sweetalert2';

// ─── Types & Mock Data ────────────────────────────────────────────────────────
interface OrdenPresupuesto {
  idOrden: number;
  numero: string;
  fecha: string;
  montoTotal: number;
  estado: 'Pendiente' | 'Aprobada' | 'Entregada' | 'Cancelada';
  nombreProveedor: string;
  pagado: boolean;
}

const INITIAL_ORDENES: OrdenPresupuesto[] = [
  { idOrden: 1, numero: 'OC-1001', fecha: '2026-06-06', montoTotal: 15000.00, estado: 'Aprobada', nombreProveedor: 'Nike Logistics', pagado: true },
  { idOrden: 2, numero: 'OC-1002', fecha: '2026-06-06', montoTotal: 8500.00, estado: 'Pendiente', nombreProveedor: 'Adidas Supplies', pagado: false },
  { idOrden: 3, numero: 'OC-1003', fecha: '2026-06-06', montoTotal: 3200.00, estado: 'Aprobada', nombreProveedor: 'Puma Distribuciones', pagado: false },
];

const PRESUPUESTO_TOTAL = 500000.00;

// ─── Component ────────────────────────────────────────────────────────────────
const PresupuestoPage: React.FC = () => {
  const { usuario } = useAuth();
  const [ordenes, setOrdenes] = useState<OrdenPresupuesto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const isFinanzas = usuario?.rol === 'Finanzas';

  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        setOrdenes(INITIAL_ORDENES);
      } catch {
        setError('No se pudo cargar la información del presupuesto.');
      } finally {
        setLoading(false);
      }
    }, 600);
    return () => clearTimeout(timer);
  }, []);

  // ─── Helpers ──────────────────────────────────────────────────────────────────
  const formatPrice = (price: number) =>
    new Intl.NumberFormat('es-BO', { style: 'currency', currency: 'BOB' }).format(price);

  const formatDate = (dateStr: string) => {
    try {
      return format(new Date(dateStr), "d MMM yyyy", { locale: es });
    } catch { return dateStr; }
  };

  // ─── Budget calculations ──────────────────────────────────────────────────────
  const totalGastado = ordenes
    .filter((o) => o.pagado)
    .reduce((acc, o) => acc + o.montoTotal, 0);

  const pendientePago = ordenes
    .filter((o) => !o.pagado && o.estado === 'Aprobada')
    .reduce((acc, o) => acc + o.montoTotal, 0);

  const disponible = PRESUPUESTO_TOTAL - totalGastado - pendientePago;

  const porcentajeUsado = ((totalGastado + pendientePago) / PRESUPUESTO_TOTAL) * 100;

  // ─── Payment handler ─────────────────────────────────────────────────────────
  const handleRegistrarPago = async (orden: OrdenPresupuesto) => {
    const confirmResult = await Swal.fire({
      title: '¿Registrar pago?',
      text: `¿Registrar pago de ${orden.numero} por ${formatPrice(orden.montoTotal)}?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#D0021B',
      cancelButtonColor: '#4A4A4A',
      confirmButtonText: 'Sí, registrar',
      cancelButtonText: 'Cancelar',
    });

    if (!confirmResult.isConfirmed) return;

    const metodoResult = await Swal.fire({
      title: 'Método de pago',
      text: 'Seleccione el método de pago utilizado:',
      icon: 'question',
      input: 'select',
      inputOptions: {
        'Transferencia bancaria': 'Transferencia bancaria',
        'Cheque': 'Cheque',
        'Efectivo': 'Efectivo',
      },
      inputPlaceholder: 'Seleccione un método',
      showCancelButton: true,
      confirmButtonColor: '#D0021B',
      cancelButtonColor: '#4A4A4A',
      confirmButtonText: 'Confirmar pago',
      cancelButtonText: 'Cancelar',
      inputValidator: (value) => {
        if (!value) return 'Debe seleccionar un método de pago';
        return null;
      },
    });

    if (!metodoResult.isConfirmed) return;

    setOrdenes((prev) =>
      prev.map((o) =>
        o.idOrden === orden.idOrden ? { ...o, pagado: true } : o
      )
    );

    Swal.fire({
      title: '¡Pago registrado!',
      text: `Pago de ${orden.numero} registrado exitosamente vía ${metodoResult.value}.`,
      icon: 'success',
      confirmButtonColor: '#D0021B',
    });
  };

  // ─── Render ───────────────────────────────────────────────────────────────────
  return (
    <div>
      <PageHeader
        title="Presupuesto y Pagos"
        subtitle={
          isFinanzas
            ? 'Gestión del presupuesto y registro de pagos'
            : 'Visualización del estado del presupuesto'
        }
      />

      {loading && <LoadingSpinner message="Cargando presupuesto..." />}

      {!loading && error && (
        <div className="card-red p-6 text-center">
          <p className="text-fairplay-red font-display font-bold uppercase tracking-wider">{error}</p>
        </div>
      )}

      {!loading && !error && (
        <>
          {/* ─── Budget Summary Cards ──────────────────────────────────────── */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <StatCard
              label="Presupuesto Total"
              value={formatPrice(PRESUPUESTO_TOTAL)}
              icon={<Wallet size={24} />}
              accent
            />
            <StatCard
              label="Total Gastado"
              value={formatPrice(totalGastado)}
              icon={<CreditCard size={24} />}
            />
            <StatCard
              label="Pendiente de Pago"
              value={formatPrice(pendientePago)}
              icon={<Clock size={24} />}
            />
            <StatCard
              label="Disponible"
              value={formatPrice(disponible)}
              icon={<TrendingUp size={24} />}
            />
          </div>

          {/* ─── Progress Bar ──────────────────────────────────────────────── */}
          <div className="card p-5 mb-8 animate-fade-up">
            <div className="flex items-center justify-between mb-2">
              <p className="font-display font-bold uppercase tracking-wider text-xs text-fairplay-gray-mid">
                Uso del Presupuesto
              </p>
              <p className="font-mono text-sm font-bold text-fairplay-black">
                {porcentajeUsado.toFixed(1)}%
              </p>
            </div>
            <div className="w-full h-4 bg-fairplay-gray-light border-2 border-fairplay-black overflow-hidden">
              <div
                className="h-full bg-fairplay-red transition-all duration-700 ease-out"
                style={{ width: `${Math.min(porcentajeUsado, 100)}%` }}
              />
            </div>
            <div className="flex items-center justify-between mt-2">
              <p className="font-body text-xs text-fairplay-gray-soft">
                {formatPrice(totalGastado + pendientePago)} comprometido
              </p>
              <p className="font-body text-xs text-fairplay-gray-soft">
                {formatPrice(disponible)} disponible
              </p>
            </div>
          </div>

          {/* ─── Orders Table ──────────────────────────────────────────────── */}
          {ordenes.length === 0 ? (
            <EmptyState
              title="Sin órdenes"
              description="No hay órdenes de compra registradas en el presupuesto."
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-2 border-fairplay-black">
                <thead>
                  <tr className="bg-fairplay-black text-white">
                    <th className="font-display font-bold uppercase tracking-wider text-xs px-4 py-3 text-left">N° Orden</th>
                    <th className="font-display font-bold uppercase tracking-wider text-xs px-4 py-3 text-left">Proveedor</th>
                    <th className="font-display font-bold uppercase tracking-wider text-xs px-4 py-3 text-left">Fecha</th>
                    <th className="font-display font-bold uppercase tracking-wider text-xs px-4 py-3 text-left">Monto</th>
                    <th className="font-display font-bold uppercase tracking-wider text-xs px-4 py-3 text-left">Estado</th>
                    <th className="font-display font-bold uppercase tracking-wider text-xs px-4 py-3 text-left">Pago</th>
                    {isFinanzas && (
                      <th className="font-display font-bold uppercase tracking-wider text-xs px-4 py-3 text-left">Acción</th>
                    )}
                  </tr>
                </thead>
                <tbody>
                  {ordenes.map((orden, i) => (
                    <tr
                      key={orden.idOrden}
                      className={`border-b-2 border-fairplay-gray-light transition-colors ${i % 2 === 0 ? 'bg-white' : 'bg-fairplay-gray-light'}`}
                    >
                      <td className="px-4 py-3 font-mono text-sm font-bold text-fairplay-black">
                        {orden.numero}
                      </td>
                      <td className="px-4 py-3 font-body text-sm text-fairplay-black">
                        {orden.nombreProveedor}
                      </td>
                      <td className="px-4 py-3 font-body text-sm text-fairplay-gray-mid">
                        {formatDate(orden.fecha)}
                      </td>
                      <td className="px-4 py-3 font-display font-bold text-fairplay-red">
                        {formatPrice(orden.montoTotal)}
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={orden.estado} />
                      </td>
                      <td className="px-4 py-3">
                        {orden.pagado ? (
                          <span className="badge-approved inline-flex items-center gap-1">
                            <CheckCircle size={12} />
                            Pagado
                          </span>
                        ) : (
                          <span className="badge-pending inline-flex items-center gap-1">
                            <Clock size={12} />
                            Pendiente
                          </span>
                        )}
                      </td>
                      {isFinanzas && (
                        <td className="px-4 py-3">
                          {orden.pagado ? (
                            <span className="font-display text-xs uppercase tracking-wider text-fairplay-gray-soft font-bold">
                              Pagado
                            </span>
                          ) : orden.estado === 'Aprobada' ? (
                            <button
                              onClick={() => handleRegistrarPago(orden)}
                              className="flex items-center gap-1 text-xs font-display font-bold uppercase tracking-wider text-fairplay-red hover:text-fairplay-red-dark border-2 border-fairplay-red px-3 py-1.5 hover:bg-fairplay-red-muted transition-colors"
                            >
                              <DollarSign size={14} />
                              Registrar Pago
                            </button>
                          ) : (
                            <span className="font-display text-xs uppercase tracking-wider text-fairplay-gray-soft font-bold">
                              —
                            </span>
                          )}
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default PresupuestoPage;
