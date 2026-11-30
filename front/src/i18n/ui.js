// =========================================================
// Multi-idioma (i18n): textos de la tienda en español e inglés
// El idioma lo decide la URL:  /carrito → es   ·   /en/carrito → en
// (configurado en astro.config.mjs → i18n)
// =========================================================

export const IDIOMA_DEFAULT = 'es';
export const IDIOMAS = { es: 'Español', en: 'English' };

// Páginas que existen en los dos idiomas (las demás solo en español)
const RUTAS_TRADUCIDAS = ['/', '/carrito', '/checkout', '/mis-pedidos', '/login', '/registro', '/ubicacion', '/producto/'];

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

    // Checkout
    sinFoto: 'Sin foto',
    producto: 'Producto',
    noEncontramosPedido: 'No encontramos ese pedido.',
    completaDireccionAntes: 'Completa tu dirección de envío antes de pagar.',
    errorPagoGenerico: 'No pudimos procesar el pago. Revisa los datos de tu tarjeta e intenta de nuevo.',
    errorCargarFormulario: 'No se pudo cargar el formulario de pago: ',
    necesitasSesionPedido: 'Necesitas iniciar sesión para completar tu pedido.',
    iniciarSesionBtn: 'Iniciar sesión',
    pagoAprobado: 'Pago aprobado',
    recibimosPago: 'Recibimos tu pago de',
    graciasCompra: '¡Gracias por tu compra! 🧶',
    pendientePago: 'Pendiente de pago',
    seActualizaSola: 'Esta pantalla se actualiza sola; también lo ves en “Mis pedidos”.',
    rechazadoGeneral: 'Rechazado por error general',
    carritoIntacto: 'Tu carrito sigue intacto, puedes intentarlo de nuevo.',
    volverCarrito: 'Volver al carrito',
    seguirComprando: 'Seguir comprando',
    cargandoPedido: 'Cargando tu pedido...',
    pedidoNoPendiente: 'Este pedido ya no está pendiente de pago.',
    irMisPedidos: 'Ir a mis pedidos',
    volverMisPedidos: 'Volver a mis pedidos',
    confirmarPagar: 'Confirmar y pagar',
    resumenPedido: 'Resumen del pedido',
    totalPagar: 'Total a pagar',
    direccionEnvio: 'Dirección de envío',
    placeholderCP: 'Código postal (5 dígitos)',
    placeholderCalle: 'Calle y número',
    datosTarjeta: 'Datos de tu tarjeta',
    completaDireccion: 'Completa tu dirección de envío para poder pagar.',
    cargandoFormulario: 'Cargando formulario de pago...',
    pagoSeguro: 'Pago seguro procesado por Mercado Pago',

    // Mis pedidos
    necesitasSesionPedidos: 'Necesitas iniciar sesión para ver tus pedidos.',
    cargandoPedidos: 'Cargando tus pedidos...',
    sinPedidos: 'Todavía no tienes pedidos.',
    pedidoNum: 'Pedido #{n}',
    pieza: 'pieza',
    estadoPendiente: 'Pendiente de pago',
    estadoPagado: 'Pagado',
    estadoRechazado: 'Rechazado',
    estadoCancelado: 'Cancelado',
    productoNoDisponible: 'Producto no disponible',
    pagarAhora: 'Pagar ahora',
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

    sinFoto: 'No photo',
    producto: 'Product',
    noEncontramosPedido: "We couldn't find that order.",
    completaDireccionAntes: 'Fill in your shipping address before paying.',
    errorPagoGenerico: "We couldn't process the payment. Check your card details and try again.",
    errorCargarFormulario: "The payment form couldn't load: ",
    necesitasSesionPedido: 'You need to log in to complete your order.',
    iniciarSesionBtn: 'Log in',
    pagoAprobado: 'Payment approved',
    recibimosPago: 'We received your payment of',
    graciasCompra: 'Thank you for your purchase! 🧶',
    pendientePago: 'Payment pending',
    seActualizaSola: 'This page updates by itself; you can also check it in “My orders”.',
    rechazadoGeneral: 'Rejected due to a general error',
    carritoIntacto: 'Your cart is still there, you can try again.',
    volverCarrito: 'Back to cart',
    seguirComprando: 'Keep shopping',
    cargandoPedido: 'Loading your order...',
    pedidoNoPendiente: 'This order is no longer pending payment.',
    irMisPedidos: 'Go to my orders',
    volverMisPedidos: 'Back to my orders',
    confirmarPagar: 'Confirm and pay',
    resumenPedido: 'Order summary',
    totalPagar: 'Total to pay',
    direccionEnvio: 'Shipping address',
    placeholderCP: 'ZIP code (5 digits)',
    placeholderCalle: 'Street and number',
    datosTarjeta: 'Card details',
    completaDireccion: 'Fill in your shipping address to be able to pay.',
    cargandoFormulario: 'Loading payment form...',
    pagoSeguro: 'Secure payment processed by Mercado Pago',

    necesitasSesionPedidos: 'You need to log in to see your orders.',
    cargandoPedidos: 'Loading your orders...',
    sinPedidos: "You don't have any orders yet.",
    pedidoNum: 'Order #{n}',
    pieza: 'piece',
    estadoPendiente: 'Payment pending',
    estadoPagado: 'Paid',
    estadoRechazado: 'Rejected',
    estadoCancelado: 'Canceled',
    productoNoDisponible: 'Product not available',
    pagarAhora: 'Pay now',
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

// ---------- Mensajes de Mercado Pago en inglés ----------
// CheckoutIsland tiene los mensajes en español por código; aquí su versión en inglés.
const MOTIVOS_EN = {
  'Rechazado por error general': 'Rejected due to a general error',
  'Rechazado por importe insuficiente': 'Rejected due to insufficient funds',
  'Rechazado debido a un error de formulario': 'Rejected due to a form error',
  'Rechazado por código de seguridad inválido': 'Rejected due to an invalid security code',
  'Rechazado debido a un problema de fecha de vencimiento': 'Rejected due to an expiration date problem',
  'Rechazado por falta de card_number': 'Rejected due to a missing card number',
  'Rechazado con validación para autorizar': 'Rejected, authorization required',
  'Rechazado por cuotas invalidas': 'Rejected due to invalid installments',
  'Rechazado por pago duplicado': 'Rejected due to a duplicate payment',
  'Rechazado por tarjeta deshabilitada': 'Rejected because the card is disabled',
  'Rechazado por tipo de tarjeta no permitida': 'Rejected, card type not allowed',
  'Rechazado debido a intentos excedidos del pin de la tarjeta': 'Rejected, too many PIN attempts',
  'Rechazado por estar en lista negra': 'Rejected, card is blacklisted',
  'No soportado': 'Not supported',
  'Usado para aplicar regla de montos': 'Used to apply an amount rule',
  'Los datos de la tarjeta expiraron. Vuelve a capturarlos.': 'Your card details expired. Please enter them again.',
  'Hubo un error al procesar el pago. Intenta de nuevo en unos minutos.': 'There was an error processing the payment. Try again in a few minutes.',
  'Se acabó el tiempo para validar el pago con tu banco.': 'Time ran out to verify the payment with your bank.',
  'El pago expiró antes de completarse.': 'The payment expired before it was completed.',
  'El pago fue cancelado.': 'The payment was canceled.',
  'Pendiente de pago': 'Payment pending',
};

export const motivoEn = (lang, texto) => (lang === 'en' && MOTIVOS_EN[texto]) || texto;

// ---------- Contenido que viene de la base de datos ----------
// Cada producto/categoría tiene nombre y nombre_en (igual con la descripción).
// Si falta la traducción, se muestra el español.
export const nombreDe = (o, lang = IDIOMA_DEFAULT) =>
  (lang === 'en' && o?.nombre_en) || o?.nombre || '';

export const descripcionDe = (o, lang = IDIOMA_DEFAULT) =>
  (lang === 'en' && o?.descripcion_en) || o?.descripcion || '';

// Copia del objeto con nombre y descripción ya en el idioma pedido
export const localizar = (o, lang = IDIOMA_DEFAULT) =>
  lang === 'en' && o ? { ...o, nombre: nombreDe(o, 'en'), descripcion: descripcionDe(o, 'en') } : o;
