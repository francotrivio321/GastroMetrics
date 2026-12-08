import { Navigate, Outlet } from "react-router-dom";
import { obtenerRutaPorRol } from "../../helpers/validaciones";

// Garantiza separación estricta de roles: solo el cliente accede a mesa/listado/pedido/cuenta
const ProtectorCliente = ({ usuarioLogueado }) => {
  if (!usuarioLogueado) {
    return <Navigate to="/login" replace />;
  }
  if (usuarioLogueado.rol !== "cliente") {
    return <Navigate to={obtenerRutaPorRol(usuarioLogueado.rol)} replace />;
  }
  return <Outlet />;
};

export default ProtectorCliente;
