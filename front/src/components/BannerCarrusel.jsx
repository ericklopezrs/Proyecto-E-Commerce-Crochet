import { ChevronLeft, ChevronRight, Flame, Sparkles, TrendingUp } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { fetchGraphQL } from '../graphql/cliente.js';
import { traductor, ruta, localizar } from '../i18n/ui.js';

const INTERVALO = 6000; // ms entre diapositivas
const HERO =
  'https://images.unsplash.com/photo-1584992236310-6edddc08acff?auto=format&fit=crop&q=60';

const QUERY_VENDIDOS = `
  query {
    masVendidos(limite: 4) { id nombre precio imagen stock nombre_en descripcion_en descripcion }
  }
`;

function MiniProducto({ producto, lang }) {
  return (
    <a className="slide-producto" href={ruta(lang, `/producto/${producto.id}`)}>
      <img
        src={producto.imagen || 'https://via.placeholder.com/160'}
        alt=""
        width="160"
        height="160"
        fetchPriority="low"
        decoding="async"
      />
      <span className="slide-producto-nombre">{producto.nombre}</span>
      <span className="slide-producto-precio">${producto.precio} MXN</span>
    </a>
  );
}

export default function BannerCarrusel({ categorias, lang = 'es', onVerCategoria }) {
  const tr = traductor(lang);
  const [vendidos, setVendidos] = useState([]);
  const [actual, setActual] = useState(0);
  const [pausado, setPausado] = useState(false);
  const [sinMovimiento, setSinMovimiento] = useState(false);
  const inicioToque = useRef(null);

  // Más vendidos: se piden aparte para no hacer más lenta la carga del catálogo
  useEffect(() => {
    fetchGraphQL(QUERY_VENDIDOS)
      .then((d) => setVendidos(d?.masVendidos ?? []))
      .catch(() => setVendidos([]));
  }, []);

  // Respeta "reducir movimiento" del sistema operativo
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setSinMovimiento(mq.matches);
    const cambio = (e) => setSinMovimiento(e.matches);
    mq.addEventListener('change', cambio);
    return () => mq.removeEventListener('change', cambio);
  }, []);

  const slides = useMemo(() => {
    const todos = categorias.flatMap((c) => c.productos || []).map((p) => localizar(p, lang));
    const lista = [{ tipo: 'hero', id: 'hero' }];

    if (vendidos.length) {
      lista.push({
        tipo: 'productos',
        id: 'vendidos',
        clase: 'slide-vendidos',
        icono: TrendingUp,
        titulo: tr('masVendidos'),
        texto: tr('masVendidosSub'),
        productos: vendidos.map((p) => localizar(p, lang)),
      });
    }

    const ultimas = todos
      .filter((p) => (p.stock ?? 0) > 0 && p.stock <= 3)
      .sort((a, b) => a.stock - b.stock)
      .slice(0, 4);
    if (ultimas.length) {
      lista.push({
        tipo: 'productos',
        id: 'ultimas',
        clase: 'slide-ultimas',
        icono: Flame,
        titulo: tr('ultimasPiezas'),
        texto: tr('ultimasPiezasSub'),
        productos: ultimas,
      });
    }

    categorias
      .filter((c) => (c.productos || []).some((p) => p.imagen))
      .slice(0, 3)
      .forEach((c) => {
        const cat = localizar(c, lang);
        lista.push({
          tipo: 'categoria',
          id: `cat-${c.id}`,
          categoriaId: c.id,
          titulo: cat.nombre,
          texto: cat.descripcion,
          imagenes: (c.productos || []).filter((p) => p.imagen).slice(0, 3).map((p) => p.imagen),
        });
      });

    return lista;
  }, [categorias, vendidos, lang]);

  const total = slides.length;
  const ir = useCallback((i) => setActual(((i % total) + total) % total), [total]);
  const siguiente = () => ir(actual + 1);
  const anterior = () => ir(actual - 1);

  // Si cambia el número de diapositivas (llegaron los más vendidos), no salirse del rango
  useEffect(() => {
    if (actual >= total) setActual(0);
  }, [total]);

  // Cambio automático (se pausa con el mouse encima, con foco o con la pestaña oculta)
  useEffect(() => {
    if (pausado || sinMovimiento || total < 2) return;
    const id = setInterval(() => {
      if (!document.hidden) setActual((a) => (a + 1) % total);
    }, INTERVALO);
    return () => clearInterval(id);
  }, [pausado, sinMovimiento, total]);

  const irAlCatalogo = () =>
    document.getElementById('catalogo')?.scrollIntoView({ behavior: sinMovimiento ? 'auto' : 'smooth' });

  // Deslizar con el dedo
  const onPointerDown = (e) => {
    if (e.pointerType === 'mouse') return;
    inicioToque.current = e.clientX;
  };
  const onPointerUp = (e) => {
    if (inicioToque.current == null) return;
    const dx = e.clientX - inicioToque.current;
    inicioToque.current = null;
    if (Math.abs(dx) > 40) (dx < 0 ? siguiente : anterior)();
  };

  return (
    <section
      className={`carrusel ${sinMovimiento ? 'sin-movimiento' : ''}`}
      aria-roledescription="carousel"
      aria-label={tr('carruselAria')}
      onMouseEnter={() => setPausado(true)}
      onMouseLeave={() => setPausado(false)}
      onFocus={() => setPausado(true)}
      onBlur={() => setPausado(false)}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') siguiente();
        if (e.key === 'ArrowLeft') anterior();
      }}
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
    >
      <div className="carrusel-pista" style={{ transform: `translateX(-${actual * 100}%)` }}>
        {slides.map((s, i) => {
          const activa = i === actual;
          const Icono = s.icono;
          return (
            <div
              key={s.id}
              className={`slide slide-${s.tipo} ${s.clase ?? ''} ${activa ? 'activa' : ''}`}
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} / ${total}`}
              inert={!activa}
            >
              {s.tipo === 'hero' && (
                <>
                  <img
                    className="slide-hero-img"
                    src={`${HERO}&w=1200`}
                    srcSet={`${HERO}&w=640 640w, ${HERO}&w=1200 1200w, ${HERO}&w=1920 1920w`}
                    sizes="100vw"
                    alt={tr('bannerAlt')}
                    width="1920"
                    height="640"
                    fetchPriority="high"
                    loading="eager"
                    decoding="async"
                  />
                  <div className="slide-contenido slide-hero-texto">
                    <span className="slide-kicker">
                      <Sparkles size="1em" className="icono" /> {tr('heroKicker')}
                    </span>
                    <h2>{tr('heroTitulo')}</h2>
                    <p>{tr('heroTexto')}</p>
                    <button type="button" className="slide-cta" onClick={irAlCatalogo}>
                      {tr('verCatalogo')}
                    </button>
                  </div>
                </>
              )}

              {s.tipo === 'productos' && (
                <div className="slide-contenido slide-con-productos">
                  <div className="slide-texto">
                    <span className="slide-kicker">
                      <Icono size="1em" className="icono" /> {s.texto}
                    </span>
                    <h2>{s.titulo}</h2>
                  </div>
                  <div className="slide-items">
                    {s.productos.map((p) => (
                      <MiniProducto key={p.id} producto={p} lang={lang} />
                    ))}
                  </div>
                </div>
              )}

              {s.tipo === 'categoria' && (
                <div className="slide-contenido slide-con-productos">
                  <div className="slide-texto">
                    <h2>{s.titulo}</h2>
                    {s.texto && <p>{s.texto}</p>}
                    <button
                      type="button"
                      className="slide-cta"
                      onClick={() => {
                        onVerCategoria?.(s.categoriaId);
                        irAlCatalogo();
                      }}
                    >
                      {tr('verCategoria', { n: s.titulo })}
                    </button>
                  </div>
                  <div className="slide-collage" aria-hidden="true">
                    {s.imagenes.map((src, j) => (
                      <img key={j} src={src} alt="" fetchPriority="low" decoding="async" />
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {total > 1 && (
        <>
          <button type="button" className="carrusel-flecha izquierda" onClick={anterior} aria-label={tr('anterior')}>
            <ChevronLeft size={26} />
          </button>
          <button type="button" className="carrusel-flecha derecha" onClick={siguiente} aria-label={tr('siguiente')}>
            <ChevronRight size={26} />
          </button>
          <div className="carrusel-puntos">
            {slides.map((s, i) => (
              <button
                key={s.id}
                type="button"
                className={i === actual ? 'activo' : ''}
                aria-label={tr('irADiapositiva', { n: i + 1 })}
                aria-current={i === actual}
                onClick={() => ir(i)}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
