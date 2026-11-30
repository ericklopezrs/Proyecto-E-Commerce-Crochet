import { useState, useEffect } from 'react';
import { Mail, Lock, LogIn, Eye, EyeOff, AlertCircle, Loader2 } from 'lucide-react';
import { hacerLogin } from '../../services/auth.js';
import { useAuthStore } from '../../store/useAuthStore.js';
import { useCartStore } from '../../store/useCartStore.js';
import { traductor, ruta } from '../../i18n/ui.js';

export default function LoginIsland({ lang = 'es' }) {
  const tr = traductor(lang);
  const inicio = ruta(lang, '/');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const setSesion = useAuthStore((s) => s.setSesion);
  const access_token = useAuthStore((s) => s.access_token);

  useEffect(() => {
    if (access_token) window.location.href = inicio;
  }, [access_token]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!email.trim() || !password) { setError(tr('errCampos')); return; }
    if (!email.includes('@')) { setError(tr('errCorreo')); return; }

    setError('');
    setLoading(true);

    try {
      const resultado = await hacerLogin(email, password);

      setSesion(resultado.access_token, resultado.refresh_token, resultado.usuario);

      await useCartStore.persist.rehydrate();

      window.location.href = inicio;
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  return (
    <div className="main-container">
      <main className="content">
        <div className="login-page">
          <div className="login-card">

            <div className="login-header">
              <span className="login-title-icon"><LogIn size={22} /></span>
              <h2 className="login-title">{tr('iniciaSesion')}</h2>
              <p className="login-subtitle">{tr('bienvenido')}</p>
            </div>

            {error && (
              <div className="login-error">
                <AlertCircle size={16} />
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="login-field">
                <label className="login-label" htmlFor="email">{tr('correo')}</label>
                <div className="login-input-wrapper">
                  <span className="login-input-icon"><Mail size={16} /></span>
                  <input
                    id="email"
                    type="email"
                    className="login-input"
                    placeholder={tr('placeholderCorreo')}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
              </div>

              <div className="login-field">
                <label className="login-label" htmlFor="password">{tr('contrasena')}</label>
                <div className="login-input-wrapper">
                  <span className="login-input-icon"><Lock size={16} /></span>
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    className="login-input with-toggle"
                    placeholder={tr('placeholderContrasena')}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  <button
                    type="button"
                    className="login-toggle-password"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={tr('mostrarContrasena')}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <button type="submit" className="login-submit" disabled={loading}>
                {loading ? (
                  <>
                    <Loader2 size={16} className="login-spinner" />
                    {tr('ingresando')}
                  </>
                ) : (
                  <>
                    <LogIn size={16} />
                    {tr('iniciarSesion')}
                  </>
                )}
              </button>
            </form>

            <p className="login-footer">
              {tr('noTienesCuenta')} <a href={ruta(lang, '/registro')}>{tr('registrate')}</a>
            </p>

          </div>
        </div>
      </main>
    </div>
  );
}