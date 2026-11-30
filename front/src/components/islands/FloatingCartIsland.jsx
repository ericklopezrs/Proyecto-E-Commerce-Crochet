import { ShoppingBasket } from 'lucide-react';
import { useCartStore } from '../../store/useCartStore.js';
import { t, ruta } from '../../i18n/ui.js';

export default function FloatingCartIsland({ lang = 'es' }) {
  const cart = useCartStore((s) => s.cart);
  const totalItemsCount = cart.reduce((acc, i) => acc + i.cantidad, 0);

  return (
    <a
      className="floating-cart-button"
      href={ruta(lang, '/carrito')}
      style={{ textDecoration: 'none' }}
      data-astro-reload
      aria-label={t(lang, 'irCarritoAria', { n: totalItemsCount })}
    >
      <ShoppingBasket size="1em" className="icono" />
      {totalItemsCount > 0 && (
        <span className="floating-cart-badge">{totalItemsCount}</span>
      )}
    </a>
  );
}
