import { Star, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useAuthStore } from '../../store/useAuthStore.js';
import {
  crearResena,
  eliminarResena,
  obtenerEstadoResena,
  obtenerResenas,
} from '../../services/resenas.js';
import { traductor, ruta, formatoDe } from '../../i18n/ui.js';
import Estrellas from '../Estrellas.jsx';
import '../../styles/resenas.css';

const MAX_COMENTARIO = 1000;

export default function ResenasIsland({ productoId, lang = 'es' }) {
  const tr = traductor(lang);
  const usuario = useAuthStore((s) => s.usuario);
  const token = useAuthStore((s) => s.access_token);

  const [datos, setDatos] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  // PUEDE_RESENAR | YA_RESENO | NO_HA_COMPRADO | null (sin sesión o sin respuesta)
  const [estado, setEstado] = useState(null);

  const [estrellas, setEstrellas] = useState(0);
  const [hover, setHover] = useState(0);
  const [comentario, setComentario] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [errorForm, setErrorForm] = useState('');

  const cargarResenas = async () => {
    try {
      setDatos(await obtenerResenas(productoId));
      setError('');
    } catch {
      setError(tr('errorResenas'));
    } finally {
      setCargando(false);
    }
  };

  const cargarEstado = async () => {
    if (!token) return setEstado(null);
    try {
      setEstado(await obtenerEstadoResena(productoId));
    } catch {
      setEstado(null);
    }
  };

  useEffect(() => {
    cargarResenas();
  }, [productoId]);

  useEffect(() => {
    cargarEstado();
  }, [productoId, token]);

  const enviar = async (e) => {
    e.preventDefault();
    if (estrellas < 1) return setErrorForm(tr('eligeEstrellas'));
    setEnviando(true);
    setErrorForm('');
    try {
      await crearResena({ productoId, estrellas, comentario: comentario.trim() });
      setEstrellas(0);
      setComentario('');
      setEstado('YA_RESENO');
      await cargarResenas();
    } catch (err) {
      setErrorForm(err.message);
    } finally {
      setEnviando(false);
    }
  };

  const borrar = async (id) => {
    if (!window.confirm(tr('confirmarEliminarResena'))) return;
    try {
      await eliminarResena(id);
      await Promise.all([cargarResenas(), cargarEstado()]);
    } catch (err) {
      setError(err.message);
    }
  };

  const formatearFecha = (iso) =>
    new Date(iso).toLocaleDateString(formatoDe(lang), {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });

  const total = datos?.total ?? 0;
  const promedio = datos?.promedio ?? 0;
  const activa = hover || estrellas;

  return (
    <section className="resenas" aria-labelledby="titulo-resenas">
      <h3 id="titulo-resenas" className="resenas-titulo">{tr('resenas')}</h3>

      {cargando && <p className="resenas-nota">{tr('cargandoResenas')}</p>}
      {error && <p className="resenas-error">{error}</p>}

      {!cargando && datos && (
        <div className="resenas-resumen">
          <div className="resenas-promedio">
            <span className="resenas-promedio-num">{total ? promedio.toFixed(1) : '—'}</span>
            <Estrellas valor={promedio} tamano={20} etiqueta={tr('estrellasAria', { n: promedio })} />
            <span className="resenas-nota">
              {total === 1 ? tr('unaResena') : tr('nResenas', { n: total })}
            </span>
          </div>

          {total > 0 && (
            <ul className="resenas-barras" aria-hidden="true">
              {datos.distribucion.map((cantidad, i) => (
                <li key={i}>
                  <span>{5 - i}</span>
                  <Star size={12} className="estrella-mini" />
                  <span className="barra">
                    <span style={{ width: `${(cantidad / total) * 100}%` }} />
                  </span>
                  <span className="barra-num">{cantidad}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {/* ¿Qué ve cada quien? */}
      {!usuario && (
        <p className="resenas-aviso">
          <a href={ruta(lang, '/login')}>{tr('iniciaSesionResena')}</a>
        </p>
      )}
      {usuario && estado === 'NO_HA_COMPRADO' && (
        <p className="resenas-aviso">{tr('soloCompradores')}</p>
      )}
      {usuario && estado === 'YA_RESENO' && (
        <p className="resenas-aviso">{tr('yaResenaste')}</p>
      )}

      {usuario && estado === 'PUEDE_RESENAR' && (
        <form className="resena-form" onSubmit={enviar}>
          <h4>{tr('escribeResena')}</h4>

          <div className="resena-form-estrellas" role="radiogroup" aria-label={tr('tuCalificacion')}>
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                role="radio"
                aria-checked={estrellas === n}
                aria-label={tr('calificarAria', { n })}
                className={n <= activa ? 'activa' : ''}
                onClick={() => setEstrellas(n)}
                onMouseEnter={() => setHover(n)}
                onMouseLeave={() => setHover(0)}
              >
                <Star size={28} />
              </button>
            ))}
          </div>

          <textarea
            value={comentario}
            onChange={(e) => setComentario(e.target.value)}
            placeholder={tr('comentarioOpcional')}
            maxLength={MAX_COMENTARIO}
            rows={3}
          />
          <div className="resena-form-pie">
            <span className="resenas-nota">{comentario.length}/{MAX_COMENTARIO}</span>
            <button type="submit" className="primary-btn-sm" disabled={enviando}>
              {enviando ? tr('publicando') : tr('publicarResena')}
            </button>
          </div>
          {errorForm && <p className="resenas-error">{errorForm}</p>}
        </form>
      )}

      {!cargando && datos && total === 0 && (
        <p className="resenas-nota">{tr('sinResenas')}</p>
      )}

      {total > 0 && (
        <ul className="resenas-lista">
          {datos.resenas.map((r) => {
            const puedeBorrar =
              usuario && (String(usuario.id) === String(r.usuario_id) || usuario.rol === 'ADMIN');
            return (
              <li key={r.id} className="resena">
                <div className="resena-cabecera">
                  <span className="resena-avatar" aria-hidden="true">
                    {r.autor.charAt(0).toUpperCase()}
                  </span>
                  <div>
                    <strong>{r.autor}</strong>
                    <div className="resena-meta">
                      <Estrellas valor={r.estrellas} tamano={14} etiqueta={tr('estrellasAria', { n: r.estrellas })} />
                      <span>{formatearFecha(r.fecha)}</span>
                    </div>
                  </div>
                  {puedeBorrar && (
                    <button
                      type="button"
                      className="action-btn resena-borrar"
                      onClick={() => borrar(r.id)}
                      aria-label={tr('eliminarResena')}
                      title={tr('eliminarResena')}
                    >
                      <Trash2 size="1em" className="icono" />
                    </button>
                  )}
                </div>
                {r.comentario && <p className="resena-texto">{r.comentario}</p>}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
