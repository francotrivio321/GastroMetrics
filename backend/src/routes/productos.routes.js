import { Router } from "express";
import {
  borrarProducto,
  cambiarDisponibilidad,
  crearProducto,
  editarProducto,
  listarProductos,
  productoPorId,
} from "../controllers/productos.controllers.js";
import { reglasProducto, validarID } from "../middleware/validarProducto.js";
import { manejarErroresMulter, subirImagen } from "../middleware/multer.js";
import { autenticador, esAdmin } from "../middleware/autenticador.js";

const router = Router();

// ORDEN CRÍTICO: 1) Auth/Rol -> 2) Multer (parsea form-data) -> 3) Errores Multer -> 4) express-validator
router
  .route("/")
  .get(listarProductos)
  .post([autenticador, esAdmin, subirImagen, manejarErroresMulter, reglasProducto], crearProducto);

router
  .route("/:id")
  .get(validarID, productoPorId)
  .put(
    [autenticador, esAdmin, validarID, subirImagen, manejarErroresMulter, reglasProducto],
    editarProducto
  )
  .delete([autenticador, esAdmin, validarID], borrarProducto);

router.patch("/:id/disponibilidad", [autenticador, esAdmin, validarID], cambiarDisponibilidad);

export default router;
