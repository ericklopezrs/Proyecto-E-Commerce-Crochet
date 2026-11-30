import { t } from '../i18n/ui.js';

export default function ContextPanel({ cart, getTotal, onGoCart, lang = 'es' }) {
  if (cart.length === 0) {
    return (
      <div className="context-panel">
        <p>
          {t(lang, 'carritoVacioAviso')}
        </p>
      </div>
    );
  }

  return (
    <div
      className="context-panel"
      onClick={onGoCart}
      style={{ cursor: 'pointer' }}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          onGoCart();
        }
      }}
    >
      <p>
        <strong>{cart.length}</strong> {t(lang, 'productosEnCarrito')}{' '}
        <strong>${getTotal()} MXN</strong>
      </p>

      <span className="context-cta">
        {t(lang, 'verCarritoCta')}
      </span>
    </div>
  );
}