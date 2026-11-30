import { useState, useEffect } from 'react';
import { User, Mail, Lock, Eye, EyeOff, UserPlus, AlertCircle, Loader2, CircleCheck } from 'lucide-react';

import { registrarUsuario } from '../../services/auth.js';
import { showToastAfterRedirect } from '../../utils/toast.js';
import { traductor, ruta } from '../../i18n/ui.js';

export default function RegistroIsland({ lang = 'es' }) {
  const tr = traductor(lang);
  const login = ruta(lang, '/login');
  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [cuentaCreada, setCuentaCreada] = useState(false);

  useEffect(() => {
    if (!cuentaCreada) return;
    const espera = setTimeout(() => {
      window.location.href = login;
    }, 2500);
    return () => clearTimeout(espera);
  }, [cuentaCreada]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!nombre.trim() || !email.trim() || !password || !confirm) {
      setError(tr('errCampos'));
      return;
    }
    if (!email.includes('@')) {
      setError(tr('errCorreo'));
      return;
    }
    if (password.length < 6) {
      setError(tr('errLargo'));
      return;
    }
    if (password !== confirm) {
      setError(tr('errCoinciden'));
      return;
    }

    setError('');
    setLoading(true);

  try {
    await registrarUsuario(nombre, email, password);
    showToastAfterRedirect(tr('cuentaCreadaToast'), 'success');
    window.location.href = login;
  } catch (err) {
    setError(err.message);
    setLoading(false);
  }
  };

  if (cuentaCreada) {
    return (
      <div className="main-container">
        <main className="content">
          <div className="login-page">
            <div className="login-card">
              <div className="login-header">
                <span className="login-title-icon exito"><CircleCheck size={22} /></span>
                <h2 className="login-title">{tr('cuentaCreada')}</h2>
                <p className="login-subtitle">{tr('yaPuedes')}</p>
              </div>
              <a href={login} className="login-submit" style={{ textDecoration: 'none' }}>
                {tr('irIniciar')}
              </a>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="main-container">
      <main className="content">
        <div className="login-page">
          <div className="login-card">

            <div className="login-header">
              <span className="login-title-icon"><UserPlus size={22} /></span>
              <h2 className="login-title">{tr('crearCuenta')}</h2>
              <p className="login-subtitle">{tr('unete')}</p>
            </div>

            {error && (
              <div className="login-error">
                <AlertCircle size={16} />
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="login-field">
                <label className="login-label" htmlFor="nombre">{tr('nombre')}</label>
                <div className="login-input-wrapper">
                  <span className="login-input-icon"><User size={16} /></span>
                  <input
                    id="nombre"
                    type="text"
                    className="login-input"
                    placeholder={tr('placeholderNombre')}
                    value={nombre}
                    onChange={(e) => setNombre(e.target.value)}
                  />
                </div>
              </div>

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
                    placeholder={tr('minimo6')}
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

              <div className="login-field">
                <label className="login-label" htmlFor="confirm">{tr('confirmar')}</label>
                <div className="login-input-wrapper">
                  <span className="login-input-icon"><Lock size={16} /></span>
                  <input
                    id="confirm"
                    type={showPassword ? 'text' : 'password'}
                    className="login-input with-toggle"
                    placeholder={tr('repite')}
                    value={confirm}
                    onChange={(e) => setConfirm(e.target.value)}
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
                    {tr('creando')}
                  </>
                ) : (
                  <>
                    <UserPlus size={16} />
                    {tr('crearCuenta')}
                  </>
                )}
              </button>
            </form>

            <p className="login-footer">
              {tr('yaTienes')} <a href={login}>{tr('iniciaSesionLink')}</a>
            </p>

          </div>
        </div>
      </main>
    </div>
  );
}