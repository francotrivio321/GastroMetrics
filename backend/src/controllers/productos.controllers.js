import Producto from "../models/producto.js";
import { subirImagenACloudinary } from "../utils/subirImagen.js";

const IMAGEN_POR_DEFECTO =
  "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80";

const parseBoolean = (valor, valorPorDefecto) => {
  if (valor === undefined || valor === null || valor === "") return valorPorDefecto;
  if (typeof valor === "boolean") return valor;
  return valor === "true";
};

const parseIngredientes = (valor) => {
  if (!valor) return [];
  if (Array.isArray(valor)) {
    return valor.map((item) => String(item).trim()).filter(Boolean);
  }
  try {
    const parsed = JSON.parse(valor);
    if (Array.isArray(parsed)) {
      return parsed.map((item) => String(item).trim()).filter(Boolean);
    }
  } catch {
    // Cadena separada por comas
  }
  return String(valor)
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
};

export const crearProducto = async (req, res) => {
  try {
    const datos = {
      nombre: req.body.nombre.trim(),
      precio: Number(req.body.precio),
      descripcion: req.body.descripcion.trim(),
      categoria: req.body.categoria,
      disponible: parseBoolean(req.body.disponible, true),
      ingredientes: parseIngredientes(req.body.ingredientes),
      esVegetariano: parseBoolean(req.body.esVegetariano, false),
      esVegano: parseBoolean(req.body.esVegano, false),
      sinTacc: parseBoolean(req.body.sinTacc, false),
    };

    if (req.file) {
      const resultado = await subirImagenACloudinary(req.file.buffer);
      datos.imagen = resultado.secure_url;
    } else if (req.body.imagen) {
      datos.imagen = req.body.imagen.trim();
    } else {
      datos.imagen = IMAGEN_POR_DEFECTO;
    }

    const productoNuevo = new Producto(datos);
    await productoNuevo.save();

    res.status(201).json({
      mensaje: "Producto creado correctamente",
      producto: productoNuevo,
    });
  } catch (error) {
    console.error("Error al crear producto:", error);
    res.status(500).json({ mensaje: "Error al intentar crear el producto" });
  }
};

export const listarProductos = async (req, res) => {
  try {
    const { termino = "", categoria = "", disponible = "", pagina = 1, limite = 12 } = req.query;
    const pageNum = Math.max(1, parseInt(pagina, 10) || 1);
    const limit = Math.max(1, Math.min(50, parseInt(limite, 10) || 12));
    const skip = (pageNum - 1) * limit;

    const query = {};
    if (termino.trim()) {
      query.$or = [
        { nombre: { $regex: termino.trim(), $options: "i" } },
        { descripcion: { $regex: termino.trim(), $options: "i" } },
      ];
    }
    if (categoria.trim()) {
      query.categoria = categoria.trim();
    }
    if (disponible === "true" || disponible === "false") {
      query.disponible = disponible === "true";
    }

    const [productos, cantidadProductos] = await Promise.all([
      Producto.find(query).sort({ disponible: -1, createdAt: -1 }).skip(skip).limit(limit),
      Producto.countDocuments(query),
    ]);

    res.status(200).json({
      productos,
      cantidadProductos,
      paginaActual: pageNum,
      totalPaginas: Math.max(1, Math.ceil(cantidadProductos / limit)),
    });
  } catch (error) {
    console.error("Error al listar productos:", error);
    res.status(500).json({ mensaje: "Error al listar los productos" });
  }
};

export const productoPorId = async (req, res) => {
  try {
    const producto = await Producto.findById(req.params.id);
    if (!producto) return res.status(404).json({ mensaje: "Producto no encontrado" });
    res.status(200).json(producto);
  } catch (error) {
    console.error("Error al buscar producto:", error);
    res.status(500).json({ mensaje: "Error al buscar el producto" });
  }
};

export const editarProducto = async (req, res) => {
  try {
    const actual = await Producto.findById(req.params.id);
    if (!actual) return res.status(404).json({ mensaje: "El producto no fue encontrado" });

    const datos = {
      nombre: req.body.nombre.trim(),
      precio: Number(req.body.precio),
      descripcion: req.body.descripcion.trim(),
      categoria: req.body.categoria,
      disponible: parseBoolean(req.body.disponible, actual.disponible),
      ingredientes:
        req.body.ingredientes !== undefined
          ? parseIngredientes(req.body.ingredientes)
          : actual.ingredientes,
      esVegetariano: parseBoolean(req.body.esVegetariano, actual.esVegetariano),
      esVegano: parseBoolean(req.body.esVegano, actual.esVegano),
      sinTacc: parseBoolean(req.body.sinTacc, actual.sinTacc),
    };

    if (req.file) {
      const resultado = await subirImagenACloudinary(req.file.buffer);
      datos.imagen = resultado.secure_url;
    } else if (req.body.imagen && req.body.imagen.trim()) {
      datos.imagen = req.body.imagen.trim();
    }

    const editado = await Producto.findByIdAndUpdate(req.params.id, datos, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({
      mensaje: "Producto actualizado correctamente",
      producto: editado,
    });
  } catch (error) {
    console.error("Error al editar producto:", error);
    res.status(500).json({ mensaje: "Error al editar el producto" });
  }
};

export const cambiarDisponibilidad = async (req, res) => {
  try {
    const producto = await Producto.findById(req.params.id);
    if (!producto) return res.status(404).json({ mensaje: "Producto no encontrado" });

    producto.disponible =
      typeof req.body?.disponible === "boolean" ? req.body.disponible : !producto.disponible;
    await producto.save();

    res.status(200).json({
      mensaje: producto.disponible
        ? `"${producto.nombre}" marcado como DISPONIBLE`
        : `"${producto.nombre}" marcado como NO DISPONIBLE`,
      producto,
    });
  } catch (error) {
    console.error("Error al cambiar disponibilidad:", error);
    res.status(500).json({ mensaje: "Error al actualizar la disponibilidad" });
  }
};

export const borrarProducto = async (req, res) => {
  try {
    const borrado = await Producto.findByIdAndDelete(req.params.id);
    if (!borrado) return res.status(404).json({ mensaje: "No se encontró el producto para borrar" });
    res.status(200).json({ mensaje: "El producto fue eliminado correctamente" });
  } catch (error) {
    console.error("Error al borrar producto:", error);
    res.status(500).json({ mensaje: "Error al eliminar el producto" });
  }
};
