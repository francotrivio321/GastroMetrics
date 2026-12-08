import Carrito from "../models/carrito.js";
import Producto from "../models/producto.js";

const obtenerOCrearCarrito = async (usuarioId) => {
  let carrito = await Carrito.findOne({ usuario: usuarioId }).populate("items.producto");
  if (!carrito) {
    carrito = await Carrito.create({ usuario: usuarioId, items: [], estadoPedido: "En espera" });
    carrito = await Carrito.findById(carrito._id).populate("items.producto");
  }
  // Filtrar referencias huérfanas si un producto fue borrado por admin
  const itemsValidos = carrito.items.filter((item) => item.producto !== null);
  if (itemsValidos.length !== carrito.items.length) {
    carrito.items = itemsValidos;
    await carrito.save();
  }
  return carrito;
};

const formatearCarrito = (carrito) => {
  const items = carrito.items.map((item) => ({
    producto: item.producto,
    cantidad: item.cantidad,
    subtotal: (item.producto?.precio || 0) * item.cantidad,
  }));
  const total = items.reduce((acc, item) => acc + item.subtotal, 0);
  const cantidadTotal = items.reduce((acc, item) => acc + item.cantidad, 0);

  return {
    _id: carrito._id,
    numeroMesa: carrito.numeroMesa,
    estadoPedido: carrito.estadoPedido,
    items,
    total,
    cantidadTotal,
  };
};

export const obtenerCarrito = async (req, res) => {
  try {
    const carrito = await obtenerOCrearCarrito(req.user.id);
    res.status(200).json(formatearCarrito(carrito));
  } catch (error) {
    console.error("Error al obtener carrito:", error);
    res.status(500).json({ mensaje: "Error al obtener el carrito" });
  }
};

export const asignarMesa = async (req, res) => {
  try {
    const numeroMesa = Number(req.body.numeroMesa);
    let carrito = await Carrito.findOneAndUpdate(
      { usuario: req.user.id },
      { $set: { numeroMesa } },
      { new: true, upsert: true }
    ).populate("items.producto");

    res.status(200).json({
      mensaje: `Mesa #${numeroMesa} asignada correctamente`,
      carrito: formatearCarrito(carrito),
    });
  } catch (error) {
    console.error("Error al asignar mesa:", error);
    res.status(500).json({ mensaje: "Error al registrar el número de mesa" });
  }
};

export const agregarAlCarrito = async (req, res) => {
  try {
    const { productoId, cantidad = 1 } = req.body;
    const cantidadNum = Number(cantidad);

    const carrito = await obtenerOCrearCarrito(req.user.id);
    if (carrito.estadoPedido === "Pedido realizado") {
      return res.status(400).json({
        mensaje: 'Ya tenés un pedido realizado en curso. Presioná "Nuevo pedido" para armar otro',
      });
    }

    const producto = await Producto.findById(productoId);
    if (!producto) {
      return res.status(404).json({ mensaje: "Producto no encontrado" });
    }
    if (!producto.disponible) {
      return res.status(400).json({ mensaje: "Este producto no está disponible actualmente" });
    }

    const indice = carrito.items.findIndex(
      (item) => item.producto._id.toString() === productoId
    );
    if (indice >= 0) {
      carrito.items[indice].cantidad += cantidadNum;
    } else {
      carrito.items.push({ producto: productoId, cantidad: cantidadNum });
    }

    await carrito.save();
    await carrito.populate("items.producto");

    res.status(200).json({
      mensaje: `"${producto.nombre}" agregado al pedido`,
      carrito: formatearCarrito(carrito),
    });
  } catch (error) {
    console.error("Error al agregar al carrito:", error);
    res.status(500).json({ mensaje: "Error al agregar el producto al carrito" });
  }
};

export const restarUnidadCarrito = async (req, res) => {
  try {
    const { productoId } = req.params;
    const carrito = await obtenerOCrearCarrito(req.user.id);

    if (carrito.estadoPedido === "Pedido realizado") {
      return res.status(400).json({
        mensaje: "No podés modificar un pedido ya realizado",
      });
    }

    const indice = carrito.items.findIndex(
      (item) => item.producto._id.toString() === productoId
    );
    if (indice === -1) {
      return res.status(404).json({ mensaje: "El producto no está en el carrito" });
    }

    if (carrito.items[indice].cantidad > 1) {
      carrito.items[indice].cantidad -= 1;
    } else {
      carrito.items.splice(indice, 1);
    }

    await carrito.save();
    await carrito.populate("items.producto");

    res.status(200).json({
      mensaje: "Cantidad actualizada",
      carrito: formatearCarrito(carrito),
    });
  } catch (error) {
    console.error("Error al restar unidad:", error);
    res.status(500).json({ mensaje: "Error al actualizar la cantidad" });
  }
};

export const eliminarItemCarrito = async (req, res) => {
  try {
    const { productoId } = req.params;
    const carrito = await obtenerOCrearCarrito(req.user.id);

    if (carrito.estadoPedido === "Pedido realizado") {
      return res.status(400).json({
        mensaje: "No podés modificar un pedido ya realizado",
      });
    }

    carrito.items = carrito.items.filter(
      (item) => item.producto._id.toString() !== productoId
    );
    await carrito.save();
    await carrito.populate("items.producto");

    res.status(200).json({
      mensaje: "Producto quitado del pedido",
      carrito: formatearCarrito(carrito),
    });
  } catch (error) {
    console.error("Error al eliminar ítem:", error);
    res.status(500).json({ mensaje: "Error al quitar el producto" });
  }
};

export const vaciarCarrito = async (req, res) => {
  try {
    const carrito = await obtenerOCrearCarrito(req.user.id);
    if (carrito.estadoPedido === "Pedido realizado") {
      return res.status(400).json({
        mensaje: 'Usá el botón "Nuevo pedido" para reiniciar tu carrito',
      });
    }

    carrito.items = [];
    await carrito.save();
    res.status(200).json({
      mensaje: "Carrito vaciado",
      carrito: formatearCarrito(carrito),
    });
  } catch (error) {
    console.error("Error al vaciar carrito:", error);
    res.status(500).json({ mensaje: "Error al vaciar el carrito" });
  }
};

// US 003: Botón "Nuevo pedido" limpia el carrito, vuelve a "En espera" y NO cambia el número de mesa
export const iniciarNuevoPedido = async (req, res) => {
  try {
    const carrito = await obtenerOCrearCarrito(req.user.id);
    carrito.items = [];
    carrito.estadoPedido = "En espera";
    await carrito.save();

    res.status(200).json({
      mensaje: "Listo para armar un nuevo pedido en tu misma mesa",
      carrito: formatearCarrito(carrito),
    });
  } catch (error) {
    console.error("Error al iniciar nuevo pedido:", error);
    res.status(500).json({ mensaje: "Error al iniciar un nuevo pedido" });
  }
};
