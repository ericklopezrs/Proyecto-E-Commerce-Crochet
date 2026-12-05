import { useState } from 'react';
import { ChevronDown, RotateCcw, SlidersHorizontal } from 'lucide-react';
import { traductor } from '../i18n/ui.js';
export default function Sidebar({ filters, onFilterChange, onResetFilters, lang = 'es' }) {
  const tr = traductor(lang);
  const ordenes = [
    { value: 'default',    label: tr('destacados') },
    { value: 'precio-asc', label: tr('precioAsc') },
    { value: 'precio-desc',label: tr('precioDesc') },
    { value: 'nombre-asc', label: tr('nombreAsc') },
    { value: 'nombre-desc',label: tr('nombreDesc') }
  ];

  // En celular los filtros vienen cerrados para que el catálogo se vea primero
  const [abierto, setAbierto] = useState(false);

  return (
    <aside className={`sidebar ${abierto ? 'abierto' : ''}`}>
      <h2 className="sidebar-title">
        <SlidersHorizontal size="1em" className="icono" style={{ marginRight: '8px' }} />
        {tr('filtros')}
      </h2>

      {/* Solo se ve en celular (responsive.css) */}
      <button
        type="button"
        className="sidebar-toggle"
        aria-expanded={abierto}
        onClick={() => setAbierto(!abierto)}
      >
        <SlidersHorizontal size="1em" className="icono" />
        {tr('filtrosYOrden')}
        <ChevronDown size="1em" className="icono sidebar-toggle-flecha" />
      </button>

      <div className="sidebar-body">

      {}
      <div className="filter-group">
        <h3 className="filter-subtitle">{tr('ordenarPor')}</h3>

        {ordenes.map((opt) => (
          <label key={opt.value} className="sort-option">
            <input
              type="radio"
              name="sortBy"
              checked={filters.sortBy === opt.value}
              onChange={() => onFilterChange('sortBy', opt.value)}
            />
            {opt.label}
          </label>
        ))}
      </div>

      {/* PRECIO */}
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

      {/* DISPONIBILIDAD */}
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

      <button className="filter-reset-btn" onClick={onResetFilters}>
        <RotateCcw size="1em" className="icono" style={{ marginRight: '8px' }} />
        {tr('limpiarFiltros')}
      </button>
      </div>
    </aside>
  );
}