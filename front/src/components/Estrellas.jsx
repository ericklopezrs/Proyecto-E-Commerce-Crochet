import { Star } from 'lucide-react';

// Estrellas de solo lectura. Acepta decimales (4.5 → cuatro llenas y media).
export default function Estrellas({ valor = 0, tamano = 16, etiqueta }) {
  return (
    <span className="estrellas" role="img" aria-label={etiqueta}>
      {[1, 2, 3, 4, 5].map((n) => {
        const relleno = Math.max(0, Math.min(1, valor - (n - 1))) * 100;
        return (
          <span key={n} className="estrella" style={{ width: tamano, height: tamano }}>
            <Star size={tamano} className="estrella-vacia" aria-hidden="true" />
            <span className="estrella-llena" style={{ width: `${relleno}%` }}>
              <Star size={tamano} aria-hidden="true" />
            </span>
          </span>
        );
      })}
    </span>
  );
}
