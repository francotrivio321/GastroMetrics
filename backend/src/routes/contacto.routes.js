import { Router } from "express";
import { enviarConsultaContacto } from "../controllers/contacto.controllers.js";
import { reglasContacto } from "../middleware/validarContacto.js";

const router = Router();

router.post("/", reglasContacto, enviarConsultaContacto);

export default router;
