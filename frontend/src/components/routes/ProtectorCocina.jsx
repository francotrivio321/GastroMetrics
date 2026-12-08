import { Navigate, Outlet } from "react-router-dom";
import { obtenerRutaPorRol } from "../../helpers/validaciones";

const ProtectorCocina = ({ usuarioLogueado }) => {
  if (!usuarioLogueado) {
    return <Navigate to="/login" replace />;
  }
  if (usuarioLogueado.rol !== "cocina") {
    return <Navigate to={obtenerRutaPorRol(usuarioLogueado.rol)} replace />;
  }
  return <Outlet />;
};

export default ProtectorCocina;
