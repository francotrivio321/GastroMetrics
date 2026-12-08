import { Ban, Info, Leaf, Plus, ShieldCheck, Sprout } from "lucide-react";
import { formatearMoneda } from "../../../helpers/validaciones";

const CardProducto = ({ producto, onVerDetalle, onAgregar, pedidoRealizado }) => {
  const noDisponible = !producto.disponible;
  const botonDeshabilitado = noDisponible || pedidoRealizado;

  return (
    <article
      className={`bg-white rounded-2xl overflow-hidden border border-[#E7E5E4] shadow-xs flex flex-col transition-shadow hover:shadow-md ${
        noDisponible ? "opacity-80" : ""
      }`}
    >
      <div
        className="relative h-44 cursor-pointer overflow-hidden bg-[#1C1917]"
        onClick={() => onVerDetalle(producto)}
      >
        <img
          src={producto.imagen}
          alt={producto.nombre}
          className={`w-full h-full object-cover transition-transform duration-300 hover:scale-105 ${
            noDisponible ? "grayscale opacity-65" : ""
          }`}
        />
        <span className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#1C1917]/80 text-white">
          {producto.categoria}
        </span>

        {noDisponible && (
          <span className="absolute inset-0 bg-black/45 flex items-center justify-center">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-red-700 text-white text-xs font-extrabold uppercase tracking-wide shadow">
              <Ban className="w-3.5 h-3.5" aria-hidden="true" />
              No disponible
            </span>
          </span>
        )}
      </div>

      <div className="p-4 flex-1 flex flex-col">
        <div className="flex items-start justify-between gap-2">
          <h2 className="font-bold text-base text-[#1C1917] leading-snug">{producto.nombre}</h2>
          <span className="font-extrabold text-base text-[#C2410C] shrink-0">
            {formatearMoneda(producto.precio)}
          </span>
        </div>

        <p className="text-xs text-[#57534E] mt-1.5 line-clamp-2">{producto.descripcion}</p>

        {(producto.esVegetariano || producto.esVegano || producto.sinTacc) && (
          <div className="flex flex-wrap gap-1.5 mt-3">
            {producto.esVegetariano && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-100 text-emerald-800">
                <Leaf className="w-3 h-3" aria-hidden="true" />
                Veg.
              </span>
            )}
            {producto.esVegano && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-green-100 text-green-800">
                <Sprout className="w-3 h-3" aria-hidden="true" />
                Vegano
              </span>
            )}
            {producto.sinTacc && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-100 text-amber-800">
                <ShieldCheck className="w-3 h-3" aria-hidden="true" />
                Sin TACC
              </span>
            )}
          </div>
        )}

        <div className="mt-auto pt-4 flex items-center gap-2">
          <button
            type="button"
            onClick={() => onVerDetalle(producto)}
            className="px-3 py-2.5 rounded-xl border border-[#D6D3D1] hover:bg-[#FAF7F2] text-xs font-semibold text-[#1C1917] inline-flex items-center gap-1 cursor-pointer"
            aria-label={`Ver detalle de ${producto.nombre}`}
          >
            <Info className="w-4 h-4" aria-hidden="true" />
            Detalle
          </button>

          <button
            type="button"
            disabled={botonDeshabilitado}
            onClick={() => onAgregar(producto._id, 1)}
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-white bg-[#C2410C] hover:bg-[#9A3412] disabled:bg-[#A8A29E] disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            {noDisponible
              ? "No disponible"
              : pedidoRealizado
              ? "Pedido en curso"
              : "Agregar"}
          </button>
        </div>
      </div>
    </article>
  );
};

export default CardProducto;
