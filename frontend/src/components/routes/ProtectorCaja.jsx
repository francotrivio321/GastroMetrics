import { Navigate, Outlet } from "react-router-dom";
import { obtenerRutaPorRol } from "../../helpers/validaciones";

const ProtectorCaja = ({ usuarioLogueado }) => {
  if (!usuarioLogueado) {
    return <Navigate to="/login" replace />;
  }
  if (usuarioLogueado.rol !== "caja") {
    return <Navigate to={obtenerRutaPorRol(usuarioLogueado.rol)} replace />;
  }
  return <Outlet />;
};

export default ProtectorCaja;
