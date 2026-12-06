import { ShoppingCart } from 'lucide-react';
import { traductor } from '../i18n/ui.js';

const POCAS_PIEZAS = 3;

export default function ProductCard({ producto, qty, availableStock, onView, onAdd, lang = 'es' }) {
  const tr = traductor(lang);
  const agotado = availableStock <= 0;
  const pocas = !agotado && availableStock <= POCAS_PIEZAS;

  return (
    <div
      className="product-card"
      style={{ cursor: 'pointer' }}
      onClick={() => onView(producto)}
    >
      <div className="product-image-wrap">
        <img
          src={producto.imagen || '/sin-foto.svg'}
          alt={producto.nombre}
          className="product-image"
          width="250"
          height="180"
          loading="lazy"
          decoding="async"
        />
        {/* Solo se avisa cuando importa: agotado o pocas piezas */}
        {agotado && <span className="stock-badge agotado">{tr('agotado')}</span>}
        {pocas && (
          <span className="stock-badge pocas">
            {availableStock === 1 ? tr('quedaUna') : tr('quedanN', { n: availableStock })}
          </span>
        )}
      </div>
      <div className="product-info">
        <div>
          <h3 className="product-name">{producto.nombre}</h3>
          <p className="product-desc">{producto.descripcion}</p>
        </div>
        <div className="product-footer-col" onClick={(e) => e.stopPropagation()}>
          <span className="product-price">${producto.precio} MXN</span>
          <button
            className="primary-btn-sm product-add-btn"
            onClick={() => onAdd(producto, qty)}
            disabled={agotado}
            aria-label={tr('agregarAlCarritoAria', { n: producto.nombre })}
          >
            <ShoppingCart size="1em" className="icono" /> {agotado ? tr('agotado') : tr('agregar')}
          </button>
        </div>
      </div>
    </div>
  );
}
