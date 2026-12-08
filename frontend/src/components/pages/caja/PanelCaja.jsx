import { useCallback, useEffect, useState } from "react";
import {
  CheckCircle2,
  Clock,
  CreditCard,
  Receipt,
  RefreshCw,
  Utensils,
  XCircle,
} from "lucide-react";
import Swal from "sweetalert2";
import {
  aceptarPedidoCaja,
  cancelarPedidoCaja,
  listarPedidosCaja,
} from "../../../helpers/queries";
import { formatearMoneda } from "../../../helpers/validaciones";
import Spinner from "../../common/Spinner";

// Panel de Caja: únicamente permite tomar/aceptar o cancelar pedidos de clientes.
// Sin acceso a datos delicados ni a gestión de productos.
const PanelCaja = () => {
  const [pedidos, setPedidos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [filtro, setFiltro] = useState("pendientes");
  const [procesandoId, setProcesandoId] = useState(null);

  const cargarPedidos = useCallback(async (silencioso = false) => {
    if (!silencioso) setCargando(true);
    try {
      const res = await listarPedidosCaja();
      if (res.status === 200) {
        const data = await res.json();
        setPedidos(Array.isArray(data) ? data : []);
      }
    } finally {
      if (!silencioso) setCargando(false);
    }
  }, []);

  useEffect(() => {
    cargarPedidos();
    const intervalo = setInterval(() => cargarPedidos(true), 5000);
    return () => clearInterval(intervalo);
  }, [cargarPedidos]);

  const manejarAceptar = async (pedido) => {
    setProcesandoId(pedido._id);
    try {
      const res = await aceptarPedidoCaja(pedido._id);
      const body = await res.json().catch(() => ({}));
      if (res.status === 200) {
        Swal.fire({
          toast: true,
          position: "top-end",
          icon: "success",
          title: body.mensaje || `Pedido de Mesa #${pedido.numeroMesa} enviado a cocina`,
          showConfirmButton: false,
          timer: 2200,
        });
        await cargarPedidos(true);
      } else {
        Swal.fire("Atención", body.mensaje || "No se pudo aceptar el pedido", "warning");
      }
    } finally {
      setProcesandoId(null);
    }
  };

  const manejarCancelar = async (pedido) => {
    const confirm = await Swal.fire({
      title: `¿Cancelar pedido de Mesa #${pedido.numeroMesa}?`,
      text: "El pedido será cancelado y NO se enviará a cocina.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Sí, cancelar pedido",
      cancelButtonText: "Volver",
      confirmButtonColor: "#B91C1C",
    });

    if (!confirm.isConfirmed) return;

    setProcesandoId(pedido._id);
    try {
      const res = await cancelarPedidoCaja(pedido._id);
      const body = await res.json().catch(() => ({}));
      if (res.status === 200) {
        Swal.fire({
          toast: true,
          position: "top-end",
          icon: "info",
          title: body.mensaje || "Pedido cancelado",
          showConfirmButton: false,
          timer: 2000,
        });
        await cargarPedidos(true);
      } else {
        Swal.fire("Error", body.mensaje || "No se pudo cancelar el pedido", "error");
      }
    } finally {
      setProcesandoId(null);
    }
  };

  const pendientes = pedidos.filter((p) => p.estadoOperativo === "pendiente_caja");
  const aceptados = pedidos.filter((p) =>
    ["aceptado_caja", "en_preparacion", "listo"].includes(p.estadoOperativo)
  );
  const cancelados = pedidos.filter((p) => p.estadoOperativo === "cancelado");

  const listaVisible =
    filtro === "pendientes" ? pendientes : filtro === "aceptados" ? aceptados : cancelados;

  const etiquetaEstado = (estado) => {
    switch (estado) {
      case "pendiente_caja":
        return { texto: "Pendiente en caja", clase: "bg-amber-100 text-amber-800" };
      case "aceptado_caja":
        return { texto: "Enviado a cocina", clase: "bg-emerald-100 text-emerald-800" };
      case "en_preparacion":
        return { texto: "En preparación", clase: "bg-blue-100 text-blue-800" };
      case "listo":
        return { texto: "Listo en cocina", clase: "bg-emerald-200 text-emerald-900" };
      case "cancelado":
        return { texto: "Cancelado", clase: "bg-red-100 text-red-800" };
      default:
        return { texto: estado, clase: "bg-stone-100 text-stone-800" };
    }
  };

  return (
    <section className="py-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-orange-100 text-[#C2410C] mb-2">
            <Receipt className="w-3.5 h-3.5" aria-hidden="true" />
            Módulo de Caja
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1C1917]">
            Control de Pedidos en Caja
          </h1>
          <p className="text-sm text-[#57534E] mt-1">
            Aceptá pedidos para enviarlos automáticamente a cocina o cancelalos antes de su
            preparación.
          </p>
        </div>

        <button
          type="button"
          onClick={() => cargarPedidos()}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-semibold text-sm border border-[#D6D3D1] bg-white hover:bg-[#FAF7F2] text-[#1C1917] cursor-pointer"
        >
          <RefreshCw className="w-4 h-4 text-[#C2410C]" aria-hidden="true" />
          Actualizar ahora
        </button>
      </div>

      {/* Pestañas de estado */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setFiltro("pendientes")}
          className={`px-4 py-2 rounded-xl text-sm font-bold transition-colors cursor-pointer ${
            filtro === "pendientes"
              ? "bg-[#C2410C] text-white"
              : "bg-white border border-[#E7E5E4] text-[#57534E] hover:bg-[#FAF7F2]"
          }`}
        >
          Pendientes por tomar ({pendientes.length})
        </button>
        <button
          type="button"
          onClick={() => setFiltro("aceptados")}
          className={`px-4 py-2 rounded-xl text-sm font-bold transition-colors cursor-pointer ${
            filtro === "aceptados"
              ? "bg-emerald-700 text-white"
              : "bg-white border border-[#E7E5E4] text-[#57534E] hover:bg-[#FAF7F2]"
          }`}
        >
          Aceptados / En cocina ({aceptados.length})
        </button>
        <button
          type="button"
          onClick={() => setFiltro("cancelados")}
          className={`px-4 py-2 rounded-xl text-sm font-bold transition-colors cursor-pointer ${
            filtro === "cancelados"
              ? "bg-red-700 text-white"
              : "bg-white border border-[#E7E5E4] text-[#57534E] hover:bg-[#FAF7F2]"
          }`}
        >
          Cancelados ({cancelados.length})
        </button>
      </div>

      {cargando ? (
        <Spinner mensaje="Cargando pedidos en caja..." />
      ) : listaVisible.length === 0 ? (
        <div className="bg-white rounded-2xl p-10 text-center border border-[#E7E5E4]">
          <Clock className="w-10 h-10 mx-auto text-[#A8A29E] mb-3" aria-hidden="true" />
          <p className="font-bold text-[#1C1917]">No hay pedidos en esta sección</p>
          <p className="text-sm text-[#57534E] mt-1">
            La pantalla se actualiza automáticamente cada 5 segundos cuando ingresan pedidos nuevos.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {listaVisible.map((pedido) => {
            const badge = etiquetaEstado(pedido.estadoOperativo);
            const esPendiente = pedido.estadoOperativo === "pendiente_caja";
            const ocupado = procesandoId === pedido._id;

            return (
              <article
                key={pedido._id}
                className="bg-white rounded-2xl border border-[#E7E5E4] shadow-xs flex flex-col overflow-hidden"
              >
                <div className="px-5 py-3.5 bg-[#1C1917] text-white flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Utensils className="w-4 h-4 text-[#FB923C]" aria-hidden="true" />
                    <h2 className="font-extrabold text-lg">Mesa #{pedido.numeroMesa}</h2>
                  </div>
                  <span className="text-xs text-[#D6D3D1]">
                    {new Date(pedido.createdAt).toLocaleTimeString("es-AR", {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                </div>

                <div className="p-5 flex-1 flex flex-col space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${badge.clase}`}>
                      {badge.texto}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#57534E]">
                      <CreditCard className="w-3.5 h-3.5" aria-hidden="true" />
                      {pedido.metodoPago === "mercadopago" ? "Mercado Pago" : "Pago en mesa"}
                    </span>
                  </div>

                  {/* Detalle escrito del pedido */}
                  <ul className="space-y-2 bg-[#FAF7F2] rounded-xl p-3.5 border border-[#E7E5E4]">
                    {pedido.items.map((item, idx) => (
                      <li
                        key={`${pedido._id}-${idx}`}
                        className="flex items-center justify-between gap-2 text-sm"
                      >
                        <span className="font-semibold text-[#1C1917]">
                          <span className="inline-block min-w-6 font-extrabold text-[#C2410C]">
                            {item.cantidad}x
                          </span>{" "}
                          {item.nombre}
                        </span>
                        <span className="text-xs font-semibold text-[#57534E] shrink-0">
                          {formatearMoneda(item.precioUnitario * item.cantidad)}
                        </span>
                      </li>
                    ))}
                  </ul>

                  <div className="flex items-center justify-between pt-2 border-t border-[#E7E5E4]">
                    <span className="text-xs font-bold uppercase text-[#78716C]">Total</span>
                    <span className="text-lg font-extrabold text-[#C2410C]">
                      {formatearMoneda(pedido.montoTotal)}
                    </span>
                  </div>

                  {esPendiente && (
                    <div className="grid grid-cols-2 gap-2.5 pt-1 mt-auto">
                      <button
                        type="button"
                        disabled={ocupado}
                        onClick={() => manejarAceptar(pedido)}
                        className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl font-bold text-xs sm:text-sm text-white bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 transition-colors cursor-pointer"
                      >
                        <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                        Tomar pedido
                      </button>
                      <button
                        type="button"
                        disabled={ocupado}
                        onClick={() => manejarCancelar(pedido)}
                        className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl font-bold text-xs sm:text-sm text-white bg-red-600 hover:bg-red-700 disabled:opacity-50 transition-colors cursor-pointer"
                      >
                        <XCircle className="w-4 h-4" aria-hidden="true" />
                        Cancelar
                      </button>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
};

export default PanelCaja;
