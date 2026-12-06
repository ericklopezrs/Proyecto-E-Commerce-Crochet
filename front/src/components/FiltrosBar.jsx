import { useState } from 'react';
import { ChevronDown, RotateCcw, SlidersHorizontal, Store, X } from 'lucide-react';
import { traductor } from '../i18n/ui.js';

// Barra de filtros desplegable: el orden va en un select y precio/stock en un panel
export default function FiltrosBar({
  titulo,
  cantidad,
  filters,
  onFilterChange,
  onResetFilters,
  lang = 'es',
}) {
  const tr = traductor(lang);
  const [abierto, setAbierto] = useState(false);

  const ordenes = [
    { value: 'default', label: tr('destacados') },
    { value: 'precio-asc', label: tr('precioAsc') },
    { value: 'precio-desc', label: tr('precioDesc') },
    { value: 'nombre-asc', label: tr('nombreAsc') },
    { value: 'nombre-desc', label: tr('nombreDesc') },
  ];

  // Chips de los filtros que están activos (el orden no cuenta como filtro)
  const activos = [
    filters.precioMin !== '' && {
      clave: 'precioMin',
      texto: tr('precioDesde', { n: filters.precioMin }),
      quitar: () => onFilterChange('precioMin', ''),
    },
    filters.precioMax !== '' && {
      clave: 'precioMax',
      texto: tr('precioHasta', { n: filters.precioMax }),
      quitar: () => onFilterChange('precioMax', ''),
    },
    filters.onlyAvailable && {
      clave: 'stock',
      texto: tr('conStock'),
      quitar: () => onFilterChange('onlyAvailable', false),
    },
  ].filter(Boolean);

  return (
    <div className="filtros-bar">
      <div className="filtros-fila">
        <h2 className="section-title filtros-titulo">
          <Store size="1em" className="icono" />
          {titulo}
          <span className="filtros-conteo">
            {cantidad === 1 ? tr('unProducto') : tr('nProductos', { n: cantidad })}
          </span>
        </h2>

        <div className="filtros-controles">
          <label className="filtros-orden">
            <span>{tr('ordenarPor')}</span>
            <select
              value={filters.sortBy}
              onChange={(e) => onFilterChange('sortBy', e.target.value)}
            >
              {ordenes.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </label>

          <button
            type="button"
            className={`filtros-toggle ${abierto ? 'abierto' : ''}`}
            aria-expanded={abierto}
            aria-controls="panel-filtros"
            onClick={() => setAbierto(!abierto)}
          >
            <SlidersHorizontal size="1em" className="icono" />
            {tr('filtros')}
            {activos.length > 0 && <span className="filtros-badge">{activos.length}</span>}
            <ChevronDown size="1em" className="icono filtros-flecha" />
          </button>
        </div>
      </div>

      {/* El panel se despliega con animación (grid-template-rows 0fr → 1fr) */}
      <div id="panel-filtros" className={`filtros-panel ${abierto ? 'abierto' : ''}`} inert={!abierto}>
        <div className="filtros-panel-interior">
          <div className="filtros-panel-caja">
            <div className="filter-group">
              <h3 className="filter-subtitle">{tr('precioMxn')}</h3>
              <div className="price-inputs">
                <input
                  type="number"
                  placeholder={tr('min')}
                  min="0"
                  value={filters.precioMin}
                  onChange={(e) => onFilterChange('precioMin', e.target.value)}
                />
                <span className="price-sep">–</span>
                <input
                  type="number"
                  placeholder={tr('max')}
                  min="0"
                  value={filters.precioMax}
                  onChange={(e) => onFilterChange('precioMax', e.target.value)}
                />
              </div>
            </div>

            <div className="filter-group">
              <h3 className="filter-subtitle">{tr('disponibilidad')}</h3>
              <label className="filter-check">
                <input
                  type="checkbox"
                  checked={filters.onlyAvailable}
                  onChange={(e) => onFilterChange('onlyAvailable', e.target.checked)}
                />
                {tr('soloStock')}
              </label>
            </div>

            <button type="button" className="filter-reset-btn" onClick={onResetFilters}>
              <RotateCcw size="1em" className="icono" style={{ marginRight: '8px' }} />
              {tr('limpiarFiltros')}
            </button>
          </div>
        </div>
      </div>

      {activos.length > 0 && (
        <div className="filtros-chips">
          {activos.map((f) => (
            <button
              key={f.clave}
              type="button"
              className="filtro-chip"
              onClick={f.quitar}
              aria-label={`${tr('quitarFiltro')}: ${f.texto}`}
            >
              {f.texto}
              <X size="0.9em" className="icono" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
