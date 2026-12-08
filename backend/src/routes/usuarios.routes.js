import { Router } from "express";
import {
  actualizarPerfil,
  borrarUsuario,
  listarUsuarios,
  login,
  logout,
  obtenerPerfil,
  registrarUsuario,
  solicitarNuevoCodigo,
  verificarRegistro,
} from "../controllers/usuarios.controllers.js";
import { autenticador, esAdmin } from "../middleware/autenticador.js";
import {
  reglasActualizarPerfil,
  reglasLogin,
  reglasReenviarCodigo,
  reglasRegistro,
  reglasVerificar,
} from "../middleware/validarUsuario.js";
import { validarID } from "../middleware/validarProducto.js";

const router = Router();

router.post("/registro", reglasRegistro, registrarUsuario);
router.post("/verificar", reglasVerificar, verificarRegistro);
router.post("/reenviar-codigo", reglasReenviarCodigo, solicitarNuevoCodigo);
router.post("/login", reglasLogin, login);
router.post("/logout", logout);

router
  .route("/perfil")
  .get(autenticador, obtenerPerfil)
  .put([autenticador, reglasActualizarPerfil], actualizarPerfil);

router.get("/", [autenticador, esAdmin], listarUsuarios);
router.delete("/:id", [autenticador, esAdmin, validarID], borrarUsuario);

export default router;
