import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, RefreshCw, Search } from "lucide-react";
import { CATEGORIAS_PRODUCTO } from "../../../config/brand";
import { listarProductos } from "../../../helpers/queries";
import { usePedido } from "../../../context/PedidoContext";
import Spinner from "../../common/Spinner";
import ModalNumeroMesa from "./ModalNumeroMesa";
import CardProducto from "./CardProducto";
import ModalDetalleProducto from "./ModalDetalleProducto";

const MenuCliente = ({ usuarioLogueado }) => {
  const { carrito, cargandoCarrito, guardarMesa, agregarItem, comenzarNuevoPedido } = usePedido();
  const [productos, setProductos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [termino, setTermino] = useState("");
  const [categoria, setCategoria] = useState("");
  const [pagina, setPagina] = useState(1);
  const [totalPaginas, setTotalPaginas] = useState(1);
  const [productoSeleccionado, setProductoSeleccionado] = useState(null);

  const pedidoRealizado = carrito.estadoPedido === "Pedido realizado";

  useEffect(() => {
    const cargar = async () => {
      setCargando(true);
      try {
        const res = await listarProductos({ pagina, limite: 9, termino, categoria });
        if (res.status === 200) {
          const data = await res.json();
          setProductos(data.productos || []);
          setTotalPaginas(data.totalPaginas || 1);
        }
      } finally {
        setCargando(false);
      }
    };
    cargar();
  }, [pagina, termino, categoria]);

  return (
    <section className="py-6 space-y-6">
      {/* US 003: Solicitar número de mesa antes de acceder al listado si aún no fue ingresado */}
      {!cargandoCarrito && !carrito.numeroMesa && (
        <ModalNumeroMesa
          onGuardarMesa={guardarMesa}
          nombreUsuario={usuarioLogueado?.nombre}
        />
      )}

      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1C1917]">
            Nuestra Carta Digital
          </h1>
          <p className="text-sm text-[#57534E] mt-1">
            Tocá cualquier plato para conocer sus ingredientes o agregalo directo a tu pedido.
          </p>
        </div>
      </div>

      {/* Aviso de bloqueo si ya se confirmó un pedido */}
      {pedidoRealizado && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div>
            <p className="font-bold text-emerald-900 text-sm sm:text-base">
              ¡Tu pedido para la Mesa #{carrito.numeroMesa} fue realizado!
            </p>
            <p className="text-xs sm:text-sm text-emerald-800 mt-0.5">
              Mientras el pedido está en curso no se pueden agregar nuevos ítems. Para ordenar algo
              más, iniciá un nuevo pedido (mantenemos tu misma mesa).
            </p>
          </div>
          <button
            type="button"
            onClick={comenzarNuevoPedido}
            className="shrink-0 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-semibold text-sm bg-[#C2410C] hover:bg-[#9A3412] text-white cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" aria-hidden="true" />
            Nuevo pedido
          </button>
        </div>
      )}

      {/* Filtros Mobile-First */}
      <div className="bg-white rounded-2xl p-4 border border-[#E7E5E4] space-y-3">
        <div className="relative">
          <Search
            className="w-4 h-4 text-[#78716C] absolute left-3.5 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          />
          <input
            type="search"
            value={termino}
            onChange={(e) => {
              setTermino(e.target.value);
              setPagina(1);
            }}
            placeholder="Buscar platos, bebidas, postres..."
            aria-label="Buscar productos"
            className="w-full rounded-xl border border-[#D6D3D1] pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#C2410C]"
          />
        </div>

        <div className="flex gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => {
              setCategoria("");
              setPagina(1);
            }}
            className={`shrink-0 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
              categoria === ""
                ? "bg-[#1C1917] text-white"
                : "bg-[#FAF7F2] text-[#57534E] border border-[#E7E5E4] hover:bg-[#E7E5E4]"
            }`}
          >
            Todas
          </button>
          {CATEGORIAS_PRODUCTO.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => {
                setCategoria(cat);
                setPagina(1);
              }}
              className={`shrink-0 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                categoria === cat
                  ? "bg-[#C2410C] text-white"
                  : "bg-[#FAF7F2] text-[#57534E] border border-[#E7E5E4] hover:bg-[#E7E5E4]"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Grilla de productos */}
      {cargando ? (
        <Spinner mensaje="Cargando carta..." />
      ) : productos.length === 0 ? (
        <div className="bg-white rounded-2xl p-10 text-center border border-[#E7E5E4]">
          <p className="font-bold text-[#1C1917]">No encontramos platos con esos filtros</p>
          <p className="text-sm text-[#57534E] mt-1">
            Probá limpiar la búsqueda o elegir otra categoría.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {productos.map((producto) => (
            <CardProducto
              key={producto._id}
              producto={producto}
              onVerDetalle={setProductoSeleccionado}
              onAgregar={agregarItem}
              pedidoRealizado={pedidoRealizado}
            />
          ))}
        </div>
      )}

      {/* Paginación */}
      {totalPaginas > 1 && (
        <div className="flex items-center justify-center gap-3 pt-2">
          <button
            type="button"
            disabled={pagina <= 1}
            onClick={() => setPagina((p) => p - 1)}
            className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl border border-[#D6D3D1] bg-white text-sm font-semibold disabled:opacity-40 cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
            Anterior
          </button>
          <span className="text-sm font-semibold text-[#57534E]">
            Página {pagina} de {totalPaginas}
          </span>
          <button
            type="button"
            disabled={pagina >= totalPaginas}
            onClick={() => setPagina((p) => p + 1)}
            className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl border border-[#D6D3D1] bg-white text-sm font-semibold disabled:opacity-40 cursor-pointer"
          >
            Siguiente
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}

      <ModalDetalleProducto
        producto={productoSeleccionado}
        onCerrar={() => setProductoSeleccionado(null)}
        onAgregar={agregarItem}
        deshabilitado={!productoSeleccionado?.disponible || pedidoRealizado}
        motivoBloqueo={
          !productoSeleccionado?.disponible ? "Producto no disponible" : "Pedido ya realizado"
        }
      />
    </section>
  );
};

export default MenuCliente;
