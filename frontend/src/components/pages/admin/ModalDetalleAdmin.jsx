import { TrendingUp, X } from "lucide-react";
import { formatearMoneda } from "../../../helpers/validaciones";

// US 006 EXTRA: Modal con detalle completo de ingredientes, etiquetas y veces pedido
const ModalDetalleAdmin = ({ producto, onCerrar }) => {
  if (!producto) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-admin-prod"
      onClick={onCerrar}
    >
      <div
        className="w-full max-w-md bg-white rounded-3xl overflow-hidden shadow-2xl border border-[#E7E5E4]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative h-48">
          <img src={producto.imagen} alt={producto.nombre} className="w-full h-full object-cover" />
          <button
            type="button"
            onClick={onCerrar}
            className="absolute top-3 right-3 w-8 h-8 rounded-full bg-[#1C1917]/80 text-white flex items-center justify-center cursor-pointer"
            aria-label="Cerrar modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 id="modal-admin-prod" className="text-xl font-extrabold text-[#1C1917]">
                {producto.nombre}
              </h2>
              <p className="text-xs text-[#78716C]">{producto.categoria}</p>
            </div>
            <span className="font-extrabold text-lg text-[#C2410C]">
              {formatearMoneda(producto.precio)}
            </span>
          </div>

          <div className="flex items-center gap-2 flex-wrap text-xs font-bold">
            <span
              className={`px-2.5 py-1 rounded-full ${
                producto.disponible
                  ? "bg-emerald-100 text-emerald-800"
                  : "bg-red-100 text-red-800"
              }`}
            >
              {producto.disponible ? "Disponible" : "No disponible"}
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-orange-100 text-[#C2410C]">
              <TrendingUp className="w-3.5 h-3.5" aria-hidden="true" />
              Pedido {producto.vecesPedido ?? 0} veces
            </span>
          </div>

          <p className="text-sm text-[#57534E]">{producto.descripcion}</p>

          <div>
            <p className="text-xs font-bold uppercase text-[#78716C] mb-1.5">Ingredientes</p>
            {producto.ingredientes?.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {producto.ingredientes.map((ing) => (
                  <span
                    key={ing}
                    className="px-2.5 py-1 rounded-lg bg-[#FAF7F2] border border-[#E7E5E4] text-xs"
                  >
                    {ing}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-xs text-[#78716C]">Sin ingredientes detallados</p>
            )}
          </div>

          <div className="flex flex-wrap gap-2 text-xs font-semibold">
            {producto.esVegetariano && (
              <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800">
                Vegetariano
              </span>
            )}
            {producto.esVegano && (
              <span className="px-2.5 py-1 rounded-full bg-green-100 text-green-800">Vegano</span>
            )}
            {producto.sinTacc && (
              <span className="px-2.5 py-1 rounded-full bg-amber-100 text-amber-800">Sin TACC</span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ModalDetalleAdmin;
