import Producto from "../models/producto.js";
import Usuario from "../models/usuario.js";
import Orden from "../models/orden.js";

export const obtenerEstadisticas = async (req, res) => {
  try {
    const [
      totalProductos,
      productosDisponibles,
      totalClientes,
      ordenesAprobadas,
      productoMasPedido,
      productoMenosPedido,
      clienteMasPedidos,
      clienteMenosPedidos,
      topProductos,
      resumenCategorias,
    ] = await Promise.all([
      Producto.countDocuments(),
      Producto.countDocuments({ disponible: true }),
      Usuario.countDocuments({ rol: "cliente" }),
      Orden.find({ estado: "aprobado" }).select("montoTotal createdAt numeroMesa"),
      Producto.findOne().sort({ vecesPedido: -1, createdAt: 1 }).select("nombre categoria precio vecesPedido imagen"),
      Producto.findOne().sort({ vecesPedido: 1, createdAt: 1 }).select("nombre categoria precio vecesPedido imagen"),
      Usuario.findOne({ rol: "cliente" })
        .sort({ pedidosRealizados: -1, createdAt: 1 })
        .select("nombre email pedidosRealizados"),
      Usuario.findOne({ rol: "cliente" })
        .sort({ pedidosRealizados: 1, createdAt: 1 })
        .select("nombre email pedidosRealizados"),
      Producto.find()
        .sort({ vecesPedido: -1 })
        .limit(5)
        .select("nombre categoria precio vecesPedido disponible"),
      Producto.aggregate([
        {
          $group: {
            _id: "$categoria",
            cantidadProductos: { $sum: 1 },
            totalPedidos: { $sum: "$vecesPedido" },
          },
        },
        { $sort: { totalPedidos: -1 } },
      ]),
    ]);

    const totalPedidos = ordenesAprobadas.length;
    const facturacionTotal = ordenesAprobadas.reduce((acc, ord) => acc + (ord.montoTotal || 0), 0);
    const ticketPromedio = totalPedidos > 0 ? Math.round(facturacionTotal / totalPedidos) : 0;

    res.status(200).json({
      resumen: {
        totalProductos,
        productosDisponibles,
        productosNoDisponibles: totalProductos - productosDisponibles,
        totalClientes,
        totalPedidos,
        facturacionTotal,
        ticketPromedio,
      },
      productoMasPedido,
      productoMenosPedido,
      clienteMasPedidos,
      clienteMenosPedidos,
      topProductos,
      resumenCategorias,
    });
  } catch (error) {
    console.error("Error al obtener estadísticas:", error);
    res.status(500).json({ mensaje: "Error al calcular las estadísticas del restaurante" });
  }
};
