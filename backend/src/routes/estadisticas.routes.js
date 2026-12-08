import { Router } from "express";
import { obtenerEstadisticas } from "../controllers/estadisticas.controllers.js";
import { autenticador, esAdmin } from "../middleware/autenticador.js";

const router = Router();

router.get("/", [autenticador, esAdmin], obtenerEstadisticas);

export default router;
