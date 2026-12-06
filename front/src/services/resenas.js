import { fetchGraphQL } from '../graphql/cliente.js';
import { fetchAuth } from '../graphql/clienteAuth.js';

const CAMPOS_RESENA = 'id estrellas comentario fecha autor usuario_id';

// Pública: no necesita sesión
export async function obtenerResenas(productoId) {
  const data = await fetchGraphQL(
    `
    query Resenas($producto_id: ID!) {
      resenasProducto(producto_id: $producto_id) {
        total
        promedio
        distribucion
        resenas { ${CAMPOS_RESENA} }
      }
    }
    `,
    { producto_id: String(productoId) }
  );
  return data.resenasProducto;
}

// PUEDE_RESENAR | YA_RESENO | NO_HA_COMPRADO
export async function obtenerEstadoResena(productoId) {
  const data = await fetchAuth(
    `
    query Estado($producto_id: ID!) {
      estadoResena(producto_id: $producto_id)
    }
    `,
    { producto_id: String(productoId) }
  );
  return data.estadoResena;
}

export async function crearResena({ productoId, estrellas, comentario }) {
  const data = await fetchAuth(
    `
    mutation Crear($producto_id: ID!, $estrellas: Int!, $comentario: String) {
      crearResena(producto_id: $producto_id, estrellas: $estrellas, comentario: $comentario) {
        ${CAMPOS_RESENA}
      }
    }
    `,
    { producto_id: String(productoId), estrellas, comentario: comentario || null }
  );
  return data.crearResena;
}

export async function eliminarResena(id) {
  const data = await fetchAuth(
    `
    mutation Eliminar($id: ID!) {
      eliminarResena(id: $id)
    }
    `,
    { id: String(id) }
  );
  return data.eliminarResena;
}
