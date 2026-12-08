import jwt from "jsonwebtoken";

export const autenticador = (req, res, next) => {
  try {
    const token = req.cookies.token;
    if (!token) {
      return res.status(401).json({ mensaje: "Acceso no autorizado: falta el token" });
    }
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    return res.status(401).json({ mensaje: "Token inválido o expirado" });
  }
};

export const esAdmin = (req, res, next) => {
  if (!req.user || req.user.rol !== "admin") {
    return res.status(403).json({ mensaje: "Acceso denegado: se requiere rol de administrador" });
  }
  next();
};

export const esCliente = (req, res, next) => {
  if (!req.user || req.user.rol !== "cliente") {
    return res.status(403).json({ mensaje: "Acceso exclusivo para clientes del restaurante" });
  }
  next();
};

export const esCaja = (req, res, next) => {
  if (!req.user || req.user.rol !== "caja") {
    return res.status(403).json({ mensaje: "Acceso denegado: exclusivo para personal de caja" });
  }
  next();
};

export const esCocina = (req, res, next) => {
  if (!req.user || req.user.rol !== "cocina") {
    return res.status(403).json({ mensaje: "Acceso denegado: exclusivo para personal de cocina" });
  }
  next();
};
