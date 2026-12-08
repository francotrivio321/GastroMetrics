import { randomUUID } from "crypto";
import {
  InvalidWebhookSignatureError,
  MercadoPagoConfig,
  Order,
  WebhookSignatureValidator,
} from "mercadopago";
import Carrito from "../models/carrito.js";
import Orden from "../models/orden.js";
import Producto from "../models/producto.js";
import Usuario from "../models/usuario.js";

const aplicarContadoresDeOrden = async (orden) => {
  if (orden.contadoresAplicados) return;

  await Promise.all([
    Usuario.findByIdAndUpdate(orden.usuario, { $inc: { pedidosRealizados: 1 } }),
    ...orden.items.map((item) =>
      Producto.findByIdAndUpdate(item.producto, { $inc: { vecesPedido: item.cantidad } })
    ),
  ]);

  orden.contadoresAplicados = true;
  await orden.save();
};

export const crearOrden = async (req, res) => {
  try {
    const { metodoPago = "mesa" } = req.body;
    const carrito = await Carrito.findOne({ usuario: req.user.id }).populate("items.producto");

    if (!carrito || !carrito.items.length) {
      return res.status(400).json({ mensaje: "Tu carrito está vacío" });
    }
    if (!carrito.numeroMesa) {
      return res.status(400).json({ mensaje: "Debés ingresar tu número de mesa antes de confirmar el pedido" });
    }
    if (carrito.estadoPedido === "Pedido realizado") {
      return res.status(400).json({
        mensaje: 'Ya tenés un pedido realizado. Presioná "Nuevo pedido" para crear otro',
      });
    }

    const noDisponibles = carrito.items.filter(
      (item) => !item.producto || !item.producto.disponible
    );
    if (noDisponibles.length > 0) {
      return res.status(400).json({
        mensaje: "Algunos productos del carrito ya no están disponibles. Quitalos antes de confirmar",
      });
    }

    const itemsSnapshot = carrito.items.map((item) => ({
      producto: item.producto._id,
      nombre: item.producto.nombre,
      precioUnitario: item.producto.precio,
      cantidad: item.cantidad,
    }));

    const montoTotal = itemsSnapshot.reduce(
      (acc, item) => acc + item.precioUnitario * item.cantidad,
      0
    );

    // Opción 1: Confirmación directa en mesa (US 003 / US 004)
    if (metodoPago === "mesa") {
      const ordenLocal = await Orden.create({
        usuario: req.user.id,
        numeroMesa: carrito.numeroMesa,
        items: itemsSnapshot,
        montoTotal,
        metodoPago: "mesa",
        estado: "aprobado",
        estadoOperativo: "pendiente_caja",
      });

      await aplicarContadoresDeOrden(ordenLocal);

      carrito.estadoPedido = "Pedido realizado";
      await carrito.save();

      return res.status(201).json({
        mensaje: `¡Pedido confirmado para la Mesa #${carrito.numeroMesa}!`,
        orden: ordenLocal,
        estadoPedido: "Pedido realizado",
      });
    }

    // Opción 2: Pago online con Mercado Pago SDK v3
    if (!process.env.MP_ACCESS_TOKEN) {
      return res.status(503).json({
        mensaje:
          "Mercado Pago no está configurado en el servidor (falta MP_ACCESS_TOKEN). Podés confirmar el pedido en mesa",
      });
    }

    const ordenLocal = await Orden.create({
      usuario: req.user.id,
      numeroMesa: carrito.numeroMesa,
      items: itemsSnapshot,
      montoTotal,
      metodoPago: "mercadopago",
      estado: "pendiente",
      estadoOperativo: "pendiente_caja",
    });

    const client = new MercadoPagoConfig({ accessToken: process.env.MP_ACCESS_TOKEN });
    const orderClient = new Order(client);
    const clientUrl = (process.env.CLIENT_URL || "http://localhost:5173").replace(/\/$/, "");

    const respuestaMP = await orderClient.create({
      body: {
        type: "online",
        processing_mode: "automatic",
        total_amount: montoTotal.toFixed(2),
        external_reference: ordenLocal._id.toString(),
        description: `Pedido RestoMetrics - Mesa #${carrito.numeroMesa}`,
        items: itemsSnapshot.map((item) => ({
          title: item.nombre,
          unit_price: item.precioUnitario.toFixed(2),
          quantity: item.cantidad,
        })),
        config: {
          checkout_pro: {
            back_urls: {
              success: `${clientUrl}/pago/exito?orden=${ordenLocal._id}`,
              failure: `${clientUrl}/pago/fallo?orden=${ordenLocal._id}`,
              pending: `${clientUrl}/pago/pendiente?orden=${ordenLocal._id}`,
            },
            auto_return: "approved",
          },
        },
      },
      requestOptions: {
        idempotencyKey: randomUUID(),
      },
    });

    ordenLocal.orderIdMP = respuestaMP.id || null;
    await ordenLocal.save();

    const checkoutUrl =
      respuestaMP?.checkout_url ||
      respuestaMP?.config?.checkout_pro?.checkout_url ||
      respuestaMP?.transactions?.payments?.[0]?.payment_method?.ticket_url ||
      null;

    return res.status(201).json({
      mensaje: "Orden de Mercado Pago generada correctamente",
      orderId: ordenLocal._id,
      orderIdMP: ordenLocal.orderIdMP,
      checkout_url: checkoutUrl,
    });
  } catch (error) {
    console.error("Error al crear orden:", error);
    res.status(500).json({ mensaje: "Error al procesar el pedido" });
  }
};

export const recibirWebhookMP = async (req, res) => {
  try {
    // Fail-closed: si falta MP_WEBHOOK_SECRET no aceptamos notificaciones sin verificar
    if (!process.env.MP_WEBHOOK_SECRET) {
      return res.status(500).json({ mensaje: "MP_WEBHOOK_SECRET no configurado en el servidor" });
    }

    const xSignature = req.headers["x-signature"];
    const xRequestId = req.headers["x-request-id"];
    const dataId = req.query["data.id"] || req.body?.data?.id;

    try {
      WebhookSignatureValidator.validate({
        xSignature,
        xRequestId,
        dataId,
        secret: process.env.MP_WEBHOOK_SECRET,
      });
    } catch (error) {
      if (error instanceof InvalidWebhookSignatureError) {
        return res.status(401).json({ mensaje: "Firma de webhook inválida", motivo: error.reason });
      }
      throw error;
    }

    if (!dataId || !process.env.MP_ACCESS_TOKEN) {
      return res.status(200).json({ recibido: true });
    }

    const client = new MercadoPagoConfig({ accessToken: process.env.MP_ACCESS_TOKEN });
    const orderClient = new Order(client);
    const ordenMP = await orderClient.get({ id: String(dataId) });

    const externalRef = ordenMP?.external_reference;
    if (!externalRef) {
      return res.status(200).json({ recibido: true });
    }

    const ordenLocal = await Orden.findById(externalRef);
    if (!ordenLocal) {
      return res.status(404).json({ mensaje: "Orden local no encontrada" });
    }

    const estadoMP = String(ordenMP?.status || "").toLowerCase();
    if (["processed", "paid", "approved"].includes(estadoMP)) {
      ordenLocal.estado = "aprobado";
      await ordenLocal.save();
      await aplicarContadoresDeOrden(ordenLocal);
      await Carrito.findOneAndUpdate(
        { usuario: ordenLocal.usuario },
        { $set: { estadoPedido: "Pedido realizado" } }
      );
    } else if (["failed", "rejected"].includes(estadoMP)) {
      ordenLocal.estado = "rechazado";
      await ordenLocal.save();
    } else if (["canceled", "cancelled"].includes(estadoMP)) {
      ordenLocal.estado = "cancelado";
      await ordenLocal.save();
    }

    return res.status(200).json({ recibido: true });
  } catch (error) {
    console.error("Error en webhook de Mercado Pago:", error);
    return res.status(500).json({ mensaje: "Error procesando webhook" });
  }
};

export const misPedidos = async (req, res) => {
  try {
    const ordenes = await Orden.find({ usuario: req.user.id })
      .sort({ createdAt: -1 })
      .limit(20);
    res.status(200).json(ordenes);
  } catch (error) {
    console.error("Error al listar mis pedidos:", error);
    res.status(500).json({ mensaje: "Error al obtener el historial de pedidos" });
  }
};

// --- PANEL DE CAJA (sin información delicada de clientes ni gestión de productos) ---
export const listarPedidosCaja = async (req, res) => {
  try {
    const ordenes = await Orden.find({
      estado: { $in: ["aprobado", "cancelado"] },
    })
      .select("numeroMesa items.nombre items.cantidad items.precioUnitario montoTotal metodoPago estadoOperativo createdAt tomadoPorCajaEn canceladoEn")
      .sort({ createdAt: -1 })
      .limit(50);

    const normalizadas = ordenes.map((orden) => {
      const obj = orden.toObject();
      if (!obj.estadoOperativo) {
        obj.estadoOperativo = "pendiente_caja";
      }
      return obj;
    });

    res.status(200).json(normalizadas);
  } catch (error) {
    console.error("Error al listar pedidos para caja:", error);
    res.status(500).json({ mensaje: "Error al obtener los pedidos en caja" });
  }
};

export const aceptarPedidoCaja = async (req, res) => {
  try {
    const orden = await Orden.findById(req.params.id);
    if (!orden) return res.status(404).json({ mensaje: "Pedido no encontrado" });

    const estadoActual = orden.estadoOperativo || "pendiente_caja";
    if (estadoActual !== "pendiente_caja") {
      return res.status(400).json({
        mensaje: "Este pedido ya fue procesado anteriormente",
      });
    }

    orden.estadoOperativo = "aceptado_caja";
    orden.tomadoPorCajaEn = new Date();
    await orden.save();

    res.status(200).json({
      mensaje: `Pedido de Mesa #${orden.numeroMesa} aceptado y enviado a cocina`,
      orden: {
        _id: orden._id,
        numeroMesa: orden.numeroMesa,
        estadoOperativo: orden.estadoOperativo,
        tomadoPorCajaEn: orden.tomadoPorCajaEn,
      },
    });
  } catch (error) {
    console.error("Error al aceptar pedido en caja:", error);
    res.status(500).json({ mensaje: "Error al aceptar el pedido" });
  }
};

export const cancelarPedidoCaja = async (req, res) => {
  try {
    const orden = await Orden.findById(req.params.id);
    if (!orden) return res.status(404).json({ mensaje: "Pedido no encontrado" });

    const estadoActual = orden.estadoOperativo || "pendiente_caja";
    if (estadoActual !== "pendiente_caja") {
      return res.status(400).json({
        mensaje: "Solo se pueden cancelar pedidos pendientes de tomar en caja",
      });
    }

    orden.estadoOperativo = "cancelado";
    orden.estado = "cancelado";
    orden.canceladoEn = new Date();
    await orden.save();

    res.status(200).json({
      mensaje: `Pedido de Mesa #${orden.numeroMesa} cancelado correctamente`,
      orden: {
        _id: orden._id,
        numeroMesa: orden.numeroMesa,
        estadoOperativo: orden.estadoOperativo,
        canceladoEn: orden.canceladoEn,
      },
    });
  } catch (error) {
    console.error("Error al cancelar pedido en caja:", error);
    res.status(500).json({ mensaje: "Error al cancelar el pedido" });
  }
};

// --- PANEL DE COCINA (recibe únicamente comandas aceptadas por caja) ---
export const listarPedidosCocina = async (req, res) => {
  try {
    const ordenes = await Orden.find({
      estadoOperativo: { $in: ["aceptado_caja", "en_preparacion", "listo"] },
    })
      .select("numeroMesa items.nombre items.cantidad estadoOperativo createdAt tomadoPorCajaEn listoEn")
      .sort({ tomadoPorCajaEn: 1, createdAt: 1 })
      .limit(50);

    res.status(200).json(ordenes);
  } catch (error) {
    console.error("Error al listar comandas de cocina:", error);
    res.status(500).json({ mensaje: "Error al obtener las comandas de cocina" });
  }
};

export const actualizarEstadoCocina = async (req, res) => {
  try {
    const { estadoOperativo } = req.body;
    const permitidos = ["en_preparacion", "listo"];
    if (!permitidos.includes(estadoOperativo)) {
      return res.status(400).json({ mensaje: "Estado de cocina no válido" });
    }

    const orden = await Orden.findById(req.params.id);
    if (!orden) return res.status(404).json({ mensaje: "Comanda no encontrada" });

    if (!["aceptado_caja", "en_preparacion"].includes(orden.estadoOperativo)) {
      return res.status(400).json({
        mensaje: "Esta comanda no puede cambiar de estado en cocina",
      });
    }

    orden.estadoOperativo = estadoOperativo;
    if (estadoOperativo === "listo") {
      orden.listoEn = new Date();
    }
    await orden.save();

    res.status(200).json({
      mensaje:
        estadoOperativo === "listo"
          ? `Comanda de Mesa #${orden.numeroMesa} marcada como LISTA`
          : `Comanda de Mesa #${orden.numeroMesa} en preparación`,
      orden: {
        _id: orden._id,
        numeroMesa: orden.numeroMesa,
        estadoOperativo: orden.estadoOperativo,
        listoEn: orden.listoEn,
      },
    });
  } catch (error) {
    console.error("Error al actualizar estado en cocina:", error);
    res.status(500).json({ mensaje: "Error al actualizar la comanda" });
  }
};
