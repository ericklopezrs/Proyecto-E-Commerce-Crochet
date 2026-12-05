import { useAuthStore } from '../store/useAuthStore.js';
import { refrescarToken } from './auth.js';

const GRAPHQL_URL = import.meta.env.PUBLIC_API_URL ?? 'http://localhost:4000/graphql';
// /facturas es una ruta REST, así que se quita el /graphql final
const API_BASE = GRAPHQL_URL.replace(/\/graphql\/?$/, '');

function pedirFactura(pedidoId, formato, token) {
  return fetch(`${API_BASE}/facturas/${pedidoId}.${formato}`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
}

// Descarga la factura del pedido: formato 'pdf' o 'xml'.
// La ruta pide el token, por eso no basta con un <a href>: se baja con fetch
// y se guarda con un enlace temporal.
export async function descargarFactura(pedidoId, formato = 'pdf') {
  const { access_token, refresh_token } = useAuthStore.getState();
  let respuesta = await pedirFactura(pedidoId, formato, access_token);

  // Mismo manejo de token expirado que fetchAuth
  if (respuesta.status === 401 && refresh_token) {
    try {
      const nuevos = await refrescarToken(refresh_token);
      useAuthStore.getState().setTokens(nuevos.access_token, nuevos.refresh_token);
      respuesta = await pedirFactura(pedidoId, formato, nuevos.access_token);
    } catch {
      useAuthStore.getState().limpiarSesion();
      throw new Error('Tu sesión expiró. Inicia sesión de nuevo.');
    }
  }

  if (!respuesta.ok) {
    const cuerpo = await respuesta.json().catch(() => ({}));
    throw new Error(cuerpo.detail ?? 'No se pudo descargar la factura');
  }

  const archivo = await respuesta.blob();
  const url = URL.createObjectURL(archivo);
  const enlace = document.createElement('a');
  enlace.href = url;
  enlace.download = `factura-PC-${pedidoId}.${formato}`;
  document.body.appendChild(enlace);
  enlace.click();
  enlace.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
