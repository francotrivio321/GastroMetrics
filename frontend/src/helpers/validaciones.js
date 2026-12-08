export const REGEX_EMAIL = /^[\w-.]+@([\w-]+\.)+[\w-]{2,4}$/;

// 8 a 18 caracteres, al menos 1 mayúscula, 1 minúscula, 2 dígitos y 1 símbolo
export const REGEX_PASSWORD = /^(?=.*[a-z])(?=.*[A-Z])(?=(?:.*\d){2,})(?=.*[\W_]).{8,18}$/;

export const REGEX_URL_IMAGEN =
  /^https?:\/\/.+(\.(jpg|jpeg|png|webp|avif|svg)(\?.*)?$|images\.unsplash\.com|images\.pexels\.com|res\.cloudinary\.com)/i;

export const TIPOS_IMAGEN_PERMITIDOS = ["image/jpeg", "image/png", "image/webp"];
export const MAX_IMAGEN_BYTES = 2 * 1024 * 1024; // 2 MB

export const formatearMoneda = (valor) =>
  new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0,
  }).format(Number(valor) || 0);

export const evaluarRequisitosPassword = (valor = "") => [
  { etiqueta: "Entre 8 y 18 caracteres", cumple: valor.length >= 8 && valor.length <= 18 },
  { etiqueta: "Al menos 1 letra mayúscula", cumple: /[A-Z]/.test(valor) },
  { etiqueta: "Al menos 1 letra minúscula", cumple: /[a-z]/.test(valor) },
  { etiqueta: "Al menos 2 números", cumple: (valor.match(/\d/g) || []).length >= 2 },
  { etiqueta: "Al menos 1 símbolo (!@#$...)", cumple: /[\W_]/.test(valor) },
];

export const obtenerRutaPorRol = (rol) => {
  switch (rol) {
    case "admin":
      return "/administrador";
    case "caja":
      return "/caja";
    case "cocina":
      return "/cocina";
    case "cliente":
      return "/menu";
    default:
      return "/login";
  }
};
