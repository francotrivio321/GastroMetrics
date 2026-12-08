import { useCallback, useEffect, useState } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { obtenerPerfil } from "./helpers/queries";
import { obtenerRutaPorRol } from "./helpers/validaciones";
import { PedidoProvider } from "./context/PedidoContext";
import Menu from "./components/common/Menu";
import Footer from "./components/common/Footer";
import BarraClienteFija from "./components/common/BarraClienteFija";
import DrawerCarrito from "./components/common/DrawerCarrito";
import Spinner from "./components/common/Spinner";
import ProtectorAdmin from "./components/routes/ProtectorAdmin";
import ProtectorCliente from "./components/routes/ProtectorCliente";
import ProtectorCaja from "./components/routes/ProtectorCaja";
import ProtectorCocina from "./components/routes/ProtectorCocina";
import Inicio from "./components/pages/Inicio";
import Contacto from "./components/pages/Contacto";
import AcercaDe from "./components/pages/AcercaDe";
import Login from "./components/pages/Login";
import Registro from "./components/pages/Registro";
import VerificarCuenta from "./components/pages/VerificarCuenta";
import Error404 from "./components/pages/Error404";
import MenuCliente from "./components/pages/cliente/MenuCliente";
import Pedido from "./components/pages/cliente/Pedido";
import ResultadoPago from "./components/pages/cliente/ResultadoPago";
import Cuenta from "./components/pages/cliente/Cuenta";
import PanelCaja from "./components/pages/caja/PanelCaja";
import PanelCocina from "./components/pages/cocina/PanelCocina";
import Administrador from "./components/pages/admin/Administrador";
import FormularioProducto from "./components/pages/admin/FormularioProducto";
import EstadisticasAdmin from "./components/pages/admin/EstadisticasAdmin";
import ClientesAdmin from "./components/pages/admin/ClientesAdmin";

function App() {
  const [usuarioLogueado, setUsuarioLogueado] = useState(null);
  const [cargandoSesion, setCargandoSesion] = useState(true);

  const verificarSesion = useCallback(async () => {
    try {
      const res = await obtenerPerfil();
      if (res.status === 200) {
        setUsuarioLogueado(await res.json());
      } else {
        setUsuarioLogueado(null);
      }
    } catch {
      setUsuarioLogueado(null);
    } finally {
      setCargandoSesion(false);
    }
  }, []);

  useEffect(() => {
    verificarSesion();
  }, [verificarSesion]);

  if (cargandoSesion) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FAF7F2]">
        <Spinner mensaje="Iniciando RestoMetrics..." />
      </div>
    );
  }

  return (
    <BrowserRouter>
      <PedidoProvider usuarioLogueado={usuarioLogueado} refrescarUsuario={verificarSesion}>
        <div className="min-h-screen flex flex-col bg-[#FAF7F2] text-[#1C1917]">
          <Menu usuarioLogueado={usuarioLogueado} setUsuarioLogueado={setUsuarioLogueado} />
          <BarraClienteFija usuarioLogueado={usuarioLogueado} />
          <DrawerCarrito usuarioLogueado={usuarioLogueado} />

          <main className="flex-1 w-full max-w-6xl mx-auto px-4">
            <Routes>
              {/* US 001: Páginas informativas públicas */}
              <Route path="/" element={<Inicio usuarioLogueado={usuarioLogueado} />} />
              <Route path="/contacto" element={<Contacto />} />
              <Route path="/acerca-de" element={<AcercaDe />} />

              {/* US 002: Login, Registro y Verificación */}
              <Route
                path="/login"
                element={
                  usuarioLogueado ? (
                    <Navigate to={obtenerRutaPorRol(usuarioLogueado.rol)} replace />
                  ) : (
                    <Login setUsuarioLogueado={setUsuarioLogueado} />
                  )
                }
              />
              <Route
                path="/registro"
                element={
                  usuarioLogueado ? (
                    <Navigate to={obtenerRutaPorRol(usuarioLogueado.rol)} replace />
                  ) : (
                    <Registro />
                  )
                }
              />
              <Route path="/verificar-cuenta" element={<VerificarCuenta />} />

              {/* US 003, US 004, US 005: Rutas protegidas exclusivas de Cliente */}
              <Route element={<ProtectorCliente usuarioLogueado={usuarioLogueado} />}>
                <Route path="/menu" element={<MenuCliente usuarioLogueado={usuarioLogueado} />} />
                <Route path="/pedido" element={<Pedido />} />
                <Route path="/pago/exito" element={<ResultadoPago estado="exito" />} />
                <Route path="/pago/pendiente" element={<ResultadoPago estado="pendiente" />} />
                <Route path="/pago/fallo" element={<ResultadoPago estado="fallo" />} />
                <Route
                  path="/cuenta"
                  element={
                    <Cuenta
                      usuarioLogueado={usuarioLogueado}
                      setUsuarioLogueado={setUsuarioLogueado}
                    />
                  }
                />
              </Route>

              {/* Panel exclusivo de Caja */}
              <Route element={<ProtectorCaja usuarioLogueado={usuarioLogueado} />}>
                <Route path="/caja" element={<PanelCaja />} />
              </Route>

              {/* Panel exclusivo de Cocina */}
              <Route element={<ProtectorCocina usuarioLogueado={usuarioLogueado} />}>
                <Route path="/cocina" element={<PanelCocina />} />
              </Route>

              {/* US 006: Rutas protegidas exclusivas de Administrador */}
              <Route path="/administrador" element={<ProtectorAdmin usuarioLogueado={usuarioLogueado} />}>
                <Route index element={<Administrador />} />
                <Route path="crear" element={<FormularioProducto modo="crear" />} />
                <Route path="editar/:id" element={<FormularioProducto modo="editar" />} />
                <Route path="estadisticas" element={<EstadisticasAdmin />} />
                <Route path="clientes" element={<ClientesAdmin />} />
              </Route>

              {/* Todas las URLs no mapeadas */}
              <Route path="*" element={<Error404 />} />
            </Routes>
          </main>

          <Footer usuarioLogueado={usuarioLogueado} />
        </div>
      </PedidoProvider>
    </BrowserRouter>
  );
}

export default App;
