import { useState } from "react";
import { useForm } from "react-hook-form";
import { QrCode, Utensils } from "lucide-react";
import Swal from "sweetalert2";

// US 003: Se solicita el número de mesa por única vez al iniciar sesión como cliente
const ModalNumeroMesa = ({ onGuardarMesa, nombreUsuario }) => {
  const [guardando, setGuardando] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  const onSubmit = async (data) => {
    setGuardando(true);
    try {
      const resultado = await onGuardarMesa(Number(data.numeroMesa));
      if (!resultado.ok) {
        Swal.fire("Error", resultado.mensaje, "error");
      }
    } finally {
      setGuardando(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="titulo-mesa"
    >
      <div className="w-full max-w-sm bg-white rounded-3xl p-6 sm:p-8 shadow-2xl border border-[#E7E5E4]">
        <div className="w-14 h-14 rounded-2xl bg-orange-100 text-[#C2410C] flex items-center justify-center mx-auto mb-4">
          <QrCode className="w-8 h-8" aria-hidden="true" />
        </div>
        <h2 id="titulo-mesa" className="text-2xl font-extrabold text-center text-[#1C1917]">
          ¿En qué mesa estás?
        </h2>
        <p className="text-sm text-[#57534E] text-center mt-2">
          Hola <strong>{nombreUsuario}</strong>, ingresá el número físico indicado en tu mesa para
          acceder a la carta y armar tu pedido.
        </p>

        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4" noValidate>
          <div>
            <label htmlFor="numero-mesa" className="block text-sm font-semibold mb-1.5 text-center">
              Número de mesa (1 al 99)*
            </label>
            <input
              id="numero-mesa"
              type="number"
              min={1}
              max={99}
              inputMode="numeric"
              placeholder="Ej: 12"
              className="w-full rounded-xl border-2 border-[#D6D3D1] px-4 py-3 text-center text-2xl font-extrabold text-[#1C1917] focus:outline-none focus:border-[#C2410C]"
              {...register("numeroMesa", {
                required: "Debés ingresar tu número de mesa",
                min: { value: 1, message: "El número mínimo de mesa es 1" },
                max: { value: 99, message: "El número máximo de mesa es 99" },
                validate: (v) =>
                  Number.isInteger(Number(v)) || "Ingresá un número entero válido",
              })}
            />
            {errors.numeroMesa && (
              <p className="text-red-600 text-xs mt-1.5 text-center">{errors.numeroMesa.message}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={guardando}
            className="w-full inline-flex items-center justify-center gap-2 py-3.5 rounded-xl font-semibold text-white bg-[#C2410C] hover:bg-[#9A3412] disabled:opacity-60 transition-colors cursor-pointer"
          >
            <Utensils className="w-4 h-4" aria-hidden="true" />
            {guardando ? "Asignando mesa..." : "Confirmar mesa y ver carta"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ModalNumeroMesa;
