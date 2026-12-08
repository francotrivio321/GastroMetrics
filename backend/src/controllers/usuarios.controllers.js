import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import Usuario from "../models/usuario.js";
import Carrito from "../models/carrito.js";
import { enviarCorreoSeguro } from "../utils/mailer.js";

const cookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "produccion",
  sameSite: process.env.NODE_ENV === "produccion" ? "none" : "strict",
  maxAge: 3600000, // 1 hora
});

export const registrarUsuario = async (req, res) => {
  try {
    const { nombre, email, password } = req.body;
    const emailNormalizado = email.trim().toLowerCase();

    if (await Usuario.findOne({ email: emailNormalizado })) {
      return res.status(409).json({ mensaje: "El correo electrónico ya está registrado" });
    }

    const codigoVerificacion = Math.floor(100000 + Math.random() * 900000).toString();
    const tiempoExpiracion = new Date(Date.now() + 15 * 60 * 1000);

    // El registro siempre asigna rol "cliente" (el admin se precarga en la BD)
    const nuevoUsuario = await Usuario.create({
      nombre: nombre.trim(),
      email: emailNormalizado,
      password,
      rol: "cliente",
      isVerified: false,
      verificationCode: codigoVerificacion,
      verificationExpires: tiempoExpiracion,
    });

    await enviarCorreoSeguro({
      from: '"RestoMetrics" <no-reply@restometrics.com>',
      to: nuevoUsuario.email,
      subject: "Verificá tu cuenta en RestoMetrics",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 520px; margin: 0 auto;">
          <h2 style="color: #C2410C;">¡Bienvenido a RestoMetrics, ${nuevoUsuario.nombre}!</h2>
          <p>Tu cuenta fue creada correctamente. Ingresá el siguiente código para verificarla (vence en 15 minutos):</p>
          <p style="font-size: 28px; font-weight: bold; letter-spacing: 6px; color: #1C1917;">${codigoVerificacion}</p>
          <p style="color: #57534E; font-size: 13px;">Si no solicitaste este registro, podés ignorar este mensaje.</p>
        </div>
      `,
    });

    res.status(201).json({
      mensaje: "Cuenta registrada con éxito. Revisá tu email para verificarla con el código de 6 dígitos",
      usuario: {
        _id: nuevoUsuario._id,
        nombre: nuevoUsuario.nombre,
        email: nuevoUsuario.email,
      },
    });
  } catch (error) {
    console.error("Error al registrar usuario:", error);
    res.status(500).json({ mensaje: "Error al registrar el usuario" });
  }
};

export const verificarRegistro = async (req, res) => {
  try {
    const { email, codigo } = req.body;
    const usuario = await Usuario.findOne({ email: email.trim().toLowerCase() });

    if (!usuario) return res.status(404).json({ mensaje: "Usuario no encontrado" });
    if (usuario.isVerified) return res.status(400).json({ mensaje: "La cuenta ya fue verificada" });
    if (!usuario.verificationExpires || new Date() > usuario.verificationExpires) {
      return res.status(400).json({ mensaje: "El código expiró, solicitá uno nuevo" });
    }
    if (usuario.verificationCode !== codigo.trim()) {
      return res.status(400).json({ mensaje: "El código ingresado es incorrecto" });
    }

    await Usuario.findByIdAndUpdate(usuario._id, {
      $set: { isVerified: true },
      $unset: { verificationCode: 1, verificationExpires: 1 },
    });

    await enviarCorreoSeguro({
      from: '"RestoMetrics" <no-reply@restometrics.com>',
      to: usuario.email,
      subject: "¡Tu cuenta de RestoMetrics está activa!",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 520px; margin: 0 auto;">
          <h2 style="color: #C2410C;">Cuenta verificada</h2>
          <p>Hola <b>${usuario.nombre}</b>, tu cuenta en <b>RestoMetrics</b> ya fue verificada correctamente. Ya podés iniciar sesión, indicar tu número de mesa y realizar tus pedidos.</p>
        </div>
      `,
    });

    res.status(200).json({ mensaje: "Cuenta verificada con éxito, ya podés iniciar sesión" });
  } catch (error) {
    console.error("Error al verificar cuenta:", error);
    res.status(500).json({ mensaje: "Error al verificar la cuenta" });
  }
};

export const solicitarNuevoCodigo = async (req, res) => {
  try {
    const { email } = req.body;
    const usuario = await Usuario.findOne({ email: email.trim().toLowerCase() });

    if (!usuario) return res.status(404).json({ mensaje: "Usuario no encontrado" });
    if (usuario.isVerified) return res.status(400).json({ mensaje: "La cuenta ya fue verificada" });

    const codigoVerificacion = Math.floor(100000 + Math.random() * 900000).toString();
    const tiempoExpiracion = new Date(Date.now() + 15 * 60 * 1000);

    await Usuario.findByIdAndUpdate(usuario._id, {
      $set: {
        verificationCode: codigoVerificacion,
        verificationExpires: tiempoExpiracion,
      },
    });

    await enviarCorreoSeguro({
      from: '"RestoMetrics" <no-reply@restometrics.com>',
      to: usuario.email,
      subject: "Nuevo código de verificación - RestoMetrics",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 520px; margin: 0 auto;">
          <h2 style="color: #C2410C;">Nuevo código de verificación</h2>
          <p>Hola <b>${usuario.nombre}</b>, tu nuevo código (vence en 15 minutos) es:</p>
          <p style="font-size: 28px; font-weight: bold; letter-spacing: 6px; color: #1C1917;">${codigoVerificacion}</p>
        </div>
      `,
    });

    res.status(200).json({ mensaje: "Nuevo código enviado. Revisá tu casilla de correo" });
  } catch (error) {
    console.error("Error al reenviar código:", error);
    res.status(500).json({ mensaje: "Error al reenviar el código de verificación" });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const usuario = await Usuario.findOne({ email: email.trim().toLowerCase() });

    // Mensaje genérico para no filtrar qué correos existen (US 002)
    if (!usuario || !(await bcrypt.compare(password, usuario.password))) {
      return res.status(401).json({ mensaje: "El correo electrónico o la contraseña son incorrectos" });
    }

    if (!usuario.isVerified) {
      return res.status(403).json({
        mensaje: "Tu cuenta aún no fue verificada. Ingresá el código enviado a tu correo",
        requiereVerificacion: true,
        email: usuario.email,
      });
    }

    // Al iniciar sesión un cliente, se reinicia el número de mesa para pedirlo nuevamente en esta visita (US 003)
    if (usuario.rol === "cliente") {
      await Carrito.findOneAndUpdate(
        { usuario: usuario._id },
        { $set: { numeroMesa: null } },
        { upsert: true }
      );
    }

    const token = jwt.sign({ id: usuario._id, rol: usuario.rol }, process.env.JWT_SECRET, {
      expiresIn: "1h",
    });

    res.cookie("token", token, cookieOptions());
    res.status(200).json({
      mensaje: "Inicio de sesión exitoso",
      usuario: {
        _id: usuario._id,
        nombre: usuario.nombre,
        email: usuario.email,
        rol: usuario.rol,
        pedidosRealizados: usuario.pedidosRealizados,
      },
    });
  } catch (error) {
    console.error("Error en login:", error);
    res.status(500).json({ mensaje: "Error al iniciar sesión" });
  }
};

export const logout = async (req, res) => {
  try {
    const token = req.cookies?.token;
    if (token && process.env.JWT_SECRET) {
      try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        if (decoded?.rol === "cliente") {
          await Carrito.findOneAndUpdate({ usuario: decoded.id }, { $set: { numeroMesa: null } });
        }
      } catch {
        // Token ya expirado: igual limpiamos la cookie
      }
    }

    const { maxAge, ...clearOpts } = cookieOptions();
    res.clearCookie("token", clearOpts);
    res.status(200).json({ mensaje: "Sesión cerrada con éxito" });
  } catch (error) {
    console.error("Error al cerrar sesión:", error);
    res.status(500).json({ mensaje: "Error al cerrar sesión" });
  }
};

export const obtenerPerfil = async (req, res) => {
  try {
    const usuario = await Usuario.findById(req.user.id).select(
      "-password -verificationCode -verificationExpires -__v"
    );
    if (!usuario) return res.status(404).json({ mensaje: "Usuario no encontrado" });
    res.status(200).json(usuario);
  } catch (error) {
    console.error("Error al obtener perfil:", error);
    res.status(500).json({ mensaje: "Error al obtener el perfil del usuario" });
  }
};

export const actualizarPerfil = async (req, res) => {
  try {
    const { nombre, email, passwordActual, passwordNueva } = req.body;
    const usuario = await Usuario.findById(req.user.id);
    if (!usuario) return res.status(404).json({ mensaje: "Usuario no encontrado" });

    if (nombre && nombre.trim()) {
      usuario.nombre = nombre.trim();
    }

    if (email && email.trim().toLowerCase() !== usuario.email) {
      const emailNuevo = email.trim().toLowerCase();
      const yaExiste = await Usuario.findOne({ email: emailNuevo, _id: { $ne: usuario._id } });
      if (yaExiste) {
        return res.status(409).json({ mensaje: "Ese correo electrónico ya está en uso por otra cuenta" });
      }
      usuario.email = emailNuevo;
    }

    if (passwordNueva) {
      if (!passwordActual) {
        return res.status(400).json({ mensaje: "Debés ingresar tu contraseña actual para cambiarla" });
      }
      const coincide = await bcrypt.compare(passwordActual, usuario.password);
      if (!coincide) {
        return res.status(401).json({ mensaje: "La contraseña actual es incorrecta" });
      }
      usuario.password = passwordNueva;
    }

    await usuario.save();

    res.status(200).json({
      mensaje: "Datos de cuenta actualizados correctamente",
      usuario: {
        _id: usuario._id,
        nombre: usuario.nombre,
        email: usuario.email,
        rol: usuario.rol,
        pedidosRealizados: usuario.pedidosRealizados,
      },
    });
  } catch (error) {
    console.error("Error al actualizar perfil:", error);
    res.status(500).json({ mensaje: "Error al actualizar los datos de la cuenta" });
  }
};

export const listarUsuarios = async (req, res) => {
  try {
    const { termino = "", pagina = 1, limite = 10 } = req.query;
    const pageNum = Math.max(1, parseInt(pagina, 10) || 1);
    const limit = Math.max(1, Math.min(50, parseInt(limite, 10) || 10));
    const skip = (pageNum - 1) * limit;

    const query = {};
    if (termino.trim()) {
      const regex = { $regex: termino.trim(), $options: "i" };
      query.$or = [{ nombre: regex }, { email: regex }];
    }

    const [usuarios, totalUsuarios] = await Promise.all([
      Usuario.find(query)
        .select("-password -verificationCode -verificationExpires -__v")
        .sort({ rol: 1, createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Usuario.countDocuments(query),
    ]);

    res.status(200).json({
      usuarios,
      totalUsuarios,
      paginaActual: pageNum,
      totalPaginas: Math.max(1, Math.ceil(totalUsuarios / limit)),
    });
  } catch (error) {
    console.error("Error al listar usuarios:", error);
    res.status(500).json({ mensaje: "Error al listar los clientes" });
  }
};

// Protección obligatoria (US 006 + Guía Maestra): nunca se puede dar de baja a un administrador ni a sí mismo
export const borrarUsuario = async (req, res) => {
  try {
    if (req.user.id === req.params.id) {
      return res.status(400).json({ mensaje: "No podés eliminar tu propia cuenta de administrador" });
    }

    const objetivo = await Usuario.findById(req.params.id);
    if (!objetivo) return res.status(404).json({ mensaje: "Usuario no encontrado" });

    if (objetivo.rol === "admin") {
      return res.status(403).json({ mensaje: "No está permitido dar de baja una cuenta de administrador" });
    }

    await Carrito.deleteOne({ usuario: objetivo._id });
    await Usuario.findByIdAndDelete(objetivo._id);

    res.status(200).json({ mensaje: "Cliente dado de baja correctamente" });
  } catch (error) {
    console.error("Error al eliminar usuario:", error);
    res.status(500).json({ mensaje: "Error al eliminar el usuario" });
  }
};
