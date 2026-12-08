import { useEffect, useState } from "react";
import { Award, DollarSign, ShoppingBag, TrendingDown, TrendingUp, Users } from "lucide-react";
import { obtenerEstadisticasAdmin } from "../../../helpers/queries";
import { formatearMoneda } from "../../../helpers/validaciones";
import Spinner from "../../common/Spinner";

// US 006 EXTRA: Página de estadísticas (producto más/menos pedido, cliente con más/menos pedidos, facturación y categorías)
const EstadisticasAdmin = () => {
  const [datos, setDatos] = useState(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    const cargar = async () => {
      setCargando(true);
      try {
        const res = await obtenerEstadisticasAdmin();
        if (res.status === 200) {
          setDatos(await res.json());
        }
      } finally {
        setCargando(false);
      }
    };
    cargar();
  }, []);

  if (cargando) return <Spinner mensaje="Calculando métricas de RestoMetrics..." />;
  if (!datos) {
    return (
      <section className="py-10 text-center">
        <p className="text-red-700 font-semibold">No se pudieron cargar las estadísticas.</p>
      </section>
    );
  }

  const {
    resumen,
    productoMasPedido,
    productoMenosPedido,
    clienteMasPedidos,
    clienteMenosPedidos,
    topProductos,
    resumenCategorias,
  } = datos;

  const maxPedidosCat = Math.max(
    1,
    ...(resumenCategorias || []).map((c) => c.totalPedidos || 0)
  );

  return (
    <section className="py-6 space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1C1917]">
          Estadísticas de RestoMetrics
        </h1>
        <p className="text-sm text-[#57534E] mt-1">
          Métricas en tiempo real de platos, clientes y facturación del restaurante.
        </p>
      </div>

      {/* KPIs principales */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <article className="bg-white rounded-2xl p-5 border border-[#E7E5E4]">
          <div className="flex items-center justify-between text-[#78716C] text-xs font-bold uppercase">
            <span>Facturación aprobada</span>
            <DollarSign className="w-4 h-4 text-[#C2410C]" aria-hidden="true" />
          </div>
          <p className="text-2xl font-extrabold text-[#1C1917] mt-2">
            {formatearMoneda(resumen.facturacionTotal)}
          </p>
          <p className="text-xs text-[#57534E] mt-1">
            Ticket promedio: {formatearMoneda(resumen.ticketPromedio)}
          </p>
        </article>

        <article className="bg-white rounded-2xl p-5 border border-[#E7E5E4]">
          <div className="flex items-center justify-between text-[#78716C] text-xs font-bold uppercase">
            <span>Pedidos totales</span>
            <ShoppingBag className="w-4 h-4 text-[#C2410C]" aria-hidden="true" />
          </div>
          <p className="text-2xl font-extrabold text-[#1C1917] mt-2">{resumen.totalPedidos}</p>
          <p className="text-xs text-[#57534E] mt-1">Órdenes confirmadas</p>
        </article>

        <article className="bg-white rounded-2xl p-5 border border-[#E7E5E4]">
          <div className="flex items-center justify-between text-[#78716C] text-xs font-bold uppercase">
            <span>Clientes registrados</span>
            <Users className="w-4 h-4 text-[#C2410C]" aria-hidden="true" />
          </div>
          <p className="text-2xl font-extrabold text-[#1C1917] mt-2">{resumen.totalClientes}</p>
          <p className="text-xs text-[#57534E] mt-1">Cuentas activas</p>
        </article>

        <article className="bg-white rounded-2xl p-5 border border-[#E7E5E4]">
          <div className="flex items-center justify-between text-[#78716C] text-xs font-bold uppercase">
            <span>Carta disponible</span>
            <Award className="w-4 h-4 text-emerald-600" aria-hidden="true" />
          </div>
          <p className="text-2xl font-extrabold text-[#1C1917] mt-2">
            {resumen.productosDisponibles} / {resumen.totalProductos}
          </p>
          <p className="text-xs text-[#57534E] mt-1">
            {resumen.productosNoDisponibles} marcados como no disponibles
          </p>
        </article>
      </div>

      {/* Destacados requeridos por US 006 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <article className="bg-white rounded-2xl p-5 border border-[#E7E5E4] space-y-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase text-emerald-700">
            <TrendingUp className="w-4 h-4" aria-hidden="true" />
            Producto más pedido
          </span>
          {productoMasPedido ? (
            <div className="flex items-center gap-3 pt-1">
              <img
                src={productoMasPedido.imagen}
                alt={productoMasPedido.nombre}
                className="w-14 h-14 rounded-xl object-cover"
              />
              <div>
                <h2 className="font-bold text-[#1C1917]">{productoMasPedido.nombre}</h2>
                <p className="text-xs text-[#57534E]">
                  {productoMasPedido.categoria} · {formatearMoneda(productoMasPedido.precio)}
                </p>
                <p className="text-sm font-extrabold text-emerald-700 mt-0.5">
                  {productoMasPedido.vecesPedido} unidades pedidas
                </p>
              </div>
            </div>
          ) : (
            <p className="text-sm text-[#57534E]">Sin datos todavía</p>
          )}
        </article>

        <article className="bg-white rounded-2xl p-5 border border-[#E7E5E4] space-y-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase text-amber-700">
            <TrendingDown className="w-4 h-4" aria-hidden="true" />
            Producto menos pedido
          </span>
          {productoMenosPedido ? (
            <div className="flex items-center gap-3 pt-1">
              <img
                src={productoMenosPedido.imagen}
                alt={productoMenosPedido.nombre}
                className="w-14 h-14 rounded-xl object-cover"
              />
              <div>
                <h2 className="font-bold text-[#1C1917]">{productoMenosPedido.nombre}</h2>
                <p className="text-xs text-[#57534E]">
                  {productoMenosPedido.categoria} · {formatearMoneda(productoMenosPedido.precio)}
                </p>
                <p className="text-sm font-extrabold text-amber-700 mt-0.5">
                  {productoMenosPedido.vecesPedido} unidades pedidas
                </p>
              </div>
            </div>
          ) : (
            <p className="text-sm text-[#57534E]">Sin datos todavía</p>
          )}
        </article>

        <article className="bg-white rounded-2xl p-5 border border-[#E7E5E4]">
          <span className="text-xs font-bold uppercase text-[#C2410C]">
            Cliente con más pedidos
          </span>
          {clienteMasPedidos ? (
            <div className="mt-2">
              <h2 className="font-bold text-lg text-[#1C1917]">{clienteMasPedidos.nombre}</h2>
              <p className="text-xs text-[#57534E]">{clienteMasPedidos.email}</p>
              <p className="text-sm font-extrabold text-[#C2410C] mt-1">
                {clienteMasPedidos.pedidosRealizados} pedidos realizados
              </p>
            </div>
          ) : (
            <p className="text-sm text-[#57534E] mt-2">Aún no hay clientes registrados</p>
          )}
        </article>

        <article className="bg-white rounded-2xl p-5 border border-[#E7E5E4]">
          <span className="text-xs font-bold uppercase text-[#57534E]">
            Cliente con menos pedidos
          </span>
          {clienteMenosPedidos ? (
            <div className="mt-2">
              <h2 className="font-bold text-lg text-[#1C1917]">{clienteMenosPedidos.nombre}</h2>
              <p className="text-xs text-[#57534E]">{clienteMenosPedidos.email}</p>
              <p className="text-sm font-extrabold text-[#1C1917] mt-1">
                {clienteMenosPedidos.pedidosRealizados} pedidos realizados
              </p>
            </div>
          ) : (
            <p className="text-sm text-[#57534E] mt-2">Aún no hay clientes registrados</p>
          )}
        </article>
      </div>

      {/* Ranking Top 5 y barras por categoría */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl p-6 border border-[#E7E5E4]">
          <h2 className="font-bold text-lg text-[#1C1917] mb-4">Top 5 platos más elegidos</h2>
          <div className="space-y-3">
            {(topProductos || []).map((prod, idx) => (
              <div
                key={prod._id}
                className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#FAF7F2]"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-7 h-7 rounded-lg bg-[#1C1917] text-white text-xs font-bold flex items-center justify-center shrink-0">
                    #{idx + 1}
                  </span>
                  <div className="min-w-0">
                    <p className="font-semibold text-sm text-[#1C1917] truncate">{prod.nombre}</p>
                    <p className="text-xs text-[#78716C]">{prod.categoria}</p>
                  </div>
                </div>
                <span className="font-extrabold text-sm text-[#C2410C] shrink-0">
                  {prod.vecesPedido} ped.
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 border border-[#E7E5E4]">
          <h2 className="font-bold text-lg text-[#1C1917] mb-4">Demanda por categoría</h2>
          <div className="space-y-3.5">
            {(resumenCategorias || []).map((cat) => {
              const porcentaje = Math.round(((cat.totalPedidos || 0) / maxPedidosCat) * 100);
              return (
                <div key={cat._id}>
                  <div className="flex justify-between text-xs font-semibold mb-1">
                    <span className="text-[#1C1917]">
                      {cat._id} ({cat.cantidadProductos} platos)
                    </span>
                    <span className="text-[#C2410C]">{cat.totalPedidos} pedidos</span>
                  </div>
                  <div className="w-full h-2.5 bg-[#FAF7F2] rounded-full overflow-hidden border border-[#E7E5E4]">
                    <div
                      className="h-full bg-[#C2410C] rounded-full transition-all"
                      style={{ width: `${Math.max(4, porcentaje)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

export default EstadisticasAdmin;
