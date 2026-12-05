import { defineMiddleware } from 'astro:middleware';
import { idiomaDeRuta, rutaBase, tieneTraduccion, IDIOMA_DEFAULT } from './i18n/ui.js';

// Decide el idioma de cada petición según la URL:
//   /carrito     → idioma por defecto (es)
//   /en/carrito  → inglés; se atiende con la misma página /carrito (rewrite)
// Funciona igual para cualquier idioma que se agregue en i18n/idiomas.json.
export const onRequest = defineMiddleware((ctx, next) => {
  const { pathname, search } = ctx.url;
  const lang = idiomaDeRuta(pathname);
  ctx.locals.lang = lang;

  if (lang === IDIOMA_DEFAULT) return next();

  const base = rutaBase(pathname);
  // Solo las páginas traducidas existen con prefijo (/en/admin no existe)
  if (!tieneTraduccion(base)) return new Response(null, { status: 404 });

  // Rewrite: el navegador sigue viendo /en/..., pero se usa la página sin prefijo
  return next(base + search);
});
