import React, { useState, useEffect } from 'react';
import { Plus, Pencil, Trash2, Package, Search, X, Filter, DollarSign, Boxes } from 'lucide-react';
import Swal from 'sweetalert2';
import { PageHeader, LoadingSpinner, EmptyState, StatCard } from '../components/ui';

// ─── Interfaces ───────────────────────────────────────────────────────────────
interface Producto {
  idProducto: number;
  nombre: string;
  descripcion: string;
  categoria: string;
  precioUnitario: number;
  unidad: string;
  stockDisponible: number;
  idProveedor: number;
  nombreProveedor: string;
  imagen?: string;
  activo: boolean;
}

interface ProveedorSimple {
  idProveedor: number;
  nombre: string;
}

// ─── Mock Data ────────────────────────────────────────────────────────────────
const MOCK_PROVEEDORES_SIMPLE: ProveedorSimple[] = [
  { idProveedor: 1, nombre: 'Nike Logistics' },
  { idProveedor: 2, nombre: 'Adidas Supplies' },
  { idProveedor: 3, nombre: 'Puma Distribuciones' },
];

const MOCK_PRODUCTOS: Producto[] = [
  { idProducto: 1, nombre: 'Zapatillas Running Pro', descripcion: 'Zapatillas de alto rendimiento para running', categoria: 'Calzado', precioUnitario: 150.00, unidad: 'par', stockDisponible: 50, idProveedor: 1, nombreProveedor: 'Nike Logistics', activo: true },
  { idProducto: 2, nombre: 'Polera Deportiva Dry', descripcion: 'Polera con tecnología de secado rápido', categoria: 'Indumentaria', precioUnitario: 35.00, unidad: 'unidad', stockDisponible: 200, idProveedor: 2, nombreProveedor: 'Adidas Supplies', activo: true },
  { idProducto: 3, nombre: 'Gorra Deportiva', descripcion: 'Gorra con protección UV', categoria: 'Accesorios', precioUnitario: 15.00, unidad: 'unidad', stockDisponible: 150, idProveedor: 3, nombreProveedor: 'Puma Distribuciones', activo: true },
  { idProducto: 4, nombre: 'Short Running', descripcion: 'Short ligero para entrenamiento', categoria: 'Indumentaria', precioUnitario: 28.00, unidad: 'unidad', stockDisponible: 100, idProveedor: 2, nombreProveedor: 'Adidas Supplies', activo: true },
  { idProducto: 5, nombre: 'Muñequeras x2', descripcion: 'Par de muñequeras absorbentes', categoria: 'Accesorios', precioUnitario: 10.00, unidad: 'par', stockDisponible: 80, idProveedor: 3, nombreProveedor: 'Puma Distribuciones', activo: true },
];

const CATEGORIAS = ['Calzado', 'Indumentaria', 'Accesorios'];

// ─── Empty form state ─────────────────────────────────────────────────────────
const EMPTY_FORM = {
  nombre: '',
  descripcion: '',
  categoria: 'Calzado',
  precioUnitario: 0,
  unidad: 'unidad',
  stockDisponible: 0,
  idProveedor: MOCK_PROVEEDORES_SIMPLE[0].idProveedor,
  activo: true,
};

// ─── Component ────────────────────────────────────────────────────────────────
const ProductosPage: React.FC = () => {
  const [productos, setProductos] = useState<Producto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Filters
  const [search, setSearch] = useState('');
  const [categoriaFiltro, setCategoriaFiltro] = useState('');

  // Modal
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Producto | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);

  // ─── Helpers ──────────────────────────────────────────────────────────────
  const formatPrice = (price: number) =>
    new Intl.NumberFormat('es-BO', { style: 'currency', currency: 'BOB' }).format(price);

  // ─── Load data ────────────────────────────────────────────────────────────
  useEffect(() => {
    setLoading(true);
    setError('');
    const timer = setTimeout(() => {
      try {
        setProductos([...MOCK_PRODUCTOS]);
      } catch {
        setError('No se pudieron cargar los productos.');
      } finally {
        setLoading(false);
      }
    }, 600);
    return () => clearTimeout(timer);
  }, []);

  // ─── Filtering ────────────────────────────────────────────────────────────
  const filtered = productos.filter((p) => {
    const matchSearch =
      p.nombre.toLowerCase().includes(search.toLowerCase()) ||
      p.descripcion.toLowerCase().includes(search.toLowerCase()) ||
      p.nombreProveedor.toLowerCase().includes(search.toLowerCase());
    const matchCategoria = categoriaFiltro === '' || p.categoria === categoriaFiltro;
    return matchSearch && matchCategoria;
  });

  // ─── Stats ────────────────────────────────────────────────────────────────
  const totalProductos = productos.length;
  const productosActivos = productos.filter((p) => p.activo).length;
  const valorTotalInventario = productos.reduce(
    (acc, p) => acc + p.precioUnitario * p.stockDisponible,
    0
  );

  // ─── Modal handlers ──────────────────────────────────────────────────────
  const openCreateModal = () => {
    setEditingProduct(null);
    setForm({ ...EMPTY_FORM });
    setShowModal(true);
  };

  const openEditModal = (producto: Producto) => {
    setEditingProduct(producto);
    setForm({
      nombre: producto.nombre,
      descripcion: producto.descripcion,
      categoria: producto.categoria,
      precioUnitario: producto.precioUnitario,
      unidad: producto.unidad,
      stockDisponible: producto.stockDisponible,
      idProveedor: producto.idProveedor,
      activo: producto.activo,
    });
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingProduct(null);
    setForm({ ...EMPTY_FORM });
  };

  const handleFormChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value, type } = e.target;
    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked;
      setForm((prev) => ({ ...prev, [name]: checked }));
    } else if (type === 'number') {
      setForm((prev) => ({ ...prev, [name]: parseFloat(value) || 0 }));
    } else {
      setForm((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!form.nombre.trim()) {
      Swal.fire({ title: 'Error', text: 'El nombre del producto es obligatorio.', icon: 'error', confirmButtonColor: '#D0021B' });
      return;
    }
    if (form.precioUnitario <= 0) {
      Swal.fire({ title: 'Error', text: 'El precio unitario debe ser mayor a 0.', icon: 'error', confirmButtonColor: '#D0021B' });
      return;
    }

    const proveedor = MOCK_PROVEEDORES_SIMPLE.find((p) => p.idProveedor === Number(form.idProveedor));

    if (editingProduct) {
      // Update
      setProductos((prev) =>
        prev.map((p) =>
          p.idProducto === editingProduct.idProducto
            ? {
                ...p,
                nombre: form.nombre.trim(),
                descripcion: form.descripcion.trim(),
                categoria: form.categoria,
                precioUnitario: form.precioUnitario,
                unidad: form.unidad,
                stockDisponible: form.stockDisponible,
                idProveedor: Number(form.idProveedor),
                nombreProveedor: proveedor?.nombre ?? '',
                activo: form.activo,
              }
            : p
        )
      );
      closeModal();
      Swal.fire({ title: '¡Actualizado!', text: 'El producto fue actualizado correctamente.', icon: 'success', confirmButtonColor: '#D0021B' });
    } else {
      // Create
      const newId = productos.length > 0 ? Math.max(...productos.map((p) => p.idProducto)) + 1 : 1;
      const newProducto: Producto = {
        idProducto: newId,
        nombre: form.nombre.trim(),
        descripcion: form.descripcion.trim(),
        categoria: form.categoria,
        precioUnitario: form.precioUnitario,
        unidad: form.unidad,
        stockDisponible: form.stockDisponible,
        idProveedor: Number(form.idProveedor),
        nombreProveedor: proveedor?.nombre ?? '',
        activo: form.activo,
      };
      setProductos((prev) => [...prev, newProducto]);
      closeModal();
      Swal.fire({ title: '¡Creado!', text: 'El producto fue registrado correctamente.', icon: 'success', confirmButtonColor: '#D0021B' });
    }
  };

  // ─── Delete ───────────────────────────────────────────────────────────────
  const handleDelete = async (producto: Producto) => {
    const result = await Swal.fire({
      title: '¿Estás seguro?',
      text: `Se eliminará "${producto.nombre}". Esta acción no se puede deshacer.`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#D0021B',
      cancelButtonColor: '#4A4A4A',
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar',
    });
    if (result.isConfirmed) {
      setProductos((prev) => prev.filter((p) => p.idProducto !== producto.idProducto));
      Swal.fire({ title: '¡Eliminado!', text: 'El producto fue eliminado correctamente.', icon: 'success', confirmButtonColor: '#D0021B' });
    }
  };

  // ─── Render ───────────────────────────────────────────────────────────────
  return (
    <div>
      <PageHeader
        title="Gestión de Productos"
        subtitle="Registra y administra el inventario de productos"
        action={
          <button onClick={openCreateModal} className="btn-primary flex items-center gap-2">
            <Plus size={18} />
            Nuevo Producto
          </button>
        }
      />

      {/* Stats Row */}
      {!loading && !error && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <StatCard
            label="Total Productos"
            value={totalProductos}
            icon={<Package size={22} />}
          />
          <StatCard
            label="Productos Activos"
            value={productosActivos}
            icon={<Boxes size={22} />}
          />
          <StatCard
            label="Valor Total del Inventario"
            value={formatPrice(valorTotalInventario)}
            icon={<DollarSign size={22} />}
            accent
          />
        </div>
      )}

      {/* Filter Bar */}
      {!loading && !error && (
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="relative flex-1">
            <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-fairplay-gray-soft" />
            <input
              type="text"
              placeholder="Buscar por nombre, descripción o proveedor..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input-fp pl-11"
            />
          </div>
          <div className="relative">
            <Filter size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-fairplay-gray-soft" />
            <select
              value={categoriaFiltro}
              onChange={(e) => setCategoriaFiltro(e.target.value)}
              className="input-fp pl-9 pr-8 appearance-none cursor-pointer min-w-[180px]"
            >
              <option value="">Todas las categorías</option>
              {CATEGORIAS.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>
        </div>
      )}

      {/* Loading */}
      {loading && <LoadingSpinner message="Cargando productos..." />}

      {/* Error */}
      {!loading && error && (
        <div className="card-red p-6 text-center">
          <p className="text-fairplay-red font-display font-bold uppercase tracking-wider">{error}</p>
        </div>
      )}

      {/* Empty */}
      {!loading && !error && filtered.length === 0 && (
        <EmptyState
          title="Sin productos"
          description="No se encontraron productos con los filtros aplicados."
          action={
            <button onClick={openCreateModal} className="btn-primary flex items-center gap-2">
              <Plus size={18} />
              Registrar Primer Producto
            </button>
          }
        />
      )}

      {/* Table */}
      {!loading && !error && filtered.length > 0 && (
        <>
          <p className="font-mono text-xs text-fairplay-gray-soft uppercase tracking-widest mb-4">
            {filtered.length} producto{filtered.length !== 1 ? 's' : ''} encontrado{filtered.length !== 1 ? 's' : ''}
          </p>

          <div className="overflow-x-auto">
            <table className="w-full border-2 border-fairplay-black">
              <thead>
                <tr className="bg-fairplay-black text-white">
                  <th className="font-display font-bold uppercase tracking-wider text-xs px-4 py-3 text-left">Nombre</th>
                  <th className="font-display font-bold uppercase tracking-wider text-xs px-4 py-3 text-left">Descripción</th>
                  <th className="font-display font-bold uppercase tracking-wider text-xs px-4 py-3 text-left">Categoría</th>
                  <th className="font-display font-bold uppercase tracking-wider text-xs px-4 py-3 text-left">Precio Unit.</th>
                  <th className="font-display font-bold uppercase tracking-wider text-xs px-4 py-3 text-left">Stock</th>
                  <th className="font-display font-bold uppercase tracking-wider text-xs px-4 py-3 text-left">Unidad</th>
                  <th className="font-display font-bold uppercase tracking-wider text-xs px-4 py-3 text-left">Proveedor</th>
                  <th className="font-display font-bold uppercase tracking-wider text-xs px-4 py-3 text-left">Estado</th>
                  <th className="font-display font-bold uppercase tracking-wider text-xs px-4 py-3 text-left">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((producto, i) => (
                  <tr
                    key={producto.idProducto}
                    className={`border-b-2 border-fairplay-gray-light hover:bg-fairplay-red-muted transition-colors ${i % 2 === 0 ? 'bg-white' : 'bg-fairplay-gray-light'}`}
                  >
                    <td className="px-4 py-3 font-display font-bold text-sm text-fairplay-black">{producto.nombre}</td>
                    <td className="px-4 py-3 font-body text-sm text-fairplay-gray-mid max-w-[200px] truncate">{producto.descripcion}</td>
                    <td className="px-4 py-3">
                      <span className="font-display font-semibold uppercase tracking-wider text-xs bg-fairplay-gray-light border border-fairplay-gray-soft px-2 py-1">
                        {producto.categoria}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-display font-bold text-fairplay-red text-sm">{formatPrice(producto.precioUnitario)}</td>
                    <td className="px-4 py-3 font-mono text-sm text-fairplay-black font-bold">{producto.stockDisponible}</td>
                    <td className="px-4 py-3 font-body text-sm text-fairplay-gray-mid">{producto.unidad}</td>
                    <td className="px-4 py-3 font-body text-sm text-fairplay-black">{producto.nombreProveedor}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`font-display font-bold uppercase tracking-wider text-xs px-2 py-1 ${
                          producto.activo
                            ? 'bg-green-100 text-green-700 border border-green-400'
                            : 'bg-red-100 text-red-700 border border-red-400'
                        }`}
                      >
                        {producto.activo ? 'Activo' : 'Inactivo'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => openEditModal(producto)}
                          className="p-2 border-2 border-fairplay-gray-soft hover:border-fairplay-black hover:bg-fairplay-gray-light transition-colors"
                          title="Editar"
                        >
                          <Pencil size={14} className="text-fairplay-gray-mid" />
                        </button>
                        <button
                          onClick={() => handleDelete(producto)}
                          className="p-2 border-2 border-fairplay-gray-soft hover:border-fairplay-red hover:bg-fairplay-red-muted transition-colors"
                          title="Eliminar"
                        >
                          <Trash2 size={14} className="text-fairplay-red" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* ─── Modal Form ──────────────────────────────────────────────────────── */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
          <div className="bg-white w-full max-w-2xl mx-4 border-2 border-fairplay-black shadow-fp-dark animate-slide-in max-h-[90vh] overflow-y-auto">
            {/* Modal header */}
            <div className="flex items-center justify-between bg-fairplay-black px-6 py-4">
              <h2 className="font-display font-black uppercase tracking-wider text-white text-lg">
                {editingProduct ? 'Editar Producto' : 'Nuevo Producto'}
              </h2>
              <button onClick={closeModal} className="text-white hover:text-fairplay-red transition-colors">
                <X size={20} />
              </button>
            </div>

            {/* Modal body */}
            <form onSubmit={handleSubmit} className="p-6 space-y-5">
              {/* Nombre */}
              <div>
                <label className="label-fp">Nombre *</label>
                <input
                  type="text"
                  name="nombre"
                  value={form.nombre}
                  onChange={handleFormChange}
                  className="input-fp"
                  placeholder="Nombre del producto"
                  required
                />
              </div>

              {/* Descripcion */}
              <div>
                <label className="label-fp">Descripción</label>
                <textarea
                  name="descripcion"
                  value={form.descripcion}
                  onChange={handleFormChange}
                  className="input-fp min-h-[80px] resize-y"
                  placeholder="Descripción del producto"
                  rows={3}
                />
              </div>

              {/* Categoria + Unidad */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="label-fp">Categoría</label>
                  <select
                    name="categoria"
                    value={form.categoria}
                    onChange={handleFormChange}
                    className="input-fp"
                  >
                    {CATEGORIAS.map((cat) => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="label-fp">Unidad</label>
                  <select
                    name="unidad"
                    value={form.unidad}
                    onChange={handleFormChange}
                    className="input-fp"
                  >
                    <option value="unidad">unidad</option>
                    <option value="par">par</option>
                  </select>
                </div>
              </div>

              {/* Precio + Stock */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="label-fp">Precio Unitario (BOB) *</label>
                  <input
                    type="number"
                    name="precioUnitario"
                    value={form.precioUnitario}
                    onChange={handleFormChange}
                    className="input-fp"
                    step="0.01"
                    min="0"
                    required
                  />
                </div>
                <div>
                  <label className="label-fp">Stock Disponible</label>
                  <input
                    type="number"
                    name="stockDisponible"
                    value={form.stockDisponible}
                    onChange={handleFormChange}
                    className="input-fp"
                    min="0"
                  />
                </div>
              </div>

              {/* Proveedor */}
              <div>
                <label className="label-fp">Proveedor</label>
                <select
                  name="idProveedor"
                  value={form.idProveedor}
                  onChange={handleFormChange}
                  className="input-fp"
                >
                  {MOCK_PROVEEDORES_SIMPLE.map((prov) => (
                    <option key={prov.idProveedor} value={prov.idProveedor}>
                      {prov.nombre}
                    </option>
                  ))}
                </select>
              </div>

              {/* Activo */}
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  name="activo"
                  checked={form.activo}
                  onChange={handleFormChange}
                  id="activo-checkbox"
                  className="w-4 h-4 accent-[#D0021B]"
                />
                <label htmlFor="activo-checkbox" className="font-display font-semibold uppercase tracking-wider text-xs text-fairplay-gray-mid cursor-pointer">
                  Producto Activo
                </label>
              </div>

              {/* Actions */}
              <div className="flex justify-end gap-3 pt-4 border-t-2 border-fairplay-gray-light">
                <button type="button" onClick={closeModal} className="btn-ghost border-2 border-fairplay-gray-soft">
                  Cancelar
                </button>
                <button type="submit" className="btn-primary flex items-center gap-2">
                  <Package size={16} />
                  {editingProduct ? 'Guardar Cambios' : 'Registrar Producto'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductosPage;
