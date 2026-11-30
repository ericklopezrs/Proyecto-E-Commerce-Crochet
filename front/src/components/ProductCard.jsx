import { Eye, ShoppingCart } from 'lucide-react';
import { traductor } from '../i18n/ui.js';

export default function ProductCard({ producto, qty, availableStock, onView, onAdd, lang = 'es' }) {
  const tr = traductor(lang);
  return (
    <div
      className="product-card"
      style={{ cursor: 'pointer' }}
      onClick={() => onView(producto)}
    >
      <img
        src={producto.imagen || 'https://via.placeholder.com/250'}
        alt={producto.nombre}
        className="product-image"
        width="250"
        height="180"
        loading="lazy"
        decoding="async"
      />
      <div className="product-info">
        <div>
          <h3 className="product-name">{producto.nombre}</h3>
          <p className="product-desc">{producto.descripcion}</p>
          <div className="product-stock">{tr('stock')}: <span>{availableStock} {tr('uds')}</span></div>
        </div>
        <div className="product-footer-col" onClick={(e) => e.stopPropagation()}>
          <span className="product-price">${producto.precio} MXN</span>
          <div className="card-actions">
            <button
              className="action-btn"
              onClick={() => onView(producto)}
              aria-label={tr('verDetallesDe', { n: producto.nombre })}
            >
              <Eye size="1em" className="icono" />
            </button>
            <button
              className="primary-btn-sm"
              onClick={() => onAdd(producto, qty)}
              disabled={availableStock === 0}
              aria-label={tr('agregarAlCarritoAria', { n: producto.nombre })}
            >
              <ShoppingCart size="1em" className="icono" /> {tr('agregar')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
