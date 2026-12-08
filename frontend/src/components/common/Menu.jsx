import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  BarChart3,
  ChefHat,
  ClipboardList,
  LogIn,
  LogOut,
  Menu as MenuIcon,
  Receipt,
  ShoppingBag,
  User,
  Users,
  UtensilsCrossed,
  X,
} from "lucide-react";
import Swal from "sweetalert2";
import { BRAND } from "../../config/brand";
import { logoutUsuario } from "../../helpers/queries";
import { obtenerRutaPorRol } from "../../helpers/validaciones";
import { usePedido } from "../../context/PedidoContext";

const Menu = ({ usuarioLogueado, setUsuarioLogueado }) => {
  const [menuMovilAbierto, setMenuMovilAbierto] = useState(false);
  const navegacion = useNavigate();
  const { carrito, setDrawerAbierto, limpiarEstadoLocal } = usePedido();

  const esAdmin = usuarioLogueado?.rol === "admin";
  const esCliente = usuarioLogueado?.rol === "cliente";
  const esCaja = usuarioLogueado?.rol === "caja";
  const esCocina = usuarioLogueado?.rol === "cocina";
  const rutaLogo = usuarioLogueado ? obtenerRutaPorRol(usuarioLogueado.rol) : "/";

  const cerrarMenu = () => setMenuMovilAbierto(false);

  const manejarLogout = async () => {
    cerrarMenu();
    await logoutUsuario();
    limpiarEstadoLocal();
    setUsuarioLogueado(null);
    Swal.fire({
      toast: true,
      position: "top-end",
      icon: "info",
      title: "Sesión cerrada correctamente",
      showConfirmButton: false,
      timer: 1800,
    });
    navegacion("/");
  };

  const claseLink = ({ isActive }) =>
    `px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
      isActive
        ? "bg-[#C2410C] text-white"
        : "text-[#E7E5E4] hover:bg-[#292524] hover:text-white"
    }`;

  return (
    <header className="sticky top-0 z-40 bg-[#1C1917]/95 backdrop-blur border-b border-[#292524] text-[#FAF7F2] shadow-md">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-3">
        <Link
          to={rutaLogo}
          onClick={cerrarMenu}
          className="flex items-center gap-2.5 font-bold text-lg tracking-tight text-white shrink-0"
        >
          <span className="w-9 h-9 rounded-xl bg-[#C2410C] flex items-center justify-center shadow">
            <UtensilsCrossed className="w-5 h-5 text-white" aria-hidden="true" />
          </span>
          <span>{BRAND.nombre}</span>
        </Link>

        {/* Navegación Desktop */}
        <nav className="hidden md:flex items-center gap-1" aria-label="Navegación principal">
          {!usuarioLogueado && (
            <>
              <NavLink to="/" end className={claseLink}>
                Inicio
              </NavLink>
              <NavLink to="/acerca-de" className={claseLink}>
                Acerca de
              </NavLink>
              <NavLink to="/contacto" className={claseLink}>
                Contacto
              </NavLink>
              <Link
                to="/login"
                className="ml-2 inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold bg-[#C2410C] hover:bg-[#9A3412] text-white transition-colors"
              >
                <LogIn className="w-4 h-4" aria-hidden="true" />
                Iniciar sesión
              </Link>
            </>
          )}

          {esCliente && (
            <>
              <NavLink to="/menu" className={claseLink}>
                Carta
              </NavLink>
              <NavLink to="/pedido" className={claseLink}>
                Mi Pedido
              </NavLink>
              <NavLink to="/cuenta" className={claseLink}>
                Cuenta
              </NavLink>
              <button
                type="button"
                onClick={() => setDrawerAbierto(true)}
                className="ml-2 relative inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-semibold bg-[#C2410C] hover:bg-[#9A3412] text-white transition-colors cursor-pointer"
                aria-label="Abrir carrito"
              >
                <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                <span>Carrito</span>
                {carrito.cantidadTotal > 0 && (
                  <span className="px-1.5 py-0.5 text-xs font-bold rounded-full bg-white text-[#C2410C]">
                    {carrito.cantidadTotal}
                  </span>
                )}
              </button>
            </>
          )}

          {esCaja && (
            <>
              <NavLink to="/caja" className={claseLink}>
                <span className="inline-flex items-center gap-1.5">
                  <Receipt className="w-4 h-4" aria-hidden="true" />
                  Panel de Caja
                </span>
              </NavLink>
              <button
                type="button"
                onClick={manejarLogout}
                className="ml-2 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-semibold bg-red-700 hover:bg-red-800 text-white transition-colors cursor-pointer"
              >
                <LogOut className="w-4 h-4" aria-hidden="true" />
                Cerrar sesión
              </button>
            </>
          )}

          {esCocina && (
            <>
              <NavLink to="/cocina" className={claseLink}>
                <span className="inline-flex items-center gap-1.5">
                  <ChefHat className="w-4 h-4" aria-hidden="true" />
                  Panel de Cocina
                </span>
              </NavLink>
              <button
                type="button"
                onClick={manejarLogout}
                className="ml-2 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-semibold bg-red-700 hover:bg-red-800 text-white transition-colors cursor-pointer"
              >
                <LogOut className="w-4 h-4" aria-hidden="true" />
                Cerrar sesión
              </button>
            </>
          )}

          {esAdmin && (
            <>
              <NavLink to="/administrador" end className={claseLink}>
                <span className="inline-flex items-center gap-1.5">
                  <ClipboardList className="w-4 h-4" aria-hidden="true" />
                  Productos
                </span>
              </NavLink>
              <NavLink to="/administrador/estadisticas" className={claseLink}>
                <span className="inline-flex items-center gap-1.5">
                  <BarChart3 className="w-4 h-4" aria-hidden="true" />
                  Estadísticas
                </span>
              </NavLink>
              <NavLink to="/administrador/clientes" className={claseLink}>
                <span className="inline-flex items-center gap-1.5">
                  <Users className="w-4 h-4" aria-hidden="true" />
                  Clientes
                </span>
              </NavLink>
              <button
                type="button"
                onClick={manejarLogout}
                className="ml-2 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-semibold bg-red-700 hover:bg-red-800 text-white transition-colors cursor-pointer"
              >
                <LogOut className="w-4 h-4" aria-hidden="true" />
                Cerrar sesión
              </button>
            </>
          )}
        </nav>

        {/* Acciones rápidas Mobile */}
        <div className="flex md:hidden items-center gap-2">
          {esCliente && (
            <button
              type="button"
              onClick={() => setDrawerAbierto(true)}
              className="relative inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#C2410C] text-white text-sm font-semibold"
              aria-label="Ver carrito"
            >
              <ShoppingBag className="w-4 h-4" aria-hidden="true" />
              <span>{carrito.cantidadTotal}</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setMenuMovilAbierto((prev) => !prev)}
            className="p-2 rounded-lg text-[#FAF7F2] hover:bg-[#292524]"
            aria-label={menuMovilAbierto ? "Cerrar menú" : "Abrir menú"}
            aria-expanded={menuMovilAbierto}
          >
            {menuMovilAbierto ? <X className="w-6 h-6" /> : <MenuIcon className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Menú colapsable Mobile */}
      {menuMovilAbierto && (
        <nav
          className="md:hidden border-t border-[#292524] bg-[#1C1917] px-4 py-3 flex flex-col gap-1.5"
          aria-label="Navegación móvil"
        >
          {!usuarioLogueado && (
            <>
              <NavLink to="/" end onClick={cerrarMenu} className={claseLink}>
                Inicio
              </NavLink>
              <NavLink to="/acerca-de" onClick={cerrarMenu} className={claseLink}>
                Acerca de
              </NavLink>
              <NavLink to="/contacto" onClick={cerrarMenu} className={claseLink}>
                Contacto
              </NavLink>
              <Link
                to="/login"
                onClick={cerrarMenu}
                className="mt-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold bg-[#C2410C] text-white"
              >
                <LogIn className="w-4 h-4" aria-hidden="true" />
                Iniciar sesión
              </Link>
            </>
          )}

          {esCliente && (
            <>
              <NavLink to="/menu" onClick={cerrarMenu} className={claseLink}>
                Carta del Restaurante
              </NavLink>
              <NavLink to="/pedido" onClick={cerrarMenu} className={claseLink}>
                Ver Mi Pedido
              </NavLink>
              <NavLink to="/cuenta" onClick={cerrarMenu} className={claseLink}>
                <span className="inline-flex items-center gap-2">
                  <User className="w-4 h-4" aria-hidden="true" />
                  Mi Cuenta
                </span>
              </NavLink>
              <button
                type="button"
                onClick={manejarLogout}
                className="mt-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold bg-red-700 text-white"
              >
                <LogOut className="w-4 h-4" aria-hidden="true" />
                Cerrar sesión
              </button>
            </>
          )}

          {esCaja && (
            <>
              <NavLink to="/caja" onClick={cerrarMenu} className={claseLink}>
                Panel de Caja
              </NavLink>
              <button
                type="button"
                onClick={manejarLogout}
                className="mt-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold bg-red-700 text-white"
              >
                <LogOut className="w-4 h-4" aria-hidden="true" />
                Cerrar sesión
              </button>
            </>
          )}

          {esCocina && (
            <>
              <NavLink to="/cocina" onClick={cerrarMenu} className={claseLink}>
                Panel de Cocina
              </NavLink>
              <button
                type="button"
                onClick={manejarLogout}
                className="mt-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold bg-red-700 text-white"
              >
                <LogOut className="w-4 h-4" aria-hidden="true" />
                Cerrar sesión
              </button>
            </>
          )}

          {esAdmin && (
            <>
              <NavLink to="/administrador" end onClick={cerrarMenu} className={claseLink}>
                Gestión de Productos
              </NavLink>
              <NavLink to="/administrador/crear" onClick={cerrarMenu} className={claseLink}>
                Agregar Producto
              </NavLink>
              <NavLink to="/administrador/estadisticas" onClick={cerrarMenu} className={claseLink}>
                Estadísticas
              </NavLink>
              <NavLink to="/administrador/clientes" onClick={cerrarMenu} className={claseLink}>
                Gestión de Clientes
              </NavLink>
              <button
                type="button"
                onClick={manejarLogout}
                className="mt-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold bg-red-700 text-white"
              >
                <LogOut className="w-4 h-4" aria-hidden="true" />
                Cerrar sesión
              </button>
            </>
          )}
        </nav>
      )}
    </header>
  );
};

export default Menu;
