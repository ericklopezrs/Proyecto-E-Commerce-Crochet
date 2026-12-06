import { MapPin } from 'lucide-react';
import { t, ruta } from '../i18n/ui.js';

export default function Footer({ lang = 'es' }) {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="footer">
      <p className="footer-text">
        Peluches Crochet &copy; {currentYear} — {t(lang, 'hechoAMano')} —{' '}
        <a href={ruta(lang, '/ubicacion')} className="footer-link">
          <MapPin size="1em" className="icono" style={{ marginRight: '4px' }} aria-hidden="true" />
          {t(lang, 'ubicacion')}
        </a>
      </p>
    </footer>
  );
}
