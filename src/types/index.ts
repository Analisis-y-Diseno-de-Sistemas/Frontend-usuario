// =====================
// ENTIDADES PRINCIPALES
// =====================

export interface Usuario {
  idUsuario: number;
  nombre: string;
  email: string;
  rol: 'Compras' | 'Finanzas' | 'Gerencia' | 'Administrador';
}

export interface Proveedor {
  idProveedor: number;
  nombre: string;
  ruc: string;
  telefono: string;
  email: string;
  categoria: string;
  puntajeTotal: number;
  estado: 'activo' | 'inactivo' | 'Evaluación';
  logoUrl?: string;
  createdAt?: string;
}

export interface ProductoCatalogo {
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
}

export interface ItemSolicitud {
  idProducto: number;
  nombre: string;
  cantidad: number;
  precioUnitario: number;
  unidad: string;
  nombreProveedor: string;
  idProveedor: number;
}

export interface SolicitudCompra {
  idSolicitud: number;
  fecha: string;
  descripcion: string;
  estado: 'Pendiente' | 'Aprobada' | 'Rechazada' | 'Entregada';
  idUsuario: number;
  nombreSolicitante: string;
  items: ItemSolicitud[];
  montoTotal: number;
  observaciones?: string;
}

export interface OrdenCompra {
  idOrden: number;
  numero: string;
  fecha: string;
  montoTotal: number;
  estado: 'Pendiente' | 'Aprobada' | 'Entregada' | 'Cancelada';
  idProveedor: number;
  nombreProveedor: string;
  idSolicitud: number;
  items: ItemSolicitud[];
}

export interface Contrato {
  idContrato: number;
  numero: string;
  fechaInicio: string;
  fechaVencimiento: string;
  monto: number;
  idProveedor: number;
  nombreProveedor: string;
  estado: 'Vigente' | 'Vencido' | 'Por vencer' | 'Por Renovar';
  documentoUrl?: string;
}

export interface Pago {
  idPago: number;
  fecha: string;
  monto: number;
  metodo: string;
  comprobante: string;
  idOrden: number;
  numeroOrden: string;
}

export interface EvaluacionProveedor {
  idEvaluacion: number;
  fecha: string;
  puntCalidad: number;
  puntPrecio: number;
  puntEntrega: number;
  puntajeTotal: number;
  idProveedor: number;
}

// =====================
// ESTADOS UI / CONTEXTO
// =====================

export interface CartItem extends ItemSolicitud {
  subtotal: number;
}

export interface AuthState {
  usuario: Usuario | null;
  token: string | null;
  isAuthenticated: boolean;
}

export interface ApiResponse<T> {
  data: T;
  message: string;
  success: boolean;
}
