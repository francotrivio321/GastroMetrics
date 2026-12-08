const API_URL = (import.meta.env.VITE_API_URL || "http://localhost:3001/api").replace(/\/$/, "");

const URL_USUARIOS = `${API_URL}/usuarios`;
const URL_PRODUCTOS = `${API_URL}/productos`;
const URL_CARRITO = `${API_URL}/carrito`;
const URL_ORDENES = `${API_URL}/ordenes`;
const URL_ESTADISTICAS = `${API_URL}/estadisticas`;
const URL_CONTACTO = `${API_URL}/contacto`;

// --- AUTH & USUARIOS ---
export const registrarUsuario = (datos) =>
  fetch(`${URL_USUARIOS}/registro`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(datos),
  });

export const verificarCuenta = (email, codigo) =>
  fetch(`${URL_USUARIOS}/verificar`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, codigo }),
  });

export const reenviarCodigoVerificacion = (email) =>
  fetch(`${URL_USUARIOS}/reenviar-codigo`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email }),
  });

export const loginUsuario = (credenciales) =>
  fetch(`${URL_USUARIOS}/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(credenciales),
  });

export const logoutUsuario = () =>
  fetch(`${URL_USUARIOS}/logout`, {
    method: "POST",
    credentials: "include",
  });

export const obtenerPerfil = () =>
  fetch(`${URL_USUARIOS}/perfil`, {
    credentials: "include",
  });

export const actualizarPerfil = (datos) =>
  fetch(`${URL_USUARIOS}/perfil`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(datos),
  });

export const listarUsuariosAdmin = (pagina = 1, limite = 10, termino = "") => {
  const params = new URLSearchParams({ pagina: String(pagina), limite: String(limite) });
  if (termino) params.append("termino", termino);
  return fetch(`${URL_USUARIOS}?${params.toString()}`, {
    credentials: "include",
  });
};

export const borrarUsuarioAdmin = (id) =>
  fetch(`${URL_USUARIOS}/${id}`, {
    method: "DELETE",
    credentials: "include",
  });

// --- PRODUCTOS ---
export const listarProductos = ({
  pagina = 1,
  limite = 12,
  termino = "",
  categoria = "",
  disponible = "",
} = {}) => {
  const params = new URLSearchParams({ pagina: String(pagina), limite: String(limite) });
  if (termino) params.append("termino", termino);
  if (categoria) params.append("categoria", categoria);
  if (disponible !== "") params.append("disponible", String(disponible));
  return fetch(`${URL_PRODUCTOS}?${params.toString()}`);
};

export const buscarProductoPorId = (id) => fetch(`${URL_PRODUCTOS}/${id}`);

const armarFormDataProducto = (datos) => {
  const formData = new FormData();
  formData.append("nombre", datos.nombre);
  formData.append("precio", datos.precio);
  formData.append("categoria", datos.categoria);
  formData.append("descripcion", datos.descripcion);
  formData.append("disponible", String(Boolean(datos.disponible)));
  formData.append("esVegetariano", String(Boolean(datos.esVegetariano)));
  formData.append("esVegano", String(Boolean(datos.esVegano)));
  formData.append("sinTacc", String(Boolean(datos.sinTacc)));

  if (datos.ingredientesTexto !== undefined) {
    formData.append("ingredientes", datos.ingredientesTexto);
  }
  if (datos.imagenArchivo?.[0]) {
    // Nunca fijar Content-Type manualmente al usar FormData
    formData.append("imagen", datos.imagenArchivo[0]);
  } else if (datos.imagenUrl) {
    formData.append("imagen", datos.imagenUrl);
  }
  return formData;
};

export const crearProducto = (datos) =>
  fetch(URL_PRODUCTOS, {
    method: "POST",
    credentials: "include",
    body: armarFormDataProducto(datos),
  });

export const editarProducto = (id, datos) =>
  fetch(`${URL_PRODUCTOS}/${id}`, {
    method: "PUT",
    credentials: "include",
    body: armarFormDataProducto(datos),
  });

export const cambiarDisponibilidadProducto = (id, disponible) =>
  fetch(`${URL_PRODUCTOS}/${id}/disponibilidad`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({ disponible }),
  });

export const borrarProducto = (id) =>
  fetch(`${URL_PRODUCTOS}/${id}`, {
    method: "DELETE",
    credentials: "include",
  });

// --- CARRITO & MESA (CLIENTE) ---
export const obtenerCarrito = () =>
  fetch(URL_CARRITO, {
    credentials: "include",
  });

export const asignarNumeroMesa = (numeroMesa) =>
  fetch(`${URL_CARRITO}/mesa`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({ numeroMesa: Number(numeroMesa) }),
  });

export const agregarProductoCarrito = (productoId, cantidad = 1) =>
  fetch(URL_CARRITO, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({ productoId, cantidad }),
  });

export const restarUnidadCarrito = (productoId) =>
  fetch(`${URL_CARRITO}/${productoId}/restar`, {
    method: "PATCH",
    credentials: "include",
  });

export const eliminarProductoCarrito = (productoId) =>
  fetch(`${URL_CARRITO}/${productoId}`, {
    method: "DELETE",
    credentials: "include",
  });

export const vaciarCarrito = () =>
  fetch(URL_CARRITO, {
    method: "DELETE",
    credentials: "include",
  });

export const iniciarNuevoPedido = () =>
  fetch(`${URL_CARRITO}/nuevo-pedido`, {
    method: "POST",
    credentials: "include",
  });

// --- ÓRDENES & MERCADO PAGO ---
export const crearOrden = (metodoPago = "mesa") =>
  fetch(URL_ORDENES, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({ metodoPago }),
  });

export const obtenerMisPedidos = () =>
  fetch(`${URL_ORDENES}/mis-pedidos`, {
    credentials: "include",
  });

// --- PANEL DE CAJA ---
export const listarPedidosCaja = () =>
  fetch(`${URL_ORDENES}/caja`, {
    credentials: "include",
  });

export const aceptarPedidoCaja = (id) =>
  fetch(`${URL_ORDENES}/${id}/aceptar`, {
    method: "PATCH",
    credentials: "include",
  });

export const cancelarPedidoCaja = (id) =>
  fetch(`${URL_ORDENES}/${id}/cancelar`, {
    method: "PATCH",
    credentials: "include",
  });

// --- PANEL DE COCINA ---
export const listarPedidosCocina = () =>
  fetch(`${URL_ORDENES}/cocina`, {
    credentials: "include",
  });

export const actualizarEstadoCocina = (id, estadoOperativo) =>
  fetch(`${URL_ORDENES}/${id}/estado-cocina`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({ estadoOperativo }),
  });

// --- ESTADÍSTICAS (ADMIN) ---
export const obtenerEstadisticasAdmin = () =>
  fetch(URL_ESTADISTICAS, {
    credentials: "include",
  });

// --- CONTACTO ---
export const enviarFormularioContacto = (datos) =>
  fetch(URL_CONTACTO, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(datos),
  });
