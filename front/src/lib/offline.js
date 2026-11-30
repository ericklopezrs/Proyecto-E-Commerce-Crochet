// Le pide al Service Worker que guarde la ficha de cada producto para verla sin conexión
export async function guardarProductosOffline(ids, lang = 'es') {
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator) || !navigator.onLine) return;
  try {
    const reg = await navigator.serviceWorker.ready;
    reg.active?.postMessage({ type: 'CACHEAR_PRODUCTOS', ids, lang });
  } catch {
    /* sin Service Worker: la tienda funciona igual */
  }
}