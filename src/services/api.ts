import axios from 'axios';
import type {
  SolicitudCompra,
  OrdenCompra,
  ProductoCatalogo,
  Proveedor,
  Pago,
  EvaluacionProveedor,
  ApiResponse,
} from '../types';

// ─── Axios instance ───────────────────────────────────────────────────────────
const api = axios.create({
  baseURL: (import.meta as any).env.VITE_API_URL ?? 'http://localhost:8080/api',
  headers: { 'Content-Type': 'application/json' },
});

// Attach JWT token from localStorage on every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('fp_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Redirect to login on 401
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('fp_token');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

// ─── Auth ─────────────────────────────────────────────────────────────────────
export const authService = {
  login: (email: string, password: string) =>
    api.post<ApiResponse<{ token: string; usuario: object }>>('/auth/login', { email, password }),

  logout: () => {
    localStorage.removeItem('fp_token');
  },
};

// ─── Catálogo / Productos ─────────────────────────────────────────────────────
export const catalogoService = {
  getProductos: (categoria?: string) =>
    api.get<ApiResponse<ProductoCatalogo[]>>('/productos', { params: { categoria } }),

  getProductoById: (id: number) =>
    api.get<ApiResponse<ProductoCatalogo>>(`/productos/${id}`),

  getCategorias: () =>
    api.get<ApiResponse<string[]>>('/productos/categorias'),
};

// ─── Proveedores ──────────────────────────────────────────────────────────────
export const proveedorService = {
  getProveedores: () =>
    api.get<ApiResponse<Proveedor[]>>('/proveedores'),

  getProveedorById: (id: number) =>
    api.get<ApiResponse<Proveedor>>(`/proveedores/${id}`),

  evaluarProveedor: (data: Omit<EvaluacionProveedor, 'idEvaluacion' | 'fecha' | 'puntajeTotal'>) =>
    api.post<ApiResponse<EvaluacionProveedor>>('/evaluaciones', data),
};

// ─── Solicitudes de Compra ────────────────────────────────────────────────────
export const solicitudService = {
  getMisSolicitudes: () =>
    api.get<ApiResponse<SolicitudCompra[]>>('/solicitudes/mis-solicitudes'),

  getSolicitudById: (id: number) =>
    api.get<ApiResponse<SolicitudCompra>>(`/solicitudes/${id}`),

  crearSolicitud: (data: Partial<SolicitudCompra>) =>
    api.post<ApiResponse<SolicitudCompra>>('/solicitudes', data),

  cancelarSolicitud: (id: number) =>
    api.patch<ApiResponse<SolicitudCompra>>(`/solicitudes/${id}/cancelar`),
};

// ─── Órdenes de Compra ────────────────────────────────────────────────────────
export const ordenService = {
  getMisOrdenes: () =>
    api.get<ApiResponse<OrdenCompra[]>>('/ordenes/mis-ordenes'),

  getOrdenById: (id: number) =>
    api.get<ApiResponse<OrdenCompra>>(`/ordenes/${id}`),

  confirmarEntrega: (id: number) =>
    api.patch<ApiResponse<OrdenCompra>>(`/ordenes/${id}/confirmar-entrega`),
};

// ─── Pagos ────────────────────────────────────────────────────────────────────
export const pagoService = {
  getMisPagos: () =>
    api.get<ApiResponse<Pago[]>>('/pagos/mis-pagos'),

  getPagoByOrden: (idOrden: number) =>
    api.get<ApiResponse<Pago>>(`/pagos/orden/${idOrden}`),
};

export default api;
