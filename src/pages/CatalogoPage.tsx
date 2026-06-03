import React, { useState, useEffect } from 'react';
import { Search, Filter, RefreshCw } from 'lucide-react';
import { catalogoService } from '../services/api';
import type { ProductoCatalogo } from '../types';
import ProductCard from '../components/catalog/ProductCard';
import { PageHeader, LoadingSpinner, EmptyState } from '../components/ui';

const CatalogoPage: React.FC = () => {
  const [productos, setProductos] = useState<ProductoCatalogo[]>([]);
  const [categorias, setCategorias] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [catActiva, setCatActiva] = useState<string>('');

  const fetchData = async () => {
    setLoading(true);
    setError('');
    try {
      const [prodsRes, catsRes] = await Promise.all([
        catalogoService.getProductos(catActiva || undefined),
        catalogoService.getCategorias(),
      ]);
      setProductos(prodsRes.data.data);
      setCategorias(catsRes.data.data);
    } catch {
      setError('No se pudo cargar el catálogo. Verifica tu conexión con el servidor.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, [catActiva]);

  const filtered = productos.filter((p) =>
    p.nombre.toLowerCase().includes(search.toLowerCase()) ||
    p.nombreProveedor.toLowerCase().includes(search.toLowerCase()) ||
    p.descripcion.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <PageHeader
        title="Catálogo de Productos"
        subtitle="Selecciona los artículos que deseas solicitar a nuestros proveedores asignados"
      />

      {/* Search & filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-fairplay-gray-soft" />
          <input
            type="text"
            placeholder="Buscar producto, proveedor..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input-fp pl-11"
          />
        </div>
        <button
          onClick={fetchData}
          className="btn-ghost flex items-center gap-2 border-2 border-fairplay-gray-soft"
        >
          <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
          Actualizar
        </button>
      </div>

      {/* Category filters */}
      <div className="flex gap-2 flex-wrap mb-8">
        <button
          onClick={() => setCatActiva('')}
          className={`font-display font-semibold uppercase tracking-wider text-xs px-4 py-2 border-2 transition-all
            ${catActiva === '' ? 'bg-fairplay-black text-white border-fairplay-black' : 'bg-white text-fairplay-gray-mid border-fairplay-gray-soft hover:border-fairplay-black'}`}
        >
          <Filter size={12} className="inline mr-1" />
          Todos
        </button>
        {categorias.map((cat) => (
          <button
            key={cat}
            onClick={() => setCatActiva(cat)}
            className={`font-display font-semibold uppercase tracking-wider text-xs px-4 py-2 border-2 transition-all
              ${catActiva === cat ? 'bg-fairplay-red text-white border-fairplay-red' : 'bg-white text-fairplay-gray-mid border-fairplay-gray-soft hover:border-fairplay-red hover:text-fairplay-red'}`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* States */}
      {loading && <LoadingSpinner message="Cargando catálogo..." />}

      {!loading && error && (
        <div className="card-red p-6 text-center">
          <p className="text-fairplay-red font-display font-bold uppercase tracking-wider mb-3">{error}</p>
          <button onClick={fetchData} className="btn-primary">Reintentar</button>
        </div>
      )}

      {!loading && !error && (
        <>
          <p className="font-mono text-xs text-fairplay-gray-soft uppercase tracking-widest mb-4">
            {filtered.length} producto{filtered.length !== 1 ? 's' : ''} encontrado{filtered.length !== 1 ? 's' : ''}
          </p>

          {filtered.length === 0 ? (
            <EmptyState
              title="Sin resultados"
              description="Prueba con otro término de búsqueda o categoría diferente."
            />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {filtered.map((producto, i) => (
                <div
                  key={producto.idProducto}
                  style={{ animationDelay: `${i * 0.05}s` }}
                >
                  <ProductCard producto={producto} />
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default CatalogoPage;
