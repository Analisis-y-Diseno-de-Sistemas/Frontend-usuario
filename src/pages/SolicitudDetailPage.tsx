import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Package, CheckCircle, XCircle } from 'lucide-react';
import { solicitudService } from '../services/api';
import type { SolicitudCompra } from '../types';
import { LoadingSpinner, StatusBadge } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import Swal from 'sweetalert2';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

const SolicitudDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { usuario } = useAuth();
  const [solicitud, setSolicitud] = useState<SolicitudCompra | null>(null);
  const [loading, setLoading] = useState(true);

  const esFinanzas = usuario?.rol === 'Finanzas';

  const handleAprobar = async () => {
    const result = await Swal.fire({
      title: '¿Aprobar esta solicitud?',
      text: `Se aprobará la solicitud #${solicitud?.idSolicitud} por ${formatPrice(solicitud?.montoTotal ?? 0)}`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#D0021B',
      cancelButtonColor: '#4A4A4A',
      confirmButtonText: 'Sí, aprobar',
      cancelButtonText: 'Cancelar',
    });
    if (result.isConfirmed && solicitud) {
      setSolicitud({ ...solicitud, estado: 'Aprobada' });
      Swal.fire({ title: '¡Aprobada!', text: 'La solicitud fue aprobada exitosamente.', icon: 'success', confirmButtonColor: '#D0021B' });
    }
  };

  const handleRechazar = async () => {
    const result = await Swal.fire({
      title: '¿Rechazar esta solicitud?',
      text: `Se rechazará la solicitud #${solicitud?.idSolicitud}`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#D0021B',
      cancelButtonColor: '#4A4A4A',
      confirmButtonText: 'Sí, rechazar',
      cancelButtonText: 'Cancelar',
      input: 'textarea',
      inputLabel: 'Motivo del rechazo (opcional)',
      inputPlaceholder: 'Ingrese el motivo...',
    });
    if (result.isConfirmed && solicitud) {
      setSolicitud({ ...solicitud, estado: 'Rechazada', observaciones: result.value || solicitud.observaciones });
      Swal.fire({ title: 'Rechazada', text: 'La solicitud fue rechazada.', icon: 'info', confirmButtonColor: '#D0021B' });
    }
  };

  useEffect(() => {
    if (!id) return;
    solicitudService.getSolicitudById(parseInt(id))
      .then((res) => setSolicitud(res.data.data))
      .catch(() => navigate('/solicitudes'))
      .finally(() => setLoading(false));
  }, [id]);

  const formatPrice = (price: number) =>
    new Intl.NumberFormat('es-BO', { style: 'currency', currency: 'BOB' }).format(price);

  const formatDate = (dateStr: string) => {
    try {
      return format(new Date(dateStr), "d 'de' MMMM yyyy", { locale: es });
    } catch { return dateStr; }
  };

  if (loading) return <LoadingSpinner message="Cargando solicitud..." />;
  if (!solicitud) return null;

  return (
    <div>
      <button
        onClick={() => navigate('/solicitudes')}
        className="flex items-center gap-2 text-fairplay-gray-soft hover:text-fairplay-red font-display font-semibold uppercase tracking-wider text-sm mb-6 transition-colors"
      >
        <ArrowLeft size={18} />
        Volver a Solicitudes
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main info */}
        <div className="lg:col-span-2 space-y-5">
          <div className="card p-6">
            <div className="flex items-start justify-between mb-4 pb-4 border-b-2 border-fairplay-gray-light">
              <div>
                <div className="flex items-center gap-3 mb-1">
                  <div className="w-1 h-6 bg-fairplay-red" />
                  <h1 className="font-display font-black uppercase tracking-wider text-2xl">
                    Solicitud #{solicitud.idSolicitud}
                  </h1>
                </div>
                <p className="text-fairplay-gray-soft font-body text-sm ml-4">
                  {solicitud.descripcion}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <StatusBadge status={solicitud.estado} />
                {esFinanzas && solicitud.estado === 'Pendiente' && (
                  <div className="flex gap-2">
                    <button
                      onClick={handleAprobar}
                      className="flex items-center gap-1 text-xs font-display font-bold uppercase tracking-wider text-green-700 hover:text-green-900 border-2 border-green-600 px-3 py-1.5 hover:bg-green-50 transition-colors"
                    >
                      <CheckCircle size={14} />
                      Aprobar
                    </button>
                    <button
                      onClick={handleRechazar}
                      className="flex items-center gap-1 text-xs font-display font-bold uppercase tracking-wider text-red-700 hover:text-red-900 border-2 border-red-600 px-3 py-1.5 hover:bg-red-50 transition-colors"
                    >
                      <XCircle size={14} />
                      Rechazar
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="label-fp">Fecha</span>
                <p className="font-body text-fairplay-black">{formatDate(solicitud.fecha)}</p>
              </div>
              <div>
                <span className="label-fp">Solicitante</span>
                <p className="font-body text-fairplay-black">{solicitud.nombreSolicitante}</p>
              </div>
              {solicitud.observaciones && (
                <div className="col-span-2">
                  <span className="label-fp">Observaciones</span>
                  <p className="font-body text-fairplay-gray-mid text-xs">{solicitud.observaciones}</p>
                </div>
              )}
            </div>
          </div>

          {/* Items */}
          <div className="card p-6">
            <h2 className="font-display font-bold uppercase tracking-wider text-fairplay-black mb-4 flex items-center gap-2">
              <Package size={18} className="text-fairplay-red" />
              Artículos Solicitados
            </h2>
            <div className="space-y-3">
              {solicitud.items.map((item, i) => (
                <div key={i} className="flex items-center gap-4 p-3 bg-fairplay-gray-light border-l-4 border-fairplay-red">
                  <div className="flex-1">
                    <p className="font-display font-bold uppercase text-sm text-fairplay-black">{item.nombre}</p>
                    <p className="font-mono text-xs text-fairplay-gray-soft">{item.nombreProveedor}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-mono text-xs text-fairplay-gray-mid">{item.cantidad} × {formatPrice(item.precioUnitario)}</p>
                    <p className="font-display font-bold text-fairplay-red">{formatPrice(item.cantidad * item.precioUnitario)}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Summary panel */}
        <div className="card-red p-5 h-fit">
          <h3 className="font-display font-bold uppercase tracking-wider mb-4 pb-3 border-b-2 border-fairplay-gray-light">
            Resumen
          </h3>
          <div className="space-y-2 mb-5">
            <div className="flex justify-between text-sm font-mono text-fairplay-gray-mid">
              <span>Artículos</span>
              <span>{solicitud.items.length}</span>
            </div>
            <div className="flex justify-between text-sm font-mono text-fairplay-gray-mid">
              <span>Estado</span>
              <StatusBadge status={solicitud.estado} />
            </div>
          </div>
          <div className="flex justify-between items-center border-t-2 border-fairplay-black pt-4">
            <span className="font-display font-bold uppercase tracking-wider text-sm">Total</span>
            <span className="font-display font-black text-fairplay-red text-2xl">{formatPrice(solicitud.montoTotal)}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SolicitudDetailPage;
