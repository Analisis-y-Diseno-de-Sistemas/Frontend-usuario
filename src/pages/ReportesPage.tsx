import React, { useEffect, useState } from 'react';
import { Download, FileText, TrendingUp, DollarSign, Users, ClipboardList, ShoppingCart, BarChart3 } from 'lucide-react';
import { PageHeader, LoadingSpinner, StatCard } from '../components/ui';
import Swal from 'sweetalert2';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

// ─── Mock Data ────────────────────────────────────────────────────────────────
const MOCK_STATS = {
  solicitudes: {
    total: 3,
    aprobadas: 1,
    pendientes: 1,
    rechazadas: 1,
  },
  ordenes: {
    total: 3,
    aprobadas: 1,
    pendientes: 1,
    rechazadas: 1,
    montoTotal: 26700.00,
  },
  pagos: {
    total: 2,
    montoTotal: 18200.00,
    pendientesPago: 8500.00,
  },
  proveedores: {
    total: 3,
    activos: 1,
    inactivos: 1,
    enEvaluacion: 1,
    mejorPuntaje: { nombre: 'Nike Logistics', puntaje: 8.67 },
  },
  comprasPorMes: [
    { mes: 'Enero', monto: 15000 },
    { mes: 'Febrero', monto: 8500 },
    { mes: 'Marzo', monto: 12000 },
    { mes: 'Abril', monto: 9200 },
    { mes: 'Mayo', monto: 18200 },
    { mes: 'Junio', monto: 3200 },
  ],
  topProveedores: [
    { nombre: 'Nike Logistics', montoTotal: 15000, ordenes: 1, puntaje: 8.67 },
    { nombre: 'Adidas Supplies', montoTotal: 8500, ordenes: 1, puntaje: 6.67 },
    { nombre: 'Puma Distribuciones', montoTotal: 3200, ordenes: 1, puntaje: 5.33 },
  ],
};

// ─── Helpers ──────────────────────────────────────────────────────────────────
const formatPrice = (price: number) =>
  new Intl.NumberFormat('es-BO', { style: 'currency', currency: 'BOB' }).format(price);

const getPuntajeColor = (puntaje: number): string => {
  if (puntaje >= 8) return 'text-green-600';
  if (puntaje >= 6) return 'text-yellow-600';
  return 'text-fairplay-red';
};

// ─── Component ────────────────────────────────────────────────────────────────
const ReportesPage: React.FC = () => {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  const maxMonto = Math.max(...MOCK_STATS.comprasPorMes.map((m) => m.monto));

  // ─── PDF Generation ─────────────────────────────────────────────────────────
  const generatePDF = () => {
    const doc = new jsPDF();

    // Title
    doc.setFontSize(18);
    doc.setTextColor(208, 2, 27); // fairplay-red
    doc.text('FAIRPLAY - Reporte Gerencial', 14, 22);

    doc.setFontSize(10);
    doc.setTextColor(74, 74, 74);
    doc.text(`Generado: ${new Date().toLocaleDateString('es-BO')}`, 14, 30);

    // Resumen General
    doc.setFontSize(14);
    doc.setTextColor(10, 10, 10);
    doc.text('Resumen General', 14, 42);

    autoTable(doc, {
      startY: 46,
      head: [['Métrica', 'Valor']],
      body: [
        ['Total Solicitudes', MOCK_STATS.solicitudes.total.toString()],
        ['Total Órdenes', MOCK_STATS.ordenes.total.toString()],
        ['Monto Total Órdenes', formatPrice(MOCK_STATS.ordenes.montoTotal)],
        ['Total Pagado', formatPrice(MOCK_STATS.pagos.montoTotal)],
        ['Pendiente de Pago', formatPrice(MOCK_STATS.pagos.pendientesPago)],
        ['Total Proveedores', MOCK_STATS.proveedores.total.toString()],
      ],
      headStyles: { fillColor: [208, 2, 27] },
      styles: { fontSize: 10 },
    });

    // Top Proveedores table
    const finalY = (doc as any).lastAutoTable.finalY + 12;
    doc.setFontSize(14);
    doc.text('Top Proveedores', 14, finalY);

    autoTable(doc, {
      startY: finalY + 4,
      head: [['Proveedor', 'Monto Total', 'Órdenes', 'Puntaje']],
      body: MOCK_STATS.topProveedores.map((p) => [
        p.nombre,
        formatPrice(p.montoTotal),
        p.ordenes.toString(),
        p.puntaje.toFixed(2),
      ]),
      headStyles: { fillColor: [208, 2, 27] },
      styles: { fontSize: 10 },
    });

    // Compras por Mes
    const finalY2 = (doc as any).lastAutoTable.finalY + 12;
    doc.setFontSize(14);
    doc.text('Compras por Mes', 14, finalY2);

    autoTable(doc, {
      startY: finalY2 + 4,
      head: [['Mes', 'Monto']],
      body: MOCK_STATS.comprasPorMes.map((m) => [m.mes, formatPrice(m.monto)]),
      headStyles: { fillColor: [208, 2, 27] },
      styles: { fontSize: 10 },
    });

    doc.save('reporte-fairplay.pdf');

    Swal.fire({
      title: '¡Reporte generado!',
      text: 'El archivo PDF se descargó correctamente.',
      icon: 'success',
      confirmButtonColor: '#D0021B',
    });
  };

  // ─── Render ─────────────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div>
        <PageHeader
          title="Reportes y Estadísticas"
          subtitle="Panel de control gerencial con métricas clave del sistema"
        />
        <LoadingSpinner message="Cargando reportes..." />
      </div>
    );
  }

  return (
    <div>
      {/* ── Header ─────────────────────────────────────────────────────────── */}
      <PageHeader
        title="Reportes y Estadísticas"
        subtitle="Panel de control gerencial con métricas clave del sistema"
        action={
          <button onClick={generatePDF} className="btn-primary flex items-center gap-2">
            <Download size={18} />
            Descargar Reporte PDF
          </button>
        }
      />

      {/* ── Stats Row ──────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard
          label="Total Solicitudes"
          value={MOCK_STATS.solicitudes.total}
          icon={<ClipboardList size={24} />}
        />
        <StatCard
          label="Total Órdenes"
          value={MOCK_STATS.ordenes.total}
          icon={<ShoppingCart size={24} />}
        />
        <StatCard
          label="Total Pagado"
          value={formatPrice(MOCK_STATS.pagos.montoTotal)}
          icon={<DollarSign size={24} />}
          accent
        />
        <StatCard
          label="Proveedores Activos"
          value={MOCK_STATS.proveedores.activos}
          icon={<Users size={24} />}
        />
      </div>

      {/* ── Compras por Mes (Bar Chart) ────────────────────────────────────── */}
      <div className="card p-6 mb-8 animate-fade-up">
        <div className="flex items-center gap-2 mb-6">
          <BarChart3 size={20} className="text-fairplay-red" />
          <h2 className="font-display font-bold uppercase tracking-wider text-lg text-fairplay-black">
            Resumen de Compras por Mes
          </h2>
        </div>
        <div className="space-y-3">
          {MOCK_STATS.comprasPorMes.map((item) => (
            <div key={item.mes} className="flex items-center gap-4">
              <span className="font-display font-semibold uppercase tracking-wider text-xs text-fairplay-gray-mid w-20 text-right flex-shrink-0">
                {item.mes}
              </span>
              <div className="flex-1 bg-fairplay-gray-light h-8 relative border border-fairplay-gray-soft/30">
                <div
                  className="bg-fairplay-red h-full transition-all duration-500 flex items-center justify-end pr-2"
                  style={{ width: `${(item.monto / maxMonto) * 100}%` }}
                >
                  <span className="font-mono text-xs text-white font-bold whitespace-nowrap">
                    {formatPrice(item.monto)}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Top Proveedores ────────────────────────────────────────────────── */}
      <div className="card p-6 mb-8 animate-fade-up">
        <div className="flex items-center gap-2 mb-6">
          <TrendingUp size={20} className="text-fairplay-red" />
          <h2 className="font-display font-bold uppercase tracking-wider text-lg text-fairplay-black">
            Top Proveedores
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full border-2 border-fairplay-black">
            <thead>
              <tr className="bg-fairplay-black text-white">
                <th className="font-display font-bold uppercase tracking-wider text-xs px-4 py-3 text-left">Proveedor</th>
                <th className="font-display font-bold uppercase tracking-wider text-xs px-4 py-3 text-left">Monto Total</th>
                <th className="font-display font-bold uppercase tracking-wider text-xs px-4 py-3 text-left">Órdenes</th>
                <th className="font-display font-bold uppercase tracking-wider text-xs px-4 py-3 text-left">Puntaje</th>
              </tr>
            </thead>
            <tbody>
              {MOCK_STATS.topProveedores.map((prov, i) => (
                <tr
                  key={prov.nombre}
                  className={`border-b-2 border-fairplay-gray-light ${i % 2 === 0 ? 'bg-white' : 'bg-fairplay-gray-light'}`}
                >
                  <td className="px-4 py-3 font-body text-sm font-semibold text-fairplay-black">{prov.nombre}</td>
                  <td className="px-4 py-3 font-display font-bold text-fairplay-red">{formatPrice(prov.montoTotal)}</td>
                  <td className="px-4 py-3 font-mono text-sm text-fairplay-gray-mid">{prov.ordenes}</td>
                  <td className="px-4 py-3">
                    <span className={`font-display font-black text-lg ${getPuntajeColor(prov.puntaje)}`}>
                      {prov.puntaje.toFixed(2)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* ── Estado de Solicitudes & Órdenes ────────────────────────────────── */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        {/* Estado de Solicitudes */}
        <div className="card p-6 animate-fade-up">
          <div className="flex items-center gap-2 mb-5">
            <FileText size={20} className="text-fairplay-red" />
            <h2 className="font-display font-bold uppercase tracking-wider text-lg text-fairplay-black">
              Estado de Solicitudes
            </h2>
          </div>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 bg-yellow-500 rounded-full" />
                <span className="font-body text-sm text-fairplay-gray-mid">Pendientes</span>
              </div>
              <span className="font-display font-black text-xl text-fairplay-black">
                {MOCK_STATS.solicitudes.pendientes}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 bg-green-500 rounded-full" />
                <span className="font-body text-sm text-fairplay-gray-mid">Aprobadas</span>
              </div>
              <span className="font-display font-black text-xl text-fairplay-black">
                {MOCK_STATS.solicitudes.aprobadas}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 bg-fairplay-red rounded-full" />
                <span className="font-body text-sm text-fairplay-gray-mid">Rechazadas</span>
              </div>
              <span className="font-display font-black text-xl text-fairplay-black">
                {MOCK_STATS.solicitudes.rechazadas}
              </span>
            </div>
            <div className="border-t-2 border-fairplay-gray-light pt-3 flex items-center justify-between">
              <span className="font-display font-bold uppercase tracking-wider text-xs text-fairplay-gray-soft">Total</span>
              <span className="font-display font-black text-2xl text-fairplay-red">
                {MOCK_STATS.solicitudes.total}
              </span>
            </div>
          </div>
        </div>

        {/* Estado de Órdenes */}
        <div className="card p-6 animate-fade-up">
          <div className="flex items-center gap-2 mb-5">
            <ShoppingCart size={20} className="text-fairplay-red" />
            <h2 className="font-display font-bold uppercase tracking-wider text-lg text-fairplay-black">
              Estado de Órdenes
            </h2>
          </div>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 bg-yellow-500 rounded-full" />
                <span className="font-body text-sm text-fairplay-gray-mid">Pendientes</span>
              </div>
              <span className="font-display font-black text-xl text-fairplay-black">
                {MOCK_STATS.ordenes.pendientes}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 bg-green-500 rounded-full" />
                <span className="font-body text-sm text-fairplay-gray-mid">Aprobadas</span>
              </div>
              <span className="font-display font-black text-xl text-fairplay-black">
                {MOCK_STATS.ordenes.aprobadas}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 bg-fairplay-red rounded-full" />
                <span className="font-body text-sm text-fairplay-gray-mid">Rechazadas</span>
              </div>
              <span className="font-display font-black text-xl text-fairplay-black">
                {MOCK_STATS.ordenes.rechazadas}
              </span>
            </div>
            <div className="border-t-2 border-fairplay-gray-light pt-3 flex items-center justify-between">
              <span className="font-display font-bold uppercase tracking-wider text-xs text-fairplay-gray-soft">
                Monto Total
              </span>
              <span className="font-display font-black text-2xl text-fairplay-red">
                {formatPrice(MOCK_STATS.ordenes.montoTotal)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReportesPage;
