import React, { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Users, UserCheck, AlertCircle, X, Search } from 'lucide-react';
import type { Proveedor } from '../types';
import { PageHeader, LoadingSpinner, EmptyState, StatCard } from '../components/ui';
import Swal from 'sweetalert2';

// ─── Mock Data ────────────────────────────────────────────────────────────────
const MOCK_PROVEEDORES: Proveedor[] = [
  { idProveedor: 1, nombre: 'Nike Logistics', ruc: '123456789', telefono: '555-0101', email: 'contacto@nike-log.com', categoria: 'Calzado', puntajeTotal: 8.67, estado: 'activo' },
  { idProveedor: 2, nombre: 'Adidas Supplies', ruc: '987654321', telefono: '555-0202', email: 'ventas@adidas-sup.com', categoria: 'Indumentaria', puntajeTotal: 6.67, estado: 'Evaluación' },
  { idProveedor: 3, nombre: 'Puma Distribuciones', ruc: '456123789', telefono: '555-0303', email: 'info@puma-dist.com', categoria: 'Accesorios', puntajeTotal: 5.33, estado: 'inactivo' },
];

// ─── Constants ────────────────────────────────────────────────────────────────
const CATEGORIAS = ['Calzado', 'Indumentaria', 'Accesorios'];
const ESTADOS: Proveedor['estado'][] = ['activo', 'inactivo', 'Evaluación'];

// ─── Empty form state ─────────────────────────────────────────────────────────
interface ProveedorForm {
  nombre: string;
  ruc: string;
  telefono: string;
  email: string;
  categoria: string;
  estado: Proveedor['estado'];
}

const EMPTY_FORM: ProveedorForm = {
  nombre: '',
  ruc: '',
  telefono: '',
  email: '',
  categoria: 'Calzado',
  estado: 'Evaluación',
};

// ─── Component ────────────────────────────────────────────────────────────────
const ProveedoresPage: React.FC = () => {
  const [proveedores, setProveedores] = useState<Proveedor[]>([]);
  const [loading, setLoading] = useState(true);
  const [error] = useState('');
  const [search, setSearch] = useState('');

  // Modal state
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<ProveedorForm>({ ...EMPTY_FORM });

  // ── Load mock data ──────────────────────────────────────────────────────────
  useEffect(() => {
    setTimeout(() => {
      setProveedores([...MOCK_PROVEEDORES]);
      setLoading(false);
    }, 600);
  }, []);

  // ── Helpers ─────────────────────────────────────────────────────────────────
  const filtered = proveedores.filter((p) =>
    p.nombre.toLowerCase().includes(search.toLowerCase())
  );

  const totalActivos = proveedores.filter((p) => p.estado === 'activo').length;
  const totalEvaluacion = proveedores.filter((p) => p.estado === 'Evaluación').length;

  const nextId = () =>
    proveedores.length > 0 ? Math.max(...proveedores.map((p) => p.idProveedor)) + 1 : 1;

  const getPuntajeColor = (puntaje: number) => {
    if (puntaje >= 7) return 'text-green-600';
    if (puntaje >= 5) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getPuntajeBg = (puntaje: number) => {
    if (puntaje >= 7) return 'bg-green-500';
    if (puntaje >= 5) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  const getEstadoBadge = (estado: Proveedor['estado']) => {
    switch (estado) {
      case 'activo':
        return 'badge-approved';
      case 'inactivo':
        return 'badge-rejected';
      case 'Evaluación':
        return 'badge-pending';
      default:
        return 'badge-pending';
    }
  };

  const getEstadoLabel = (estado: Proveedor['estado']) => {
    switch (estado) {
      case 'activo':
        return 'Activo';
      case 'inactivo':
        return 'Inactivo';
      case 'Evaluación':
        return 'Evaluación';
      default:
        return estado;
    }
  };

  // ── Modal handlers ──────────────────────────────────────────────────────────
  const openCreateModal = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM });
    setShowModal(true);
  };

  const openEditModal = (proveedor: Proveedor) => {
    setEditingId(proveedor.idProveedor);
    setForm({
      nombre: proveedor.nombre,
      ruc: proveedor.ruc,
      telefono: proveedor.telefono,
      email: proveedor.email,
      categoria: proveedor.categoria,
      estado: proveedor.estado,
    });
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingId(null);
    setForm({ ...EMPTY_FORM });
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  // ── CRUD operations ─────────────────────────────────────────────────────────
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Validation
    if (!form.nombre.trim() || !form.ruc.trim()) {
      Swal.fire({
        title: 'Campos requeridos',
        text: 'El nombre y RUC son obligatorios.',
        icon: 'error',
        confirmButtonColor: '#D0021B',
      });
      return;
    }

    // Check RUC uniqueness
    const duplicateRuc = proveedores.find(
      (p) => p.ruc === form.ruc.trim() && p.idProveedor !== editingId
    );
    if (duplicateRuc) {
      Swal.fire({
        title: 'RUC duplicado',
        text: `Ya existe un proveedor con el RUC "${form.ruc}".`,
        icon: 'error',
        confirmButtonColor: '#D0021B',
      });
      return;
    }

    if (editingId !== null) {
      // Update
      setProveedores((prev) =>
        prev.map((p) =>
          p.idProveedor === editingId
            ? { ...p, ...form, nombre: form.nombre.trim(), ruc: form.ruc.trim() }
            : p
        )
      );
      closeModal();
      Swal.fire({
        title: '¡Actualizado!',
        text: 'El proveedor fue actualizado correctamente.',
        icon: 'success',
        confirmButtonColor: '#D0021B',
      });
    } else {
      // Create
      const newProveedor: Proveedor = {
        idProveedor: nextId(),
        nombre: form.nombre.trim(),
        ruc: form.ruc.trim(),
        telefono: form.telefono.trim(),
        email: form.email.trim(),
        categoria: form.categoria,
        puntajeTotal: 0,
        estado: form.estado,
      };
      setProveedores((prev) => [...prev, newProveedor]);
      closeModal();
      Swal.fire({
        title: '¡Registrado!',
        text: 'El proveedor fue registrado correctamente.',
        icon: 'success',
        confirmButtonColor: '#D0021B',
      });
    }
  };

  const handleDelete = async (proveedor: Proveedor) => {
    const result = await Swal.fire({
      title: '¿Estás seguro?',
      text: `Se inactivará al proveedor "${proveedor.nombre}". Esta acción no se puede deshacer.`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#D0021B',
      cancelButtonColor: '#4A4A4A',
      confirmButtonText: 'Sí, inactivar',
      cancelButtonText: 'Cancelar',
    });

    if (result.isConfirmed) {
      setProveedores((prev) =>
        prev.map((p) =>
          p.idProveedor === proveedor.idProveedor ? { ...p, estado: 'inactivo' as const } : p
        )
      );
      Swal.fire({
        title: '¡Inactivado!',
        text: `El proveedor "${proveedor.nombre}" fue inactivado.`,
        icon: 'success',
        confirmButtonColor: '#D0021B',
      });
    }
  };

  // ── Render ──────────────────────────────────────────────────────────────────
  return (
    <div>
      <PageHeader
        title="Gestión de Proveedores"
        subtitle="Registra, edita y administra los proveedores de Fairplay"
        action={
          <button onClick={openCreateModal} className="btn-primary flex items-center gap-2">
            <Plus size={18} />
            Nuevo Proveedor
          </button>
        }
      />

      {/* Stats Row */}
      {!loading && !error && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <StatCard
            label="Total Proveedores"
            value={proveedores.length}
            icon={<Users size={22} />}
            accent
          />
          <StatCard
            label="Activos"
            value={totalActivos}
            icon={<UserCheck size={22} />}
          />
          <StatCard
            label="En Evaluación"
            value={totalEvaluacion}
            icon={<AlertCircle size={22} />}
          />
        </div>
      )}

      {/* Search */}
      {!loading && !error && proveedores.length > 0 && (
        <div className="mb-6">
          <div className="relative max-w-md">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-fairplay-gray-soft" />
            <input
              type="text"
              placeholder="Buscar por nombre..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input-fp pl-10 w-full"
            />
          </div>
        </div>
      )}

      {/* Loading */}
      {loading && <LoadingSpinner message="Cargando proveedores..." />}

      {/* Error */}
      {!loading && error && (
        <div className="card-red p-6 text-center">
          <p className="text-fairplay-red font-display font-bold uppercase tracking-wider">{error}</p>
        </div>
      )}

      {/* Empty */}
      {!loading && !error && proveedores.length === 0 && (
        <EmptyState
          title="Sin proveedores"
          description="Aún no se han registrado proveedores en el sistema."
          action={
            <button onClick={openCreateModal} className="btn-primary flex items-center gap-2">
              <Plus size={18} />
              Registrar Primer Proveedor
            </button>
          }
        />
      )}

      {/* No search results */}
      {!loading && !error && proveedores.length > 0 && filtered.length === 0 && (
        <EmptyState
          title="Sin resultados"
          description={`No se encontraron proveedores que coincidan con "${search}".`}
        />
      )}

      {/* Table */}
      {!loading && !error && filtered.length > 0 && (
        <div className="overflow-x-auto animate-fade-up">
          <table className="w-full border-2 border-fairplay-black">
            <thead>
              <tr className="bg-fairplay-black text-white">
                <th className="font-display font-bold uppercase tracking-wider text-xs px-4 py-3 text-left">Nombre</th>
                <th className="font-display font-bold uppercase tracking-wider text-xs px-4 py-3 text-left">RUC</th>
                <th className="font-display font-bold uppercase tracking-wider text-xs px-4 py-3 text-left">Teléfono</th>
                <th className="font-display font-bold uppercase tracking-wider text-xs px-4 py-3 text-left">Email</th>
                <th className="font-display font-bold uppercase tracking-wider text-xs px-4 py-3 text-left">Categoría</th>
                <th className="font-display font-bold uppercase tracking-wider text-xs px-4 py-3 text-left">Puntaje</th>
                <th className="font-display font-bold uppercase tracking-wider text-xs px-4 py-3 text-left">Estado</th>
                <th className="font-display font-bold uppercase tracking-wider text-xs px-4 py-3 text-left">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((prov, i) => (
                <tr
                  key={prov.idProveedor}
                  className={`border-b-2 border-fairplay-gray-light transition-colors hover:bg-fairplay-red-muted ${i % 2 === 0 ? 'bg-white' : 'bg-fairplay-gray-light'}`}
                >
                  <td className="px-4 py-3 font-display font-bold text-sm text-fairplay-black uppercase tracking-wide">
                    {prov.nombre}
                  </td>
                  <td className="px-4 py-3 font-mono text-sm text-fairplay-gray-mid">
                    {prov.ruc}
                  </td>
                  <td className="px-4 py-3 font-body text-sm text-fairplay-gray-mid">
                    {prov.telefono || '—'}
                  </td>
                  <td className="px-4 py-3 font-body text-sm text-fairplay-gray-mid">
                    {prov.email || '—'}
                  </td>
                  <td className="px-4 py-3">
                    <span className="font-display text-xs font-bold uppercase tracking-wider bg-fairplay-gray-light border border-fairplay-gray-soft/30 px-2 py-1">
                      {prov.categoria}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="w-16 h-2 bg-fairplay-gray-light rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full ${getPuntajeBg(prov.puntajeTotal)}`}
                          style={{ width: `${(prov.puntajeTotal / 10) * 100}%` }}
                        />
                      </div>
                      <span className={`font-mono text-sm font-bold ${getPuntajeColor(prov.puntajeTotal)}`}>
                        {prov.puntajeTotal.toFixed(2)}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className={getEstadoBadge(prov.estado)}>
                      {getEstadoLabel(prov.estado)}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => openEditModal(prov)}
                        className="p-2 border-2 border-fairplay-black hover:bg-fairplay-black hover:text-white transition-colors"
                        title="Editar proveedor"
                      >
                        <Pencil size={14} />
                      </button>
                      <button
                        onClick={() => handleDelete(prov)}
                        className="p-2 border-2 border-fairplay-red text-fairplay-red hover:bg-fairplay-red hover:text-white transition-colors"
                        title="Inactivar proveedor"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* ── Modal Overlay ──────────────────────────────────────────────────────── */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4">
          <div className="card p-6 w-full max-w-lg animate-slide-in">
            {/* Modal Header */}
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="w-1 h-6 bg-fairplay-red" />
                <h2 className="font-display font-black uppercase tracking-wider text-xl text-fairplay-black">
                  {editingId !== null ? 'Editar Proveedor' : 'Nuevo Proveedor'}
                </h2>
              </div>
              <button
                onClick={closeModal}
                className="p-2 hover:bg-fairplay-gray-light transition-colors"
              >
                <X size={20} className="text-fairplay-gray-mid" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Nombre */}
              <div>
                <label className="label-fp">Nombre *</label>
                <input
                  type="text"
                  name="nombre"
                  value={form.nombre}
                  onChange={handleChange}
                  placeholder="Ej: Nike Logistics"
                  className="input-fp w-full"
                  required
                />
              </div>

              {/* RUC */}
              <div>
                <label className="label-fp">RUC *</label>
                <input
                  type="text"
                  name="ruc"
                  value={form.ruc}
                  onChange={handleChange}
                  placeholder="Ej: 123456789"
                  className="input-fp w-full"
                  required
                />
              </div>

              {/* Teléfono & Email */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="label-fp">Teléfono</label>
                  <input
                    type="text"
                    name="telefono"
                    value={form.telefono}
                    onChange={handleChange}
                    placeholder="Ej: 555-0101"
                    className="input-fp w-full"
                  />
                </div>
                <div>
                  <label className="label-fp">Email</label>
                  <input
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="Ej: contacto@empresa.com"
                    className="input-fp w-full"
                  />
                </div>
              </div>

              {/* Categoría & Estado */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="label-fp">Categoría</label>
                  <select
                    name="categoria"
                    value={form.categoria}
                    onChange={handleChange}
                    className="input-fp w-full"
                  >
                    {CATEGORIAS.map((cat) => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="label-fp">Estado</label>
                  <select
                    name="estado"
                    value={form.estado}
                    onChange={handleChange}
                    className="input-fp w-full"
                  >
                    {ESTADOS.map((est) => (
                      <option key={est} value={est}>
                        {est === 'activo' ? 'Activo' : est === 'inactivo' ? 'Inactivo' : 'Evaluación'}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t-2 border-fairplay-gray-light">
                <button type="button" onClick={closeModal} className="btn-ghost">
                  Cancelar
                </button>
                <button type="submit" className="btn-primary flex items-center gap-2">
                  {editingId !== null ? (
                    <>
                      <Pencil size={16} />
                      Guardar Cambios
                    </>
                  ) : (
                    <>
                      <Plus size={16} />
                      Registrar Proveedor
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProveedoresPage;
