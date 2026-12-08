import { useCallback, useEffect, useState } from "react";
import { CheckCircle2, ChefHat, Clock, Flame, RefreshCw } from "lucide-react";
import Swal from "sweetalert2";
import {
  actualizarEstadoCocina,
  listarPedidosCocina,
} from "../../../helpers/queries";
import Spinner from "../../common/Spinner";

// Panel de Cocina: recibe únicamente las comandas escritas que fueron aceptadas por Caja
const PanelCocina = () => {
  const [comandas, setComandas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [filtro, setFiltro] = useState("activos");
  const [procesandoId, setProcesandoId] = useState(null);

  const cargarComandas = useCallback(async (silencioso = false) => {
    if (!silencioso) setCargando(true);
    try {
      const res = await listarPedidosCocina();
      if (res.status === 200) {
        const data = await res.json();
        setComandas(Array.isArray(data) ? data : []);
      }
    } finally {
      if (!silencioso) setCargando(false);
    }
  }, []);

  useEffect(() => {
    cargarComandas();
    const intervalo = setInterval(() => cargarComandas(true), 5000);
    return () => clearInterval(intervalo);
  }, [cargarComandas]);

  const cambiarEstado = async (comanda, nuevoEstado) => {
    setProcesandoId(comanda._id);
    try {
      const res = await actualizarEstadoCocina(comanda._id, nuevoEstado);
      const body = await res.json().catch(() => ({}));
      if (res.status === 200) {
        Swal.fire({
          toast: true,
          position: "top-end",
          icon: "success",
          title: body.mensaje || "Estado actualizado",
          showConfirmButton: false,
          timer: 1800,
        });
        await cargarComandas(true);
      } else {
        Swal.fire("Error", body.mensaje || "No se pudo actualizar la comanda", "error");
      }
    } finally {
      setProcesandoId(null);
    }
  };

  const activos = comandas.filter((c) =>
    ["aceptado_caja", "en_preparacion"].includes(c.estadoOperativo)
  );
  const listos = comandas.filter((c) => c.estadoOperativo === "listo");

  const listaVisible = filtro === "activos" ? activos : listos;

  return (
    <section className="py-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-orange-100 text-[#C2410C] mb-2">
            <ChefHat className="w-3.5 h-3.5" aria-hidden="true" />
            Módulo de Cocina
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1C1917]">
            Comandas de Cocina
          </h1>
          <p className="text-sm text-[#57534E] mt-1">
            Aquí llegan por escrito únicamente los pedidos ya aceptados por Caja para su
            elaboración.
          </p>
        </div>

        <button
          type="button"
          onClick={() => cargarComandas()}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-semibold text-sm border border-[#D6D3D1] bg-white hover:bg-[#FAF7F2] text-[#1C1917] cursor-pointer"
        >
          <RefreshCw className="w-4 h-4 text-[#C2410C]" aria-hidden="true" />
          Actualizar comandas
        </button>
      </div>

      {/* Pestañas */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setFiltro("activos")}
          className={`px-4 py-2 rounded-xl text-sm font-bold transition-colors cursor-pointer ${
            filtro === "activos"
              ? "bg-[#C2410C] text-white"
              : "bg-white border border-[#E7E5E4] text-[#57534E] hover:bg-[#FAF7F2]"
          }`}
        >
          Por preparar / En cocina ({activos.length})
        </button>
        <button
          type="button"
          onClick={() => setFiltro("listos")}
          className={`px-4 py-2 rounded-xl text-sm font-bold transition-colors cursor-pointer ${
            filtro === "listos"
              ? "bg-emerald-700 text-white"
              : "bg-white border border-[#E7E5E4] text-[#57534E] hover:bg-[#FAF7F2]"
          }`}
        >
          Listos para servir ({listos.length})
        </button>
      </div>

      {cargando ? (
        <Spinner mensaje="Cargando comandas de cocina..." />
      ) : listaVisible.length === 0 ? (
        <div className="bg-white rounded-2xl p-10 text-center border border-[#E7E5E4]">
          <ChefHat className="w-10 h-10 mx-auto text-[#A8A29E] mb-3" aria-hidden="true" />
          <p className="font-bold text-[#1C1917]">No hay comandas pendientes</p>
          <p className="text-sm text-[#57534E] mt-1">
            Apenas Caja acepte un pedido, la orden escrita aparecerá automáticamente aquí.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {listaVisible.map((comanda) => {
            const enPrep = comanda.estadoOperativo === "en_preparacion";
            const listo = comanda.estadoOperativo === "listo";
            const ocupado = procesandoId === comanda._id;

            return (
              <article
                key={comanda._id}
                className={`bg-white rounded-2xl border-2 shadow-sm flex flex-col overflow-hidden ${
                  listo
                    ? "border-emerald-300"
                    : enPrep
                    ? "border-amber-400"
                    : "border-[#C2410C]"
                }`}
              >
                <div
                  className={`px-5 py-3.5 text-white flex items-center justify-between ${
                    listo ? "bg-emerald-700" : enPrep ? "bg-amber-600" : "bg-[#1C1917]"
                  }`}
                >
                  <div>
                    <p className="text-[11px] uppercase tracking-wider font-bold opacity-85">
                      Comanda escrita
                    </p>
                    <h2 className="font-extrabold text-xl">Mesa #{comanda.numeroMesa}</h2>
                  </div>
                  <div className="text-right text-xs">
                    <p className="inline-flex items-center gap-1 font-semibold">
                      <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                      {new Date(comanda.tomadoPorCajaEn || comanda.createdAt).toLocaleTimeString(
                        "es-AR",
                        {
                          hour: "2-digit",
                          minute: "2-digit",
                        }
                      )}
                    </p>
                    <p className="opacity-85 mt-0.5">
                      {listo ? "Listo" : enPrep ? "En preparación" : "Recibido de caja"}
                    </p>
                  </div>
                </div>

                {/* Lista grande y clara de platos a preparar */}
                <div className="p-5 flex-1 flex flex-col space-y-4">
                  <div className="bg-[#FAF7F2] rounded-xl p-4 border border-[#E7E5E4] space-y-2.5">
                    <p className="text-xs font-bold uppercase tracking-wider text-[#78716C]">
                      Platos a realizar:
                    </p>
                    <ul className="space-y-2">
                      {comanda.items.map((item, idx) => (
                        <li
                          key={`${comanda._id}-${idx}`}
                          className="flex items-start gap-2.5 text-base font-bold text-[#1C1917]"
                        >
                          <span className="px-2 py-0.5 rounded-lg bg-[#C2410C] text-white text-sm font-extrabold shrink-0">
                            {item.cantidad}x
                          </span>
                          <span className="leading-snug">{item.nombre}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {!listo && (
                    <div className="mt-auto pt-1 flex flex-col gap-2">
                      {!enPrep && (
                        <button
                          type="button"
                          disabled={ocupado}
                          onClick={() => cambiarEstado(comanda, "en_preparacion")}
                          className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl font-bold text-sm text-white bg-amber-600 hover:bg-amber-700 disabled:opacity-50 transition-colors cursor-pointer"
                        >
                          <Flame className="w-4 h-4" aria-hidden="true" />
                          Comenzar preparación
                        </button>
                      )}
                      <button
                        type="button"
                        disabled={ocupado}
                        onClick={() => cambiarEstado(comanda, "listo")}
                        className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl font-bold text-sm text-white bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 transition-colors cursor-pointer"
                      >
                        <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                        Marcar pedido listo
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

export default PanelCocina;
