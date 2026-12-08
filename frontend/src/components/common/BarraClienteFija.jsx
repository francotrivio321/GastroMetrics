import { Link } from "react-router-dom";
import { CheckCircle2, Clock, RefreshCw, ShoppingBag, User, Utensils } from "lucide-react";
import { usePedido } from "../../context/PedidoContext";
import { formatearMoneda } from "../../helpers/validaciones";

// Barra siempre accesible para el cliente (Mobile-First): muestra Nº Mesa, Estado, Carrito y Cuenta
const BarraClienteFija = ({ usuarioLogueado }) => {
  const { carrito, setDrawerAbierto, comenzarNuevoPedido } = usePedido();

  if (usuarioLogueado?.rol !== "cliente") return null;

  const pedidoRealizado = carrito.estadoPedido === "Pedido realizado";

  return (
    <>
      {/* Sub-barra sticky superior con Nº de Mesa y Estado del pedido */}
      <div className="sticky top-16 z-30 bg-white/95 backdrop-blur border-b border-[#E7E5E4] shadow-xs">
        <div className="max-w-6xl mx-auto px-4 py-2 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
          <div className="flex items-center flex-wrap gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-semibold bg-[#1C1917] text-white">
              <Utensils className="w-3.5 h-3.5 text-[#FB923C]" aria-hidden="true" />
              {carrito.numeroMesa ? `Mesa #${carrito.numeroMesa}` : "Sin mesa"}
            </span>

            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-semibold ${
                pedidoRealizado
                  ? "bg-emerald-100 text-emerald-800 border border-emerald-200"
                  : "bg-amber-100 text-amber-800 border border-amber-200"
              }`}
            >
              {pedidoRealizado ? (
                <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <Clock className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              {carrito.estadoPedido}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {/* US 003: visible SOLO tras haber registrado un pedido */}
            {pedidoRealizado && (
              <button
                type="button"
                onClick={comenzarNuevoPedido}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-semibold bg-[#C2410C] hover:bg-[#9A3412] text-white transition-colors cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                Nuevo pedido
              </button>
            )}

            <button
              type="button"
              onClick={() => setDrawerAbierto(true)}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-semibold border border-[#D6D3D1] hover:bg-[#FAF7F2] text-[#1C1917] cursor-pointer"
            >
              <ShoppingBag className="w-3.5 h-3.5 text-[#C2410C]" aria-hidden="true" />
              {carrito.cantidadTotal} ítems · {formatearMoneda(carrito.total)}
            </button>
          </div>
        </div>
      </div>

      {/* Barra inferior fija en Mobile para navegar sin volver arriba */}
      <nav
        className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-[#1C1917] text-white border-t border-[#292524] grid grid-cols-3 h-16 shadow-lg"
        aria-label="Accesos rápidos de cliente"
      >
        <Link
          to="/menu"
          className="flex flex-col items-center justify-center gap-0.5 text-xs font-medium text-[#E7E5E4] hover:text-[#FB923C]"
        >
          <Utensils className="w-5 h-5" aria-hidden="true" />
          <span>Carta</span>
        </Link>

        <button
          type="button"
          onClick={() => setDrawerAbierto(true)}
          className="flex flex-col items-center justify-center gap-0.5 text-xs font-semibold text-[#FB923C] relative"
        >
          <span className="relative">
            <ShoppingBag className="w-5 h-5" aria-hidden="true" />
            {carrito.cantidadTotal > 0 && (
              <span className="absolute -top-2 -right-3 px-1.5 py-0.2 rounded-full bg-[#C2410C] text-white text-[10px] font-bold">
                {carrito.cantidadTotal}
              </span>
            )}
          </span>
          <span>Pedido ({formatearMoneda(carrito.total)})</span>
        </button>

        <Link
          to="/cuenta"
          className="flex flex-col items-center justify-center gap-0.5 text-xs font-medium text-[#E7E5E4] hover:text-[#FB923C]"
        >
          <User className="w-5 h-5" aria-hidden="true" />
          <span>Cuenta</span>
        </Link>
      </nav>
    </>
  );
};

export default BarraClienteFija;
