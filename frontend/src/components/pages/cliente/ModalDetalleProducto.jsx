import { Leaf, Plus, ShieldCheck, Sprout, X } from "lucide-react";
import { formatearMoneda } from "../../../helpers/validaciones";

const ModalDetalleProducto = ({ producto, onCerrar, onAgregar, deshabilitado, motivoBloqueo }) => {
  if (!producto) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-prod-titulo"
      onClick={onCerrar}
    >
      <div
        className="w-full max-w-lg bg-white rounded-3xl overflow-hidden shadow-2xl border border-[#E7E5E4] max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative h-56 shrink-0">
          <img
            src={producto.imagen}
            alt={producto.nombre}
            className={`w-full h-full object-cover ${!producto.disponible ? "grayscale opacity-75" : ""}`}
          />
          <button
            type="button"
            onClick={onCerrar}
            className="absolute top-3 right-3 w-9 h-9 rounded-full bg-[#1C1917]/80 hover:bg-[#1C1917] text-white flex items-center justify-center cursor-pointer"
            aria-label="Cerrar detalle"
          >
            <X className="w-5 h-5" />
          </button>
          <span className="absolute bottom-3 left-3 px-3 py-1 rounded-full text-xs font-bold bg-[#1C1917]/85 text-white">
            {producto.categoria}
          </span>
        </div>

        <div className="p-6 overflow-y-auto space-y-4">
          <div className="flex items-start justify-between gap-3">
            <h2 id="modal-prod-titulo" className="text-xl font-extrabold text-[#1C1917]">
              {producto.nombre}
            </h2>
            <span className="text-xl font-extrabold text-[#C2410C] shrink-0">
              {formatearMoneda(producto.precio)}
            </span>
          </div>

          {!producto.disponible && (
            <div className="px-3 py-2 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">
              Este plato no está disponible en este momento.
            </div>
          )}

          <p className="text-sm text-[#57534E] leading-relaxed">{producto.descripcion}</p>

          {(producto.esVegetariano || producto.esVegano || producto.sinTacc) && (
            <div className="flex flex-wrap gap-2">
              {producto.esVegetariano && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800">
                  <Leaf className="w-3.5 h-3.5" aria-hidden="true" />
                  Vegetariano
                </span>
              )}
              {producto.esVegano && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-800">
                  <Sprout className="w-3.5 h-3.5" aria-hidden="true" />
                  Vegano
                </span>
              )}
              {producto.sinTacc && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-800">
                  <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                  Sin TACC
                </span>
              )}
            </div>
          )}

          {producto.ingredientes?.length > 0 && (
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#78716C] mb-2">
                Ingredientes
              </h3>
              <ul className="flex flex-wrap gap-1.5">
                {producto.ingredientes.map((ing) => (
                  <li
                    key={ing}
                    className="px-2.5 py-1 rounded-lg bg-[#FAF7F2] border border-[#E7E5E4] text-xs text-[#44403C]"
                  >
                    {ing}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="p-4 border-t border-[#E7E5E4] bg-[#FAF7F2]">
          <button
            type="button"
            disabled={deshabilitado}
            onClick={async () => {
              const ok = await onAgregar(producto._id);
              if (ok) onCerrar();
            }}
            className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl font-semibold text-white bg-[#C2410C] hover:bg-[#9A3412] disabled:bg-[#A8A29E] disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            {deshabilitado ? motivoBloqueo : "Agregar al pedido"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ModalDetalleProducto;
