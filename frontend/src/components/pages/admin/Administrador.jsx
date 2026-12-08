import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  Pencil,
  Plus,
  Search,
  ToggleLeft,
  ToggleRight,
  Trash2,
} from "lucide-react";
import Swal from "sweetalert2";
import { CATEGORIAS_PRODUCTO } from "../../../config/brand";
import {
  borrarProducto,
  cambiarDisponibilidadProducto,
  listarProductos,
} from "../../../helpers/queries";
import { formatearMoneda } from "../../../helpers/validaciones";
import Spinner from "../../common/Spinner";
import ModalDetalleAdmin from "./ModalDetalleAdmin";

// US 006: Panel de administración de productos con paginación, disponibilidad, modal de detalle y CRUD completo
const Administrador = () => {
  const [productos, setProductos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [termino, setTermino] = useState("");
  const [categoria, setCategoria] = useState("");
  const [pagina, setPagina] = useState(1);
  const [totalPaginas, setTotalPaginas] = useState(1);
  const [totalProductos, setTotalProductos] = useState(0);
  const [detalleSeleccionado, setDetalleSeleccionado] = useState(null);

  const cargarProductos = useCallback(async () => {
    setCargando(true);
    try {
      const res = await listarProductos({ pagina, limite: 8, termino, categoria });
      if (res.status === 200) {
        const data = await res.json();
        setProductos(data.productos || []);
        setTotalPaginas(data.totalPaginas || 1);
        setTotalProductos(data.cantidadProductos || 0);
      }
    } finally {
      setCargando(false);
    }
  }, [pagina, termino, categoria]);

  useEffect(() => {
    cargarProductos();
  }, [cargarProductos]);

  const manejarToggleDisponibilidad = async (producto) => {
    const res = await cambiarDisponibilidadProducto(producto._id, !producto.disponible);
    const body = await res.json().catch(() => ({}));
    if (res.status === 200 && body.producto) {
      setProductos((prev) =>
        prev.map((item) => (item._id === producto._id ? body.producto : item))
      );
      Swal.fire({
        toast: true,
        position: "top-end",
        icon: "success",
        title: body.mensaje,
        showConfirmButton: false,
        timer: 1800,
      });
    } else {
      Swal.fire("Error", body.mensaje || "No se pudo cambiar la disponibilidad", "error");
    }
  };

  const confirmarBorrado = (producto) => {
    Swal.fire({
      title: "¿Eliminar este producto?",
      text: `Se eliminará "${producto.nombre}" de la carta. Esta acción no se puede deshacer.`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Sí, eliminar",
      cancelButtonText: "Cancelar",
      confirmButtonColor: "#B91C1C",
    }).then(async (result) => {
      if (!result.isConfirmed) return;
      const res = await borrarProducto(producto._id);
      if (res.status === 200) {
        Swal.fire("Eliminado", `"${producto.nombre}" fue eliminado`, "success");
        cargarProductos();
      } else {
        Swal.fire("Error", "No se pudo eliminar el producto", "error");
      }
    });
  };

  return (
    <section className="py-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1C1917]">
            Gestión de Productos
          </h1>
          <p className="text-sm text-[#57534E] mt-1">
            {totalProductos} productos registrados en la carta de RestoMetrics
          </p>
        </div>

        <Link
          to="/administrador/crear"
          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl font-semibold text-white bg-[#C2410C] hover:bg-[#9A3412] transition-colors shadow-xs"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          Agregar producto
        </Link>
      </div>

      {/* Filtros */}
      <div className="bg-white rounded-2xl p-4 border border-[#E7E5E4] grid grid-cols-1 sm:grid-cols-2 gap-3">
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
            placeholder="Buscar por nombre o descripción..."
            aria-label="Buscar producto en administración"
            className="w-full rounded-xl border border-[#D6D3D1] pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#C2410C]"
          />
        </div>

        <select
          value={categoria}
          onChange={(e) => {
            setCategoria(e.target.value);
            setPagina(1);
          }}
          aria-label="Filtrar por categoría"
          className="w-full rounded-xl border border-[#D6D3D1] px-3.5 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#C2410C]"
        >
          <option value="">Todas las categorías</option>
          {CATEGORIAS_PRODUCTO.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>

      {cargando ? (
        <Spinner mensaje="Cargando productos..." />
      ) : productos.length === 0 ? (
        <div className="bg-white rounded-2xl p-10 text-center border border-[#E7E5E4]">
          <p className="font-bold text-[#1C1917]">No hay productos para mostrar</p>
        </div>
      ) : (
        <>
          {/* Vista Cards en Mobile */}
          <div className="grid grid-cols-1 gap-4 md:hidden">
            {productos.map((prod) => (
              <article
                key={prod._id}
                className="bg-white rounded-2xl p-4 border border-[#E7E5E4] space-y-3"
              >
                <div className="flex gap-3">
                  <img
                    src={prod.imagen}
                    alt={prod.nombre}
                    className="w-20 h-20 rounded-xl object-cover shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <h2 className="font-bold text-[#1C1917] truncate">{prod.nombre}</h2>
                    <p className="text-xs text-[#78716C]">{prod.categoria}</p>
                    <p className="font-extrabold text-[#C2410C] mt-1">
                      {formatearMoneda(prod.precio)}
                    </p>
                    <span className="text-[11px] text-[#57534E]">
                      Pedido {prod.vecesPedido ?? 0} veces
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#E7E5E4]">
                  <button
                    type="button"
                    onClick={() => manejarToggleDisponibilidad(prod)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                      prod.disponible
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-red-100 text-red-800"
                    }`}
                  >
                    {prod.disponible ? (
                      <ToggleRight className="w-4 h-4" />
                    ) : (
                      <ToggleLeft className="w-4 h-4" />
                    )}
                    {prod.disponible ? "Disponible" : "No disponible"}
                  </button>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setDetalleSeleccionado(prod)}
                      className="p-2 rounded-lg border border-[#D6D3D1] hover:bg-[#FAF7F2] cursor-pointer"
                      aria-label={`Ver detalle de ${prod.nombre}`}
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    <Link
                      to={`/administrador/editar/${prod._id}`}
                      className="p-2 rounded-lg bg-amber-100 text-amber-900 hover:bg-amber-200"
                      aria-label={`Editar ${prod.nombre}`}
                    >
                      <Pencil className="w-4 h-4" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => confirmarBorrado(prod)}
                      className="p-2 rounded-lg bg-red-100 text-red-800 hover:bg-red-200 cursor-pointer"
                      aria-label={`Eliminar ${prod.nombre}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>

          {/* Vista Tabla en Tablet / Desktop */}
          <div className="hidden md:block bg-white rounded-2xl border border-[#E7E5E4] overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead className="bg-[#1C1917] text-white text-xs uppercase tracking-wider">
                  <tr>
                    <th className="py-3.5 px-4">Producto</th>
                    <th className="py-3.5 px-4">Categoría</th>
                    <th className="py-3.5 px-4">Precio</th>
                    <th className="py-3.5 px-4">Veces pedido</th>
                    <th className="py-3.5 px-4">Disponibilidad</th>
                    <th className="py-3.5 px-4 text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E7E5E4]">
                  {productos.map((prod) => (
                    <tr key={prod._id} className="hover:bg-[#FAF7F2]/70">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={prod.imagen}
                            alt={prod.nombre}
                            className="w-12 h-12 rounded-lg object-cover shrink-0"
                          />
                          <div className="min-w-0">
                            <p className="font-bold text-[#1C1917]">{prod.nombre}</p>
                            <p className="text-xs text-[#78716C] line-clamp-1 max-w-xs">
                              {prod.descripcion}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-[#57534E]">{prod.categoria}</td>
                      <td className="py-3 px-4 font-bold text-[#C2410C]">
                        {formatearMoneda(prod.precio)}
                      </td>
                      <td className="py-3 px-4 font-semibold">{prod.vecesPedido ?? 0}</td>
                      <td className="py-3 px-4">
                        <button
                          type="button"
                          onClick={() => manejarToggleDisponibilidad(prod)}
                          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold cursor-pointer ${
                            prod.disponible
                              ? "bg-emerald-100 text-emerald-800 hover:bg-emerald-200"
                              : "bg-red-100 text-red-800 hover:bg-red-200"
                          }`}
                        >
                          {prod.disponible ? (
                            <ToggleRight className="w-4 h-4" />
                          ) : (
                            <ToggleLeft className="w-4 h-4" />
                          )}
                          {prod.disponible ? "Disponible" : "No disponible"}
                        </button>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setDetalleSeleccionado(prod)}
                            className="p-2 rounded-lg border border-[#D6D3D1] hover:bg-white cursor-pointer"
                            title="Ver detalle completo"
                            aria-label={`Ver detalle de ${prod.nombre}`}
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <Link
                            to={`/administrador/editar/${prod._id}`}
                            className="p-2 rounded-lg bg-amber-100 text-amber-900 hover:bg-amber-200"
                            title="Editar producto"
                            aria-label={`Editar ${prod.nombre}`}
                          >
                            <Pencil className="w-4 h-4" />
                          </Link>
                          <button
                            type="button"
                            onClick={() => confirmarBorrado(prod)}
                            className="p-2 rounded-lg bg-red-100 text-red-800 hover:bg-red-200 cursor-pointer"
                            title="Eliminar producto"
                            aria-label={`Eliminar ${prod.nombre}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* Paginación */}
      {totalPaginas > 1 && (
        <div className="flex items-center justify-center gap-3">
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

      <ModalDetalleAdmin
        producto={detalleSeleccionado}
        onCerrar={() => setDetalleSeleccionado(null)}
      />
    </section>
  );
};

export default Administrador;
