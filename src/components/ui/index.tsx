import React from 'react';
import { Loader2, PackageSearch } from 'lucide-react';
import clsx from 'clsx';

// ─── StatusBadge ─────────────────────────────────────────────────────────────
type Status = 'Pendiente' | 'Aprobada' | 'Rechazada' | 'Entregada' | 'Cancelada' | 'Vigente' | 'Vencido' | 'Por vencer';

const statusMap: Record<Status, string> = {
  Pendiente: 'badge-pending',
  Aprobada: 'badge-approved',
  Entregada: 'badge-delivered',
  Rechazada: 'badge-rejected',
  Cancelada: 'badge-rejected',
  Vigente: 'badge-approved',
  Vencido: 'badge-rejected',
  'Por vencer': 'badge-pending',
};

export const StatusBadge: React.FC<{ status: Status }> = ({ status }) => (
  <span className={statusMap[status] ?? 'badge-pending'}>{status}</span>
);

// ─── LoadingSpinner ───────────────────────────────────────────────────────────
export const LoadingSpinner: React.FC<{ message?: string }> = ({ message = 'Cargando...' }) => (
  <div className="flex flex-col items-center justify-center py-20 gap-4">
    <Loader2 className="text-fairplay-red animate-spin" size={40} />
    <p className="font-display font-semibold uppercase tracking-widest text-fairplay-gray-soft text-sm">
      {message}
    </p>
  </div>
);

// ─── EmptyState ───────────────────────────────────────────────────────────────
interface EmptyStateProps {
  title: string;
  description?: string;
  action?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({ title, description, action }) => (
  <div className="flex flex-col items-center justify-center py-20 gap-4 text-center">
    <PackageSearch className="text-fairplay-gray-soft" size={48} />
    <div>
      <h3 className="font-display font-bold uppercase tracking-wider text-fairplay-gray-mid text-lg">
        {title}
      </h3>
      {description && (
        <p className="text-fairplay-gray-soft text-sm mt-1 font-body">{description}</p>
      )}
    </div>
    {action}
  </div>
);

// ─── PageHeader ───────────────────────────────────────────────────────────────
interface PageHeaderProps {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  className?: string;
}

export const PageHeader: React.FC<PageHeaderProps> = ({ title, subtitle, action, className }) => (
  <div className={clsx('flex items-start justify-between mb-8', className)}>
    <div>
      <div className="flex items-center gap-3 mb-1">
        <div className="w-1 h-8 bg-fairplay-red" />
        <h1 className="font-display font-black uppercase tracking-wider text-3xl text-fairplay-black">
          {title}
        </h1>
      </div>
      {subtitle && (
        <p className="text-fairplay-gray-soft font-body text-sm ml-4 pl-3 border-l-2 border-fairplay-gray-light">
          {subtitle}
        </p>
      )}
    </div>
    {action && <div className="flex-shrink-0 ml-4">{action}</div>}
  </div>
);

// ─── StatCard ─────────────────────────────────────────────────────────────────
interface StatCardProps {
  label: string;
  value: string | number;
  icon: React.ReactNode;
  accent?: boolean;
}

export const StatCard: React.FC<StatCardProps> = ({ label, value, icon, accent }) => (
  <div className={clsx(
    'p-5 border-2 flex items-center gap-4 animate-fade-up',
    accent ? 'bg-fairplay-red border-fairplay-red-dark text-white' : 'bg-white border-fairplay-black'
  )}>
    <div className={clsx(
      'p-3',
      accent ? 'bg-fairplay-red-dark' : 'bg-fairplay-red-muted'
    )}>
      <span className={accent ? 'text-white' : 'text-fairplay-red'}>{icon}</span>
    </div>
    <div>
      <p className={clsx(
        'font-display font-semibold uppercase tracking-wider text-xs',
        accent ? 'text-red-200' : 'text-fairplay-gray-soft'
      )}>
        {label}
      </p>
      <p className={clsx(
        'font-display font-black text-2xl',
        accent ? 'text-white' : 'text-fairplay-black'
      )}>
        {value}
      </p>
    </div>
  </div>
);
