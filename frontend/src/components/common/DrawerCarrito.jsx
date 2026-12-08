import { Link } from "react-router-dom";
import { Minus, Plus, RefreshCw, ShoppingBag, Trash2, X } from "lucide-react";
import { usePedido } from "../../context/PedidoContext";
import { formatearMoneda } from "../../helpers/validaciones";

// US 004: Drawer siempre accesible sobre US 003 para revisar, modificar y concluir el pedido
const DrawerCarrito = ({ usuarioLogueado }) => {
  const {
    carrito,
    drawerAbierto,
    setDrawerAbierto,
    agregarItem,
    restarItem,
    quitarItem,
    confirmarPedido,
    comenzarNuevoPedido,
  } = usePedido();

  if (usuarioLogueado?.rol !== "cliente" || !drawerAbierto) return null;

  const pedidoRealizado = carrito.estadoPedido === "Pedido realizado";

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Resumen del carrito"
    >
      <div className="w-full max-w-md bg-white h-full flex flex-col shadow-2xl">
        <div className="px-5 py-4 bg-[#1C1917] text-white flex items-center justify-between">
          <div>
            <h2 className="font-bold text-lg flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-[#FB923C]" aria-hidden="true" />
              Mi Pedido
            </h2>
            <p className="text-xs text-[#D6D3D1]">
              {carrito.numeroMesa ? `Mesa #${carrito.numeroMesa}` : "Sin mesa asignada"} · Estado:{" "}
              <span className="font-semibold text-[#FB923C]">{carrito.estadoPedido}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={() => setDrawerAbierto(false)}
            className="p-2 rounded-lg hover:bg-[#292524] text-[#E7E5E4] cursor-pointer"
            aria-label="Cerrar carrito"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#FAF7F2]">
          {pedidoRealizado && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm">
              <p className="font-semibold">¡Tu pedido ya fue registrado!</p>
              <p className="text-xs mt-1">
                No podés modificar ítems mientras hay un pedido realizado. Si deseás pedir algo más,
                presioná <strong>Nuevo pedido</strong>.
              </p>
            </div>
          )}

          {carrito.items.length === 0 ? (
            <div className="text-center py-12 px-4">
              <ShoppingBag className="w-12 h-12 mx-auto text-[#A8A29E] mb-3" aria-hidden="true" />
              <p className="font-semibold text-[#1C1917]">Tu pedido está vacío</p>
              <p className="text-sm text-[#57534E] mt-1">
                Explorá la carta y agregá tus platos favoritos.
              </p>
            </div>
          ) : (
            carrito.items.map((item) => (
              <article
                key={item.producto._id}
                className="bg-white rounded-xl p-3 border border-[#E7E5E4] flex gap-3 items-center shadow-2xs"
              >
                <img
                  src={item.producto.imagen}
                  alt={item.producto.nombre}
                  className="w-16 h-16 rounded-lg object-cover shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-sm text-[#1C1917] truncate">
                    {item.producto.nombre}
                  </h3>
                  <p className="text-xs text-[#57534E]">
                    {formatearMoneda(item.producto.precio)} c/u
                  </p>
                  <p className="text-sm font-bold text-[#C2410C] mt-0.5">
                    {formatearMoneda(item.subtotal)}
                  </p>
                </div>

                {!pedidoRealizado ? (
                  <div className="flex flex-col items-end gap-1.5">
                    <div className="flex items-center gap-1 border border-[#E7E5E4] rounded-lg bg-[#FAF7F2]">
                      <button
                        type="button"
                        onClick={() => restarItem(item.producto._id)}
                        className="p-1.5 hover:bg-[#E7E5E4] rounded-l-lg cursor-pointer"
                        aria-label={`Restar una unidad de ${item.producto.nombre}`}
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="px-2 text-sm font-bold">{item.cantidad}</span>
                      <button
                        type="button"
                        onClick={() => agregarItem(item.producto._id, 1)}
                        className="p-1.5 hover:bg-[#E7E5E4] rounded-r-lg cursor-pointer"
                        aria-label={`Sumar una unidad de ${item.producto.nombre}`}
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => quitarItem(item.producto._id)}
                      className="text-xs text-red-700 hover:underline inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" aria-hidden="true" />
                      Quitar
                    </button>
                  </div>
                ) : (
                  <span className="px-2.5 py-1 rounded-full bg-[#FAF7F2] border text-xs font-bold">
                    x{item.cantidad}
                  </span>
                )}
              </article>
            ))
          )}
        </div>

        <div className="p-4 bg-white border-t border-[#E7E5E4] space-y-3">
          <div className="flex items-center justify-between text-base font-bold text-[#1C1917]">
            <span>Total del pedido</span>
            <span className="text-xl text-[#C2410C]">{formatearMoneda(carrito.total)}</span>
          </div>

          {!pedidoRealizado ? (
            <div className="space-y-2">
              <button
                type="button"
                disabled={carrito.items.length === 0}
                onClick={() => confirmarPedido("mesa")}
                className="w-full py-3 rounded-xl font-semibold text-white bg-[#C2410C] hover:bg-[#9A3412] disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                Concluir pedido en mesa
              </button>
              <Link
                to="/pedido"
                onClick={() => setDrawerAbierto(false)}
                className="block w-full text-center py-2.5 rounded-xl font-semibold text-sm border border-[#1C1917] text-[#1C1917] hover:bg-[#FAF7F2] transition-colors"
              >
                Ver detalle / Pagar con Mercado Pago
              </Link>
            </div>
          ) : (
            <button
              type="button"
              onClick={comenzarNuevoPedido}
              className="w-full py-3 rounded-xl font-semibold text-white bg-[#C2410C] hover:bg-[#9A3412] inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" aria-hidden="true" />
              Nuevo pedido
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default DrawerCarrito;
