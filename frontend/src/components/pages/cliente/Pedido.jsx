import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  Minus,
  Plus,
  RefreshCw,
  ShoppingBag,
  Trash2,
} from "lucide-react";
import { usePedido } from "../../../context/PedidoContext";
import { formatearMoneda } from "../../../helpers/validaciones";
import Spinner from "../../common/Spinner";

const Pedido = () => {
  const {
    carrito,
    cargandoCarrito,
    agregarItem,
    restarItem,
    quitarItem,
    confirmarPedido,
    comenzarNuevoPedido,
  } = usePedido();
  const [procesando, setProcesando] = useState(false);

  const pedidoRealizado = carrito.estadoPedido === "Pedido realizado";

  const manejarConfirmacion = async (metodoPago) => {
    setProcesando(true);
    try {
      await confirmarPedido(metodoPago);
    } finally {
      setProcesando(false);
    }
  };

  if (cargandoCarrito) return <Spinner mensaje="Cargando tu pedido..." />;

  return (
    <section className="py-6 space-y-6 max-w-3xl mx-auto">
      <div className="flex items-center justify-between gap-3">
        <div>
          <Link
            to="/menu"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#C2410C] hover:underline mb-1"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            Volver a la carta
          </Link>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1C1917]">Resumen de tu Pedido</h1>
        </div>
        {carrito.numeroMesa && (
          <span className="px-3.5 py-1.5 rounded-xl bg-[#1C1917] text-white font-bold text-sm">
            Mesa #{carrito.numeroMesa}
          </span>
        )}
      </div>

      {pedidoRealizado && (
        <div className="p-5 rounded-2xl bg-emerald-50 border border-emerald-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-6 h-6 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <h2 className="font-bold text-emerald-900">Estado: Pedido realizado</h2>
              <p className="text-sm text-emerald-800 mt-0.5">
                Tu pedido ya fue enviado a cocina. Para realizar otro consumo en la Mesa #
                {carrito.numeroMesa}, presioná <strong>Nuevo pedido</strong>.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={comenzarNuevoPedido}
            className="shrink-0 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-semibold text-sm bg-[#C2410C] hover:bg-[#9A3412] text-white cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" aria-hidden="true" />
            Nuevo pedido
          </button>
        </div>
      )}

      {carrito.items.length === 0 ? (
        <div className="bg-white rounded-2xl p-10 text-center border border-[#E7E5E4] space-y-4">
          <ShoppingBag className="w-14 h-14 mx-auto text-[#A8A29E]" aria-hidden="true" />
          <h2 className="text-xl font-bold text-[#1C1917]">Todavía no agregaste productos</h2>
          <p className="text-sm text-[#57534E]">
            Volvé a la carta digital para elegir tus platos y bebidas.
          </p>
          <Link
            to="/menu"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-semibold bg-[#C2410C] hover:bg-[#9A3412] text-white"
          >
            Explorar carta
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-[#E7E5E4] divide-y divide-[#E7E5E4] overflow-hidden">
            {carrito.items.map((item) => (
              <article
                key={item.producto._id}
                className="p-4 flex flex-col sm:flex-row sm:items-center gap-4"
              >
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <img
                    src={item.producto.imagen}
                    alt={item.producto.nombre}
                    className="w-16 h-16 rounded-xl object-cover shrink-0"
                  />
                  <div className="min-w-0">
                    <h2 className="font-bold text-[#1C1917] truncate">{item.producto.nombre}</h2>
                    <p className="text-xs text-[#57534E]">
                      Unitario: {formatearMoneda(item.producto.precio)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-4">
                  {!pedidoRealizado ? (
                    <div className="flex items-center gap-2">
                      <div className="flex items-center border border-[#D6D3D1] rounded-xl bg-[#FAF7F2]">
                        <button
                          type="button"
                          onClick={() => restarItem(item.producto._id)}
                          className="p-2 hover:bg-[#E7E5E4] rounded-l-xl cursor-pointer"
                          aria-label={`Eliminar una unidad de ${item.producto.nombre}`}
                        >
                          <Minus className="w-4 h-4" />
                        </button>
                        <span className="px-3 text-sm font-bold">{item.cantidad}</span>
                        <button
                          type="button"
                          onClick={() => agregarItem(item.producto._id, 1)}
                          className="p-2 hover:bg-[#E7E5E4] rounded-r-xl cursor-pointer"
                          aria-label={`Agregar una unidad de ${item.producto.nombre}`}
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => quitarItem(item.producto._id)}
                        className="p-2 text-red-700 hover:bg-red-50 rounded-xl cursor-pointer"
                        aria-label={`Quitar ${item.producto.nombre} del pedido`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <span className="px-3 py-1 rounded-full bg-[#FAF7F2] border text-xs font-bold">
                      Cantidad: {item.cantidad}
                    </span>
                  )}

                  <p className="font-extrabold text-base text-[#C2410C] min-w-[90px] text-right">
                    {formatearMoneda(item.subtotal)}
                  </p>
                </div>
              </article>
            ))}
          </div>

          {/* Totales y botones de confirmación */}
          <div className="bg-white rounded-2xl p-6 border border-[#E7E5E4] space-y-4">
            <div className="flex items-center justify-between text-lg font-extrabold text-[#1C1917]">
              <span>Total del pedido ({carrito.cantidadTotal} ítems)</span>
              <span className="text-2xl text-[#C2410C]">{formatearMoneda(carrito.total)}</span>
            </div>

            {!pedidoRealizado && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <button
                  type="button"
                  disabled={procesando}
                  onClick={() => manejarConfirmacion("mesa")}
                  className="py-3.5 px-4 rounded-xl font-semibold text-white bg-[#C2410C] hover:bg-[#9A3412] disabled:opacity-60 transition-colors cursor-pointer"
                >
                  {procesando ? "Procesando..." : "Concluir pedido (pagar en mesa)"}
                </button>

                <button
                  type="button"
                  disabled={procesando}
                  onClick={() => manejarConfirmacion("mercadopago")}
                  className="inline-flex items-center justify-center gap-2 py-3.5 px-4 rounded-xl font-semibold text-white bg-[#009EE3] hover:bg-[#007EB5] disabled:opacity-60 transition-colors cursor-pointer"
                >
                  <CreditCard className="w-4 h-4" aria-hidden="true" />
                  Pagar con Mercado Pago
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
};

export default Pedido;
