import { Search } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useCartStore } from '../../store/useCartStore.js';
import { useUiStore } from '../../store/useUiStore.js';
import ContextPanel from '../ContextPanel.jsx';
import ProductCard from '../ProductCard.jsx';
import { suscribirseAProductos } from '../../lib/suscripcion.js';
import { fetchGraphQL } from '../../graphql/cliente.js';
import { guardarProductosOffline } from '../../lib/offline.js';
import BannerCarrusel from '../BannerCarrusel.jsx';
import FiltrosBar from '../FiltrosBar.jsx';
import '../../styles/catalogo.css';
import { filtrarProductos, DEFAULT_FILTERS } from '../../utils/filters.js';
import { traductor, ruta, nombreDe, localizar } from '../../i18n/ui.js';

const QUERY_CATEGORIAS = `
  query {
    categorias {
      id nombre descripcion nombre_en descripcion_en
      productos { id nombre precio imagen descripcion stock nombre_en descripcion_en }
    }
  }
`;

// Aplica un cambio de producto sin mutar el estado anterior
function aplicarCambio(categorias, p) {
  const mismoProducto = (x) => String(x.id) === String(p.id);

  // Desactivado: se quita de todas las categorías
  if (!p.activo) {
    return categorias.map((c) => ({
      ...c,
      productos: (c.productos || []).filter((x) => !mismoProducto(x)),
    }));
  }

  const producto = {
    id: p.id,
    nombre: p.nombre,
    precio: p.precio,
    imagen: p.imagen,
    descripcion: p.descripcion,
    stock: p.stock,
    nombre_en: p.nombre_en,
    descripcion_en: p.descripcion_en,
  };

  return categorias.map((c) => {
    const lista = c.productos || [];
    const esDestino = String(c.id) === String(p.categoria_id);

    // Si cambió de categoría, se quita de las demás
    if (!esDestino) return { ...c, productos: lista.filter((x) => !mismoProducto(x)) };

    const idx = lista.findIndex(mismoProducto);
    if (idx >= 0) {
      const copia = [...lista];
      copia[idx] = producto;
      return { ...c, productos: copia };
    }
    return {
      ...c,
      productos: [...lista, producto].sort((a, b) => Number(a.id) - Number(b.id)),
    };
  });
}

export default function CatalogoIsland({ categorias: categoriasIniciales, lang = 'es' }) {
  const tr = traductor(lang);
  const { cart, getTotal, addToCart } = useCartStore();
  const { searchTerm, setSearchTerm, selectedCategoria, setSelectedCategoria } = useUiStore();
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [categorias, setCategorias] = useState(categoriasIniciales);

  useEffect(() => {
    const cerrar = suscribirseAProductos({
      onProducto: (p) => setCategorias((prev) => aplicarCambio(prev, p)),
      onReconectar: async () => {
        try {
          const data = await fetchGraphQL(QUERY_CATEGORIAS);
          if (data?.categorias) setCategorias(data.categorias);
        } catch {
          /* se intentará de nuevo en la siguiente reconexión */
        }
      },
    });
    return cerrar;
  }, []);

    // Guarda la ficha de TODOS los productos para verlos sin conexión (aunque no se abran)
  useEffect(() => {
    const ids = categorias.flatMap((c) => (c.productos || []).map((p) => p.id));
    if (ids.length) guardarProductosOffline(ids, lang);
  }, [categorias]);

  const handleFilterChange = (name, value) =>
    setFilters((prev) => ({ ...prev, [name]: value }));

  const handleResetFilters = () => setFilters(DEFAULT_FILTERS);

  const baseProductos =
    selectedCategoria === 'TODAS'
      ? categorias.flatMap((c) => c.productos || [])
      : categorias.find((c) => String(c.id) === String(selectedCategoria))
          ?.productos || [];

  // En inglés se buscan, ordenan y muestran los nombres en inglés
  const filteredProductos = filtrarProductos(baseProductos.map((p) => localizar(p, lang)), { searchTerm, filters });

  const tituloCatalogo =
    selectedCategoria === 'TODAS'
      ? tr('catalogoCompleto')
      : nombreDe(categorias.find((c) => String(c.id) === String(selectedCategoria)), lang) ||
        tr('categoria');

  return (
    <>
      {/* Carrusel a todo el ancho, fuera del contenedor del catálogo */}
      <BannerCarrusel
        categorias={categorias}
        lang={lang}
        onVerCategoria={(id) => setSelectedCategoria(String(id))}
      />

      <div className="main-container catalogo-container">
        <main className="content catalogo-content" id="catalogo">
          <ContextPanel
            cart={cart}
            getTotal={getTotal}
            onGoCart={() => (window.location.href = ruta(lang, '/carrito'))}
            lang={lang}
          />

          <FiltrosBar
            titulo={tituloCatalogo}
            cantidad={filteredProductos.length}
            filters={filters}
            onFilterChange={handleFilterChange}
            onResetFilters={handleResetFilters}
            lang={lang}
          />

          {filteredProductos.length === 0 ? (
            <div className="empty-cart">
              <Search size="1em" className="icono" style={{ fontSize: '32px', display: 'block', margin: '0 auto 12px' }} />
              {tr('sinResultados')} {searchTerm && <> {tr('para')} "{searchTerm}"</>}.
              <div
                style={{
                  marginTop: '16px',
                  display: 'flex',
                  gap: '8px',
                  justifyContent: 'center',
                }}
              >
                <button className="primary-btn-sm" onClick={handleResetFilters}>
                  {tr('limpiarFiltros')}
                </button>
                {searchTerm && (
                  <button className="primary-btn-sm" onClick={() => setSearchTerm('')}>
                    {tr('limpiarBusqueda')}
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="grid-productos">
              {filteredProductos.map((prod) => (
                <ProductCard
                  key={prod.id}
                  producto={prod}
                  qty={1}
                  availableStock={prod.stock ?? 10}
                  onView={(p) => (window.location.href = ruta(lang, `/producto/${p.id}`))}
                  // Al carrito va el producto original (con su nombre en los dos idiomas)
                  onAdd={(p) => addToCart(baseProductos.find((x) => String(x.id) === String(p.id)) ?? p)}
                  lang={lang}
                />
              ))}
            </div>
          )}
        </main>
      </div>
    </>
  );
}