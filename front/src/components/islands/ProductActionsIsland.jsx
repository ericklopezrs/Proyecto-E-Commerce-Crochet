import { CreditCard, ShoppingCart } from 'lucide-react';
import { useState } from 'react';
import { useCartStore } from '../../store/useCartStore.js';
import { traductor, ruta } from '../../i18n/ui.js';

export default function ProductActionsIsland({ producto, lang = 'es' }) {
  const tr = traductor(lang);
  const { addToCart } = useCartStore();
  const [qty, setQty] = useState(1);
  const maxStock = producto.stock ?? 10;

  const changeQty = (delta) =>
    setQty((q) => Math.min(Math.max(1, q + delta), maxStock));

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '20px' }}>
        <label style={{ fontWeight: 'bold', fontSize: '14px', color: '#0f172a' }}>
          {tr('cantidad')}
        </label>

        <div className="qty-picker">
          <button onClick={() => changeQty(-1)}>-</button>
          <span>{qty}</span>
          <button onClick={() => changeQty(1)} disabled={qty >= maxStock}>+</button>
        </div>
      </div>

      <div className="detalle-acciones" style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
        <button
          className="primary-btn"
          style={{ flex: 2, padding: '14px 20px', fontSize: '15px' }}
          onClick={() => addToCart(producto, qty)}
        >
          <ShoppingCart size="1em" className="icono" style={{ marginRight: '8px' }} />
          {tr('agregarCarrito')}
        </button>

        <button
          className="primary-btn-sm"
          style={{ flex: 1, padding: '10px 14px', fontSize: '13px' }}
          onClick={() => {
            addToCart(producto, qty);
            window.location.href = ruta(lang, '/carrito');
          }}
        >
          <CreditCard size="1em" className="icono" style={{ marginRight: '6px' }} />
          {tr('comprarAhora')}
        </button>
      </div>
    </div>
  );
}