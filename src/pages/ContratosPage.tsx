import React, { useEffect, useState } from 'react';
import { FileText, Calendar, DollarSign, AlertTriangle, ExternalLink, Shield } from 'lucide-react';
import type { Contrato } from '../types';
import { PageHeader, LoadingSpinner, EmptyState, StatusBadge, StatCard } from '../components/ui';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import Swal from 'sweetalert2';

// ─── Mock Data ────────────────────────────────────────────────────────────────
const MOCK_CONTRATOS: Contrato[] = [
  { idContrato: 1, numero: 'C-2001', fechaInicio: '2023-01-01', fechaVencimiento: '2024-01-01', monto: 150000.00, idProveedor: 1, nombreProveedor: 'Nike Logistics', estado: 'Vencido', documentoUrl: 'uploads/contratos/c-2001.pdf' },
  { idContrato: 2, numero: 'C-2002', fechaInicio: '2022-06-01', fechaVencimiento: '2023-06-01', monto: 80000.00, idProveedor: 2, nombreProveedor: 'Adidas Supplies', estado: 'Por Renovar', documentoUrl: 'uploads/contratos/c-2002.pdf' },
  { idContrato: 3, numero: 'C-2003', fechaInicio: '2025-01-01', fechaVencimiento: '2026-12-31', monto: 200000.00, idProveedor: 1, nombreProveedor: 'Nike Logistics', estado: 'Vigente', documentoUrl: 'uploads/contratos/c-2003.pdf' },
];

const ContratosPage: React.FC = () => {
  const [contratos, setContratos] = useState<Contrato[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        setContratos(MOCK_CONTRATOS);
      } catch {
        setError('No se pudieron cargar los contratos.');
      } finally {
        setLoading(false);
      }
    }, 600);
    return () => clearTimeout(timer);
  }, []);

  const formatPrice = (price: number) =>
    new Intl.NumberFormat('es-BO', { style: 'currency', currency: 'BOB' }).format(price);

  const formatDate = (dateStr: string) => {
    try {
      return format(new Date(dateStr), "d 'de' MMMM yyyy", { locale: es });
    } catch {
      return dateStr;
    }
  };

  const handleVerDocumento = (contrato: Contrato) => {
    Swal.fire({
      title: 'Documento del Contrato',
      text: `Se abriría el documento: ${contrato.documentoUrl ?? 'Sin documento asociado'}`,
      icon: 'info',
      confirmButtonColor: '#D0021B',
      confirmButtonText: 'Entendido',
    });
  };

  // ─── Computed Stats ───────────────────────────────────────────────────────
  const totalContratos = contratos.length;
  const contratosVigentes = contratos.filter((c) => c.estado === 'Vigente').length;
  const montoTotal = contratos.reduce((acc, c) => acc + c.monto, 0);

  // ─── Upcoming Expirations ─────────────────────────────────────────────────
  const contratosProximos = contratos.filter(
    (c) => c.estado === 'Por vencer' || c.estado === 'Por Renovar'
  );

  // ─── Status Badge Renderer ────────────────────────────────────────────────
  const renderEstado = (estado: Contrato['estado']) => {
    if (estado === 'Por Renovar') {
      return <span className="badge-pending">Por Renovar</span>;
    }
    return <StatusBadge status={estado} />;
  };

  return (
    <div>
      <PageHeader
        title="Contratos con Proveedores"
        subtitle="Visualización de contratos vigentes y su estado"
      />

      {loading && <LoadingSpinner message="Cargando contratos..." />}

      {!loading && error && (
        <div className="card-red p-6 text-center">
          <p className="text-fairplay-red font-display font-bold uppercase tracking-wider">{error}</p>
        </div>
      )}

      {!loading && !error && contratos.length === 0 && (
        <EmptyState
          title="Sin contratos registrados"
          description="No hay contratos con proveedores para mostrar."
        />
      )}

      {!loading && !error && contratos.length > 0 && (
        <>
          {/* ─── Stats Row ──────────────────────────────────────────────────── */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
            <StatCard
              label="Total Contratos"
              value={totalContratos}
              icon={<FileText size={24} />}
            />
            <StatCard
              label="Contratos Vigentes"
              value={contratosVigentes}
              icon={<Shield size={24} />}
              accent
            />
            <StatCard
              label="Monto Total Contratado"
              value={formatPrice(montoTotal)}
              icon={<DollarSign size={24} />}
            />
          </div>

          {/* ─── Table ──────────────────────────────────────────────────────── */}
          <div className="overflow-x-auto mb-8">
            <table className="w-full border-2 border-fairplay-black">
              <thead>
                <tr className="bg-fairplay-black text-white">
                  <th className="font-display font-bold uppercase tracking-wider text-xs px-4 py-3 text-left">N° Contrato</th>
                  <th className="font-display font-bold uppercase tracking-wider text-xs px-4 py-3 text-left">Proveedor</th>
                  <th className="font-display font-bold uppercase tracking-wider text-xs px-4 py-3 text-left">Fecha Inicio</th>
                  <th className="font-display font-bold uppercase tracking-wider text-xs px-4 py-3 text-left">Fecha Vencimiento</th>
                  <th className="font-display font-bold uppercase tracking-wider text-xs px-4 py-3 text-left">Monto</th>
                  <th className="font-display font-bold uppercase tracking-wider text-xs px-4 py-3 text-left">Estado</th>
                  <th className="font-display font-bold uppercase tracking-wider text-xs px-4 py-3 text-left">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {contratos.map((contrato, i) => (
                  <tr
                    key={contrato.idContrato}
                    className={`border-b-2 border-fairplay-gray-light ${i % 2 === 0 ? 'bg-white' : 'bg-fairplay-gray-light'}`}
                  >
                    <td className="px-4 py-3 font-mono text-sm font-bold text-fairplay-black">{contrato.numero}</td>
                    <td className="px-4 py-3 font-body text-sm text-fairplay-black">{contrato.nombreProveedor}</td>
                    <td className="px-4 py-3 font-body text-sm text-fairplay-gray-mid">{formatDate(contrato.fechaInicio)}</td>
                    <td className="px-4 py-3 font-body text-sm text-fairplay-gray-mid">{formatDate(contrato.fechaVencimiento)}</td>
                    <td className="px-4 py-3 font-display font-bold text-fairplay-red">{formatPrice(contrato.monto)}</td>
                    <td className="px-4 py-3">{renderEstado(contrato.estado)}</td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => handleVerDocumento(contrato)}
                        className="flex items-center gap-1 text-xs font-display font-bold uppercase tracking-wider text-fairplay-red hover:text-fairplay-red-dark border-2 border-fairplay-red px-2 py-1 hover:bg-fairplay-red-muted transition-colors"
                      >
                        <ExternalLink size={14} />
                        Ver Documento
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* ─── Summary Card: Upcoming Expirations ─────────────────────────── */}
          {contratosProximos.length > 0 && (
            <div className="card p-6 animate-fade-up">
              <div className="flex items-center gap-3 mb-4">
                <div className="bg-fairplay-red-muted border-2 border-fairplay-red p-2">
                  <AlertTriangle size={20} className="text-fairplay-red" />
                </div>
                <div>
                  <h3 className="font-display font-bold uppercase tracking-wider text-fairplay-black text-sm">
                    Contratos Próximos a Vencer o Por Renovar
                  </h3>
                  <p className="font-body text-xs text-fairplay-gray-soft">
                    Estos contratos requieren atención próximamente
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                {contratosProximos.map((contrato) => (
                  <div
                    key={contrato.idContrato}
                    className="flex items-center justify-between border-2 border-fairplay-gray-light p-4 bg-fairplay-gray-light"
                  >
                    <div className="flex items-center gap-3">
                      <div className="bg-fairplay-black w-10 h-10 flex items-center justify-center flex-shrink-0">
                        <Calendar size={18} className="text-white" />
                      </div>
                      <div>
                        <p className="font-display font-bold uppercase tracking-wide text-fairplay-black text-sm">
                          {contrato.numero} — {contrato.nombreProveedor}
                        </p>
                        <p className="font-mono text-xs text-fairplay-gray-soft mt-0.5">
                          Vence: {formatDate(contrato.fechaVencimiento)} · {formatPrice(contrato.monto)}
                        </p>
                      </div>
                    </div>
                    <div className="flex-shrink-0">
                      {renderEstado(contrato.estado)}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default ContratosPage;
