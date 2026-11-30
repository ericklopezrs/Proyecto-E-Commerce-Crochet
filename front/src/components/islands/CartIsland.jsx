import { ArrowLeft, CreditCard, ShoppingBasket, ShoppingCart, Trash2 } from 'lucide-react';
import { useEffect } from 'react';
import { useCartStore } from '../../store/useCartStore.js';
import { fetchGraphQL } from '../../graphql/cliente.js';
import PrecioUSD from '../PrecioUSD.jsx';
import { traductor, ruta, nombreDe } from '../../i18n/ui.js';
// Imagen de respaldo (no depende de internet) por si la foto no carga
const IMAGEN_RESPALDO =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120">' +
      '<rect width="100%" height="100%" fill="#f1f5f9"/>' +
      '<text x="50%" y="54%" font-size="14" text-anchor="middle" ' +
      'fill="#94a3b8" font-family="sans-serif">Sin foto</text></svg>'
  );

const mxn = (n) =>
  '$' +
  Number(n).toLocaleString('es-MX', { minimumFractionDigits: 0, maximumFractionDigits: 2 }) +
  ' MXN';

export default function CartIsland({ lang = 'es' }) {
  const tr = traductor(lang);
  const cart = useCartStore((s) => s.cart);
  const removeFromCart = useCartStore((s) => s.removeFromCart);
  const updateQuantity = useCartStore((s) => s.updateQuantity);
  const sincronizarStock = useCartStore((s) => s.sincronizarStock);

  // Al abrir el carrito, pide el stock real al backend (sin caché)
  useEffect(() => {
    fetchGraphQL(`query { productos { id stock precio nombre nombre_en } }`)
      .then((data) => sincronizarStock(data.productos ?? []))
      .catch((err) => console.error('No se pudo actualizar el stock:', err));
  }, []);

  const totalPiezas = cart.reduce((t, i) => t + i.cantidad, 0);
  const total = cart.reduce((t, i) => t + i.producto.precio * i.cantidad, 0);

  return (
    <div className="main-container">
      <main className="content">
        <div className="ml-cart">
          <a href={ruta(lang, '/')} className="back-button" style={{ textDecoration: 'none' }}>
            <ArrowLeft size="1em" className="icono" style={{ marginRight: '6px' }} />
            {tr('volverCatalogo')}
          </a>

          <h3 className="section-title">
            <ShoppingBasket size="1em" className="icono" style={{ marginRight: '8px' }} />
            {tr('tuCarrito')}{cart.length > 0 && ` (${totalPiezas})`}
          </h3>

          {cart.length === 0 ? (
            <div className="empty-cart">
              <ShoppingCart size="1em" className="icono" style={{ fontSize: '32px', display: 'block', margin: '0 auto 12px' }} />
              {tr('carritoVacio')}
              <div style={{ marginTop: '16px' }}>
                <a
                  href={ruta(lang, '/')}
                  className="primary-btn"
                  style={{
                    display: 'inline-block',
                    width: 'auto',
                    textDecoration: 'none',
                  }}
                >
                  {tr('verProductos')}
                </a>
              </div>
            </div>
          ) : (
            <div className="ml-cart-layout">
              {/* ===== Lista de productos ===== */}
              <section className="ml-list">
                {cart.map((item) => {
                  const { producto, cantidad } = item;
                  const stock = producto.stock ?? 10;
                  const enMaximo = cantidad >= stock;

                  return (
                    <article key={producto.id} className="ml-item">
                      <a href={ruta(lang, `/producto/${producto.id}`)} className="ml-thumb-link">
                        <img
                          className="ml-thumb"
                          src={producto.imagen || IMAGEN_RESPALDO}
                          alt={nombreDe(producto, lang)}
                          onError={(e) => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src = IMAGEN_RESPALDO;
                          }}
                        />
                      </a>

                      <div className="ml-item-main">
                        <a href={ruta(lang, `/producto/${producto.id}`)} className="ml-item-name">
                          {nombreDe(producto, lang)}
                        </a>
                        <span className="ml-item-unit">{mxn(producto.precio)} {tr('cu')}</span>

                        <div className="ml-item-actions">
                          <div className="ml-qty">
                            <button
                              type="button"
                              aria-label={tr('quitarUnidad')}
                              onClick={() => updateQuantity(producto.id, cantidad - 1)}
                              disabled={cantidad <= 1}
                            >
                              −
                            </button>
                            <span>{cantidad}</span>
                            <button
                              type="button"
                              aria-label={tr('agregarUnidad')}
                              onClick={() => updateQuantity(producto.id, cantidad + 1)}
                              disabled={enMaximo}
                            >
                              +
                            </button>
                          </div>

                          <span className={`ml-stock ${stock <= 1 || enMaximo ? 'alerta' : ''}`}>
                            {stock === 0
                              ? tr('agotado')
                              : stock === 1
                              ? tr('ultima')
                              : enMaximo
                              ? tr('maximo', { n: stock })
                              : tr('disponibles', { n: stock })}
                          </span>

                          <button
                            type="button"
                            className="ml-remove"
                            onClick={() => removeFromCart(producto.id)}
                          >
                            <Trash2 size="1em" className="icono" style={{ marginRight: '4px' }} />
                            {tr('eliminar')}
                          </button>
                        </div>
                      </div>

                      <div className="ml-item-price">{mxn(producto.precio * cantidad)}</div>
                    </article>
                  );
                })}
              </section>

              {/* ===== Resumen de compra ===== */}
              <aside className="ml-summary">
                <h4 className="ml-summary-title">{tr('resumen')}</h4>

                <div className="ml-summary-row">
                  <span>
                    {tr('productos', { n: totalPiezas })}
                  </span>
                  <span>{mxn(total)}</span>
                </div>

                <div className="ml-summary-total">
                  <span>{tr('total')}</span>
                  <span>{mxn(total)}</span>
                </div>
                <div className="ml-summary-row">
                  <span>{tr('equivalente')}</span>
                  <PrecioUSD mxn={total} />
               </div>

                <a
                  href={ruta(lang, '/checkout')}
                  className="primary-btn"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    textDecoration: 'none',
                  }}
                >
                  <CreditCard size="1em" className="icono" style={{ marginRight: '8px' }} />
                  {tr('continuarCompra')}
                </a>
              </aside>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}