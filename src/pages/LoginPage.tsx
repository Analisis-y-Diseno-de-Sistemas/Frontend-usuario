import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, ShieldCheck, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  setError('');
  setLoading(true);
  try {
    await login(email, password);
    navigate('/catalogo');
  } catch {
    setError('Credenciales inválidas. Verifica tu correo y contraseña.');
  } finally {
    setLoading(false);
  }
};
  return (
    <div className="min-h-screen bg-fairplay-black flex">
      {/* Left panel — branding */}
      <div className="hidden lg:flex lg:w-1/2 flex-col justify-between p-12 bg-fairplay-red relative overflow-hidden">
        {/* Background texture */}
        <div className="absolute inset-0 opacity-10"
          style={{
            backgroundImage: 'repeating-linear-gradient(45deg, #fff 0, #fff 1px, transparent 0, transparent 50%)',
            backgroundSize: '12px 12px',
          }}
        />

        {/* Logo area */}
        <div className="relative z-10">
          <div className="bg-white inline-block px-4 py-2 mb-4">
            <span className="font-display font-black text-fairplay-red text-3xl tracking-widest uppercase">
              FAIRPLAY
            </span>
          </div>
          <p className="text-red-200 font-display font-semibold uppercase tracking-widest text-sm">
            Bolivia
          </p>
        </div>

        {/* Center content */}
        <div className="relative z-10">
          <h1 className="font-display font-black uppercase text-white text-5xl leading-none mb-6">
            PORTAL DE<br />
            <span className="text-fairplay-black">COMPRAS</span>
          </h1>
          <p className="text-red-100 font-body text-lg leading-relaxed max-w-sm">
            Sistema centralizado de gestión de solicitudes de compra y proveedores deportivos.
          </p>
        </div>

        {/* Bottom */}
        <div className="relative z-10 flex items-center gap-2 text-red-200">
          <ShieldCheck size={18} />
          <span className="font-mono text-xs uppercase tracking-widest">Acceso Seguro — UMSA INF-241</span>
        </div>
      </div>

      {/* Right panel — form */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <div className="lg:hidden mb-10 text-center">
            <div className="bg-fairplay-red inline-block px-4 py-2 mb-2">
              <span className="font-display font-black text-white text-2xl tracking-widest uppercase">FAIRPLAY</span>
            </div>
          </div>

          <div className="mb-8">
            <h2 className="font-display font-black uppercase tracking-wider text-white text-3xl mb-2">
              Iniciar Sesión
            </h2>
            <p className="text-fairplay-gray-soft font-body text-sm">
              Ingresa tus credenciales para acceder al portal
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Email */}
            <div>
              <label className="label-fp text-fairplay-gray-soft">Correo Electrónico</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input-fp bg-fairplay-gray-dark border-fairplay-gray-mid text-white placeholder:text-fairplay-gray-soft focus:border-fairplay-red"
                placeholder="usuario@fairplay.bo"
                required
                autoComplete="email"
              />
            </div>

            {/* Password */}
            <div>
              <label className="label-fp text-fairplay-gray-soft">Contraseña</label>
              <div className="relative">
                <input
                  type={showPass ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="input-fp bg-fairplay-gray-dark border-fairplay-gray-mid text-white placeholder:text-fairplay-gray-soft focus:border-fairplay-red pr-12"
                  placeholder="••••••••"
                  required
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-fairplay-gray-soft hover:text-fairplay-red transition-colors"
                >
                  {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {/* Error */}
            {error && (
              <div className="flex items-center gap-2 bg-red-950 border-2 border-fairplay-red px-4 py-3">
                <AlertCircle size={18} className="text-fairplay-red flex-shrink-0" />
                <p className="text-red-200 font-body text-sm">{error}</p>
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <span className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full" />
                  Ingresando...
                </>
              ) : (
                'Ingresar al Portal'
              )}
            </button>
          </form>

          <p className="mt-8 text-center text-fairplay-gray-soft font-mono text-xs uppercase tracking-widest">
            Grupo 7 — UMSA Informática 2026
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
