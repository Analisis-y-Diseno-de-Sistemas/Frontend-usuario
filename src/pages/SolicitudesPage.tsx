import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Plus, Eye, ChevronRight, CheckCircle } from 'lucide-react';
import { solicitudService } from '../services/api';
import type { SolicitudCompra } from '../types';
import { PageHeader, LoadingSpinner, EmptyState, StatusBadge } from '../components/ui';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

const SolicitudesPage: React.FC = () => {
  const [solicitudes, setSolicitudes] = useState<SolicitudCompra[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const location = useLocation();
  const successNew = location.state?.success;

  useEffect(() => {
    const fetchSolicitudes = async () => {
      setLoading(true);
      try {
        const res = await solicitudService.getMisSolicitudes();
        setSolicitudes(res.data.data);
      } catch {
        setError('No se pudieron cargar las solicitudes.');
      } finally {
        setLoading(false);
      }
    };
    fetchSolicitudes();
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

  return (
    <div>
      <PageHeader
        title="Mis Solicitudes"
        subtitle="Historial de tus solicitudes de compra enviadas al departamento"
        action={
          <button onClick={() => navigate('/catalogo')} className="btn-primary flex items-center gap-2">
            <Plus size={18} />
            Nueva Solicitud
          </button>
        }
      />

      {/* Success toast */}
      {successNew && (
        <div className="flex items-center gap-3 bg-green-50 border-2 border-green-500 px-5 py-4 mb-6 animate-fade-up">
          <CheckCircle size={22} className="text-green-600 flex-shrink-0" />
          <div>
            <p className="font-display font-bold uppercase tracking-wider text-green-700 text-sm">
              ¡Solicitud enviada exitosamente!
            </p>
            <p className="text-green-600 text-xs font-body">
              El Departamento de Compras revisará tu solicitud pronto.
            </p>
          </div>
        </div>
      )}

      {loading && <LoadingSpinner message="Cargando solicitudes..." />}

      {!loading && error && (
        <div className="card-red p-6 text-center">
          <p className="text-fairplay-red font-display font-bold uppercase tracking-wider">{error}</p>
        </div>
      )}

      {!loading && !error && solicitudes.length === 0 && (
        <EmptyState
          title="Sin solicitudes"
          description="Aún no has creado ninguna solicitud de compra."
          action={
            <button onClick={() => navigate('/catalogo')} className="btn-primary flex items-center gap-2">
              <Plus size={18} />
              Crear Primera Solicitud
            </button>
          }
        />
      )}

      {!loading && !error && solicitudes.length > 0 && (
        <div className="space-y-3">
          {solicitudes.map((sol, i) => (
            <div
              key={sol.idSolicitud}
              onClick={() => navigate(`/solicitudes/${sol.idSolicitud}`)}
              className="card p-5 flex items-center gap-4 hover:shadow-fp-sm cursor-pointer transition-shadow group animate-fade-up"
              style={{ animationDelay: `${i * 0.05}s` }}
            >
              {/* ID block */}
              <div className="bg-fairplay-black w-12 h-12 flex items-center justify-center flex-shrink-0 group-hover:bg-fairplay-red transition-colors">
                <span className="font-mono text-white text-xs font-bold">#{sol.idSolicitud}</span>
              </div>

              <div className="flex-1 min-w-0">
                <p className="font-display font-bold uppercase tracking-wide text-fairplay-black text-sm leading-tight truncate">
                  {sol.descripcion}
                </p>
                <p className="text-fairplay-gray-soft font-mono text-xs mt-1">
                  {formatDate(sol.fecha)} · {sol.items.length} artículo{sol.items.length !== 1 ? 's' : ''}
                </p>
              </div>

              <div className="flex items-center gap-4 flex-shrink-0">
                <div className="text-right hidden sm:block">
                  <p className="font-display font-black text-fairplay-red text-lg">
                    {formatPrice(sol.montoTotal)}
                  </p>
                  <StatusBadge status={sol.estado} />
                </div>
                <ChevronRight size={20} className="text-fairplay-gray-soft group-hover:text-fairplay-red transition-colors" />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default SolicitudesPage;
