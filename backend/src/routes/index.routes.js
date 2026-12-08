import { Router } from "express";
import productosRouter from "./productos.routes.js";
import usuariosRouter from "./usuarios.routes.js";
import carritoRouter from "./carrito.routes.js";
import ordenesRouter from "./orden.routes.js";
import estadisticasRouter from "./estadisticas.routes.js";
import contactoRouter from "./contacto.routes.js";

const router = Router();

router.use("/productos", productosRouter);
router.use("/usuarios", usuariosRouter);
router.use("/carrito", carritoRouter);
router.use("/ordenes", ordenesRouter);
router.use("/estadisticas", estadisticasRouter);
router.use("/contacto", contactoRouter);

export default router;
