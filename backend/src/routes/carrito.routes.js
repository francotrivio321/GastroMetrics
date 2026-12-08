import { Router } from "express";
import {
  agregarAlCarrito,
  asignarMesa,
  eliminarItemCarrito,
  iniciarNuevoPedido,
  obtenerCarrito,
  restarUnidadCarrito,
  vaciarCarrito,
} from "../controllers/carrito.controllers.js";
import { autenticador, esCliente } from "../middleware/autenticador.js";
import {
  reglasAgregarCarrito,
  reglasNumeroMesa,
  validarProductoIdParam,
} from "../middleware/validarCarrito.js";

const router = Router();

router.use(autenticador, esCliente);

router.route("/").get(obtenerCarrito).post(reglasAgregarCarrito, agregarAlCarrito).delete(vaciarCarrito);
router.put("/mesa", reglasNumeroMesa, asignarMesa);
router.post("/nuevo-pedido", iniciarNuevoPedido);
router.patch("/:productoId/restar", validarProductoIdParam, restarUnidadCarrito);
router.delete("/:productoId", validarProductoIdParam, eliminarItemCarrito);

export default router;
