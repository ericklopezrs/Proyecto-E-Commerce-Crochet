import { defineMiddleware } from 'astro:middleware';

// /en/carrito → se atiende con la página /carrito, pero en inglés
export const onRequest = defineMiddleware((ctx, next) => {
  const { pathname, search } = ctx.url;
  const enIngles = pathname.match(/^\/en(\/.*)?$/);

  if (enIngles) {
    ctx.locals.lang = 'en';
    const rutaEs = (enIngles[1] || '/') + search;
    return next(rutaEs); // rewrite: la URL del navegador sigue siendo /en/...
  }

  ctx.locals.lang = 'es';
  return next();
});