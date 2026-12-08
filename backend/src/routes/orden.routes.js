import { Router } from "express";
import {
  aceptarPedidoCaja,
  actualizarEstadoCocina,
  cancelarPedidoCaja,
  crearOrden,
  listarPedidosCaja,
  listarPedidosCocina,
  misPedidos,
  recibirWebhookMP,
} from "../controllers/orden.controllers.js";
import { autenticador, esCaja, esCliente, esCocina } from "../middleware/autenticador.js";
import { validarID } from "../middleware/validarProducto.js";

const router = Router();

// Cliente
router.post("/", [autenticador, esCliente], crearOrden);
router.get("/mis-pedidos", [autenticador, esCliente], misPedidos);
router.post("/webhook", recibirWebhookMP);

// Caja (solo ver pedidos no sensibles y aceptar o cancelar)
router.get("/caja", [autenticador, esCaja], listarPedidosCaja);
router.patch("/:id/aceptar", [autenticador, esCaja, validarID], aceptarPedidoCaja);
router.patch("/:id/cancelar", [autenticador, esCaja, validarID], cancelarPedidoCaja);

// Cocina (solo comandas aceptadas por caja)
router.get("/cocina", [autenticador, esCocina], listarPedidosCocina);
router.patch("/:id/estado-cocina", [autenticador, esCocina, validarID], actualizarEstadoCocina);

export default router;
