// =========================================================
// Multi-idioma (i18n): textos de la tienda en español e inglés
// El idioma lo decide la URL:  /carrito → es   ·   /en/carrito → en
// (configurado en astro.config.mjs → i18n)
// =========================================================

export const IDIOMA_DEFAULT = 'es';
export const IDIOMAS = { es: 'Español', en: 'English' };

// Páginas que existen en los dos idiomas (las demás solo en español)
const RUTAS_TRADUCIDAS = ['/', '/carrito', '/login', '/registro', '/ubicacion', '/producto/'];

export const textos = {
  es: {
    // Header
    buscar: 'Buscar',
    buscarProductos: 'Buscar productos',
    placeholderBuscar: 'Buscar amigurumis, accesorios...',
    hola: 'Hola',
    misPedidos: 'Mis pedidos',
    cerrarSesion: 'Cerrar sesión',
    iniciarSesion: 'Iniciar Sesión',
    verCarritoAria: 'Ver carrito ({n} artículos)',
    irCarritoAria: 'Ir al carrito ({n} artículos)',
    todo: 'Todo',
    cambiarIdioma: 'Cambiar idioma',

    // Filtros
    filtros: 'Filtros',
    filtrosYOrden: 'Filtros y orden',
    ordenarPor: 'Ordenar por',
    destacados: 'Destacados',
    precioAsc: 'Precio: menor a mayor',
    precioDesc: 'Precio: mayor a menor',
    nombreAsc: 'Nombre: A → Z',
    nombreDesc: 'Nombre: Z → A',
    precioMxn: 'Precio (MXN)',
    min: 'Mín',
    max: 'Máx',
    disponibilidad: 'Disponibilidad',
    soloStock: 'Solo productos con stock',
    limpiarFiltros: 'Limpiar filtros',

    // Catálogo
    bannerAlt: 'Peluches de crochet hechos a mano',
    catalogoCompleto: 'Catálogo Completo',
    categoria: 'Categoría',
    sinResultados: 'No se encontraron productos',
    para: 'para',
    limpiarBusqueda: 'Limpiar búsqueda',
    carritoVacioAviso: '🧸 Aún no agregas nada a tu carrito. ¡Explora el catálogo!',
    productosEnCarrito: 'producto(s) en tu carrito — Total:',
    verCarritoCta: 'Ver carrito →',

    // Tarjeta y detalle de producto
    stock: 'Stock',
    uds: 'uds',
    verDetallesDe: 'Ver detalles de {n}',
    agregar: 'Agregar',
    agregarAlCarritoAria: 'Agregar {n} al carrito',
    volverCatalogo: 'Volver al catálogo',
    stockDisponible: 'Stock disponible:',
    piezas: 'piezas',
    cantidad: 'Cantidad:',
    agregarCarrito: 'Agregar al Carrito',
    comprarAhora: 'Comprar Ahora',

    // Carrito
    tuCarrito: 'Tu Carrito',
    carritoVacio: 'El carrito está vacío.',
    verProductos: 'Ver productos',
    cu: 'c/u',
    quitarUnidad: 'Quitar una unidad',
    agregarUnidad: 'Agregar una unidad',
    agotado: 'Agotado',
    ultima: '¡Última disponible!',
    maximo: 'Máximo disponible ({n})',
    disponibles: '{n} disponibles',
    eliminar: 'Eliminar',
    resumen: 'Resumen de compra',
    productos: 'Productos ({n})',
    total: 'Total',
    equivalente: 'Equivalente aprox.',
    continuarCompra: 'Continuar compra',

    // Login y registro
    iniciaSesion: 'Inicia Sesión',
    bienvenido: 'Bienvenido de vuelta',
    correo: 'Correo',
    placeholderCorreo: 'tucorreo@ejemplo.com',
    contrasena: 'Contraseña',
    placeholderContrasena: 'Tu contraseña',
    mostrarContrasena: 'Mostrar contraseña',
    ingresando: 'Ingresando...',
    noTienesCuenta: '¿No tienes cuenta?',
    registrate: 'Regístrate',
    errCampos: 'Completa todos los campos.',
    errCorreo: 'Escribe un correo válido.',
    errLargo: 'La contraseña debe tener al menos 6 caracteres.',
    errCoinciden: 'Las contraseñas no coinciden.',
    cuentaCreadaToast: '¡Cuenta creada! Ahora inicia sesión 🧸',
    cuentaCreada: '¡Cuenta creada!',
    yaPuedes: 'Ya puedes iniciar sesión. Te llevamos en un momento...',
    irIniciar: 'Ir a iniciar sesión',
    crearCuenta: 'Crear Cuenta',
    unete: 'Únete a nuestra familia',
    nombre: 'Nombre',
    placeholderNombre: 'Tu nombre',
    minimo6: 'Mínimo 6 caracteres',
    confirmar: 'Confirmar contraseña',
    repite: 'Repite la contraseña',
    creando: 'Creando cuenta...',
    yaTienes: '¿Ya tienes cuenta?',
    iniciaSesionLink: 'Inicia sesión',

    // Otros
    nuestraUbicacion: 'Nuestra ubicación',
    desarrolladoPor: 'Desarrollado por',
    ubicacion: 'Ubicación',
  },

  en: {
    buscar: 'Search',
    buscarProductos: 'Search products',
    placeholderBuscar: 'Search amigurumis, accessories...',
    hola: 'Hi',
    misPedidos: 'My orders',
    cerrarSesion: 'Log out',
    iniciarSesion: 'Log In',
    verCarritoAria: 'View cart ({n} items)',
    irCarritoAria: 'Go to cart ({n} items)',
    todo: 'All',
    cambiarIdioma: 'Change language',

    filtros: 'Filters',
    filtrosYOrden: 'Filters and sorting',
    ordenarPor: 'Sort by',
    destacados: 'Featured',
    precioAsc: 'Price: low to high',
    precioDesc: 'Price: high to low',
    nombreAsc: 'Name: A → Z',
    nombreDesc: 'Name: Z → A',
    precioMxn: 'Price (MXN)',
    min: 'Min',
    max: 'Max',
    disponibilidad: 'Availability',
    soloStock: 'In stock only',
    limpiarFiltros: 'Clear filters',

    bannerAlt: 'Handmade crochet plushies',
    catalogoCompleto: 'Full Catalog',
    categoria: 'Category',
    sinResultados: 'No products found',
    para: 'for',
    limpiarBusqueda: 'Clear search',
    carritoVacioAviso: '🧸 Your cart is empty. Explore the catalog!',
    productosEnCarrito: 'item(s) in your cart — Total:',
    verCarritoCta: 'View cart →',

    stock: 'Stock',
    uds: 'pcs',
    verDetallesDe: 'View details of {n}',
    agregar: 'Add',
    agregarAlCarritoAria: 'Add {n} to cart',
    volverCatalogo: 'Back to catalog',
    stockDisponible: 'Available stock:',
    piezas: 'pieces',
    cantidad: 'Quantity:',
    agregarCarrito: 'Add to Cart',
    comprarAhora: 'Buy Now',

    tuCarrito: 'Your Cart',
    carritoVacio: 'Your cart is empty.',
    verProductos: 'Browse products',
    cu: 'each',
    quitarUnidad: 'Remove one',
    agregarUnidad: 'Add one',
    agotado: 'Sold out',
    ultima: 'Last one left!',
    maximo: 'Maximum available ({n})',
    disponibles: '{n} available',
    eliminar: 'Remove',
    resumen: 'Order summary',
    productos: 'Products ({n})',
    total: 'Total',
    equivalente: 'Approx. equivalent',
    continuarCompra: 'Continue to checkout',

    iniciaSesion: 'Log In',
    bienvenido: 'Welcome back',
    correo: 'Email',
    placeholderCorreo: 'you@example.com',
    contrasena: 'Password',
    placeholderContrasena: 'Your password',
    mostrarContrasena: 'Show password',
    ingresando: 'Logging in...',
    noTienesCuenta: "Don't have an account?",
    registrate: 'Sign up',
    errCampos: 'Please fill in all fields.',
    errCorreo: 'Enter a valid email.',
    errLargo: 'Password must be at least 6 characters.',
    errCoinciden: 'Passwords do not match.',
    cuentaCreadaToast: 'Account created! Now log in 🧸',
    cuentaCreada: 'Account created!',
    yaPuedes: 'You can log in now. Taking you there in a moment...',
    irIniciar: 'Go to log in',
    crearCuenta: 'Create Account',
    unete: 'Join our family',
    nombre: 'Name',
    placeholderNombre: 'Your name',
    minimo6: 'At least 6 characters',
    confirmar: 'Confirm password',
    repite: 'Repeat your password',
    creando: 'Creating account...',
    yaTienes: 'Already have an account?',
    iniciaSesionLink: 'Log in',

    nuestraUbicacion: 'Our location',
    desarrolladoPor: 'Developed by',
    ubicacion: 'Location',
  },
};

// t('es', 'maximo', { n: 3 }) → "Máximo disponible (3)"
export function t(lang, clave, vars = {}) {
  const texto = textos[lang]?.[clave] ?? textos[IDIOMA_DEFAULT][clave] ?? clave;
  return texto.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? '');
}

// Atajo para los componentes: const tr = traductor(lang); tr('agregar')
export const traductor = (lang = IDIOMA_DEFAULT) => (clave, vars) => t(lang, clave, vars);

// Quita el prefijo de idioma: "/en/carrito" → "/carrito"
export function rutaBase(pathname) {
  const sinEn = pathname.replace(/^\/en(?=\/|$)/, '');
  return sinEn === '' ? '/' : sinEn;
}

// ruta('en', '/carrito') → "/en/carrito"   ·   ruta('es', '/carrito') → "/carrito"
// Las páginas que no están traducidas (checkout, admin...) siempre van en español.
export function ruta(lang, path) {
  if (lang !== 'en' || !tieneTraduccion(path)) return path;
  return path === '/' ? '/en' : `/en${path}`;
}

export function tieneTraduccion(path) {
  const base = rutaBase(path);
  return RUTAS_TRADUCIDAS.some((r) => (r.endsWith('/') && r !== '/' ? base.startsWith(r) : base === r));
}
