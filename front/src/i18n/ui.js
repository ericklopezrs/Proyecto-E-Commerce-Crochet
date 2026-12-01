// =========================================================
// Multi-idioma (i18n)
//
// - Qué idiomas hay:      i18n/idiomas.json
// - Textos de cada uno:   i18n/textos/<codigo>.json  (es.json, en.json...)
//
// El idioma por defecto va sin prefijo (/carrito) y los demás con su
// código (/en/carrito). Para agregar un idioma: crea su JSON en textos/
// y regístralo en idiomas.json. Nada más en el código pregunta por "es" o "en".
// =========================================================

import config from './idiomas.json';

// Carga todos los JSON de la carpeta textos/ (Vite los mete al build)
const archivos = import.meta.glob('./textos/*.json', { eager: true, import: 'default' });
const TEXTOS = Object.fromEntries(
  Object.entries(archivos).map(([ruta, json]) => [ruta.match(/([\w-]+)\.json$/)[1], json])
);

export const IDIOMA_DEFAULT = config.porDefecto;
export const IDIOMAS = config.idiomas;                 // { es: { nombre, corto, formato }, ... }
export const CODIGOS = Object.keys(IDIOMAS);            // ['es', 'en', ...]

export const esIdioma = (codigo) => CODIGOS.includes(codigo);
export const idiomaValido = (codigo) => (esIdioma(codigo) ? codigo : IDIOMA_DEFAULT);

// Formato regional para fechas y Mercado Pago ("es-MX", "en-US"...)
export const formatoDe = (lang) => IDIOMAS[idiomaValido(lang)].formato;

// ---------- Textos ----------
// t('en', 'maximo', { n: 3 }) → "Maximum available (3)"
// También acepta claves anidadas: t('en', 'motivosPago.rejected_by_issuer')
function buscar(obj, clave) {
  return clave.split('.').reduce((o, k) => (o == null ? undefined : o[k]), obj);
}

export function t(lang, clave, vars = {}) {
  const texto = buscar(TEXTOS[lang], clave) ?? buscar(TEXTOS[IDIOMA_DEFAULT], clave) ?? clave;
  return String(texto).replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? '');
}

// Atajo para los componentes: const tr = traductor(lang); tr('agregar')
export const traductor = (lang = IDIOMA_DEFAULT) => (clave, vars) => t(lang, clave, vars);

// Mensaje de Mercado Pago por su status_detail (motivosPago en los JSON)
export const motivoPago = (lang, codigo, respaldo = '') =>
  codigo && buscar(TEXTOS[IDIOMA_DEFAULT], `motivosPago.${codigo}`) !== undefined
    ? t(lang, `motivosPago.${codigo}`)
    : respaldo;

// ---------- Rutas ----------
// Páginas que existen en todos los idiomas (las demás, como el admin, solo en el por defecto)
const RUTAS_TRADUCIDAS = ['/', '/carrito', '/checkout', '/mis-pedidos', '/login', '/registro', '/ubicacion', '/producto/'];

// "" para el idioma por defecto, "/en" para inglés, etc.
export const prefijo = (lang) => (lang === IDIOMA_DEFAULT || !esIdioma(lang) ? '' : `/${lang}`);

// Idioma de una ruta: "/en/carrito" → "en"   ·   "/carrito" → idioma por defecto
export function idiomaDeRuta(pathname) {
  const primero = pathname.split('/')[1];
  return esIdioma(primero) && primero !== IDIOMA_DEFAULT ? primero : IDIOMA_DEFAULT;
}

// Quita el prefijo de idioma: "/en/carrito" → "/carrito"
export function rutaBase(pathname) {
  const lang = idiomaDeRuta(pathname);
  if (lang === IDIOMA_DEFAULT) return pathname || '/';
  const sinPrefijo = pathname.slice(prefijo(lang).length);
  return sinPrefijo === '' ? '/' : sinPrefijo;
}

export function tieneTraduccion(path) {
  const base = rutaBase(path);
  return RUTAS_TRADUCIDAS.some((r) => (r.endsWith('/') && r !== '/' ? base.startsWith(r) : base === r));
}

// ruta('en', '/carrito') → "/en/carrito"   ·   ruta('es', '/carrito') → "/carrito"
// Las páginas sin traducción (admin...) siempre van en el idioma por defecto.
export function ruta(lang, path) {
  const p = prefijo(lang);
  if (!p || !tieneTraduccion(path)) return path;
  return path === '/' ? p : `${p}${path}`;
}

// Esta misma página en todos los idiomas: [{ codigo, nombre, corto, url }]
export function alternativas(pathname) {
  const base = rutaBase(pathname);
  if (!tieneTraduccion(base)) return [];
  return CODIGOS.map((codigo) => ({ codigo, ...IDIOMAS[codigo], url: ruta(codigo, base) }));
}

// ---------- Contenido que viene de la base de datos ----------
// Cada producto/categoría tiene "nombre" (idioma por defecto) y "nombre_<codigo>"
// para los demás (nombre_en...). Igual con la descripción.
// Si falta la traducción, se muestra la del idioma por defecto.
export const campoDe = (o, campo, lang = IDIOMA_DEFAULT) =>
  (lang !== IDIOMA_DEFAULT && o?.[`${campo}_${lang}`]) || o?.[campo] || '';

export const nombreDe = (o, lang) => campoDe(o, 'nombre', lang);
export const descripcionDe = (o, lang) => campoDe(o, 'descripcion', lang);

// Copia del objeto con nombre y descripción ya en el idioma pedido
export const localizar = (o, lang = IDIOMA_DEFAULT) =>
  o && lang !== IDIOMA_DEFAULT
    ? { ...o, nombre: nombreDe(o, lang), descripcion: descripcionDe(o, lang) }
    : o;
