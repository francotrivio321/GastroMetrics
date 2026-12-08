import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { MailCheck, RefreshCw } from "lucide-react";
import Swal from "sweetalert2";
import { REGEX_EMAIL } from "../../helpers/validaciones";
import { reenviarCodigoVerificacion, verificarCuenta } from "../../helpers/queries";

const VerificarCuenta = () => {
  const location = useLocation();
  const navegacion = useNavigate();
  const [enviando, setEnviando] = useState(false);
  const [reenviando, setReenviando] = useState(false);

  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors },
  } = useForm({
    defaultValues: {
      email: location.state?.email || "",
      codigo: "",
    },
  });

  const onSubmit = async (data) => {
    setEnviando(true);
    try {
      const res = await verificarCuenta(data.email, data.codigo);
      const body = await res.json().catch(() => ({}));
      if (res.status === 200) {
        await Swal.fire({
          title: "¡Cuenta verificada!",
          text: body.mensaje || "Ya podés iniciar sesión con tus credenciales.",
          icon: "success",
          confirmButtonColor: "#C2410C",
        });
        navegacion("/login", { replace: true });
      } else {
        Swal.fire("Error", body.mensaje || "Código inválido o expirado", "error");
      }
    } catch {
      Swal.fire("Error de conexión", "No pudimos contactar al servidor", "error");
    } finally {
      setEnviando(false);
    }
  };

  const manejarReenvio = async () => {
    const email = getValues("email");
    if (!email || !REGEX_EMAIL.test(email)) {
      Swal.fire("Atención", "Ingresá primero un correo electrónico válido", "warning");
      return;
    }

    setReenviando(true);
    try {
      const res = await reenviarCodigoVerificacion(email);
      const body = await res.json().catch(() => ({}));
      if (res.status === 200) {
        Swal.fire("Código enviado", body.mensaje, "success");
      } else {
        Swal.fire("No se pudo reenviar", body.mensaje || "Intentá nuevamente", "error");
      }
    } finally {
      setReenviando(false);
    }
  };

  return (
    <section className="py-10 flex justify-center">
      <div className="w-full max-w-md bg-white rounded-2xl p-6 sm:p-8 border border-[#E7E5E4] shadow-sm">
        <div className="text-center mb-6">
          <div className="w-12 h-12 rounded-2xl bg-emerald-600 text-white flex items-center justify-center mx-auto mb-3">
            <MailCheck className="w-6 h-6" aria-hidden="true" />
          </div>
          <h1 className="text-2xl font-extrabold text-[#1C1917]">Verificar cuenta</h1>
          <p className="text-sm text-[#57534E] mt-1">
            Ingresá el código de 6 dígitos que enviamos a tu casilla de correo.
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div>
            <label htmlFor="verif-email" className="block text-sm font-semibold mb-1">
              Correo electrónico*
            </label>
            <input
              id="verif-email"
              type="email"
              maxLength={100}
              placeholder="Ej: sofia@correo.com"
              className="w-full rounded-xl border border-[#D6D3D1] px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#C2410C]"
              {...register("email", {
                required: "El correo electrónico es obligatorio",
                pattern: { value: REGEX_EMAIL, message: "Ingresá un correo válido" },
              })}
            />
            {errors.email && <p className="text-red-600 text-xs mt-1">{errors.email.message}</p>}
          </div>

          <div>
            <label htmlFor="verif-codigo" className="block text-sm font-semibold mb-1">
              Código de 6 dígitos*
            </label>
            <input
              id="verif-codigo"
              type="text"
              inputMode="numeric"
              maxLength={6}
              placeholder="Ej: 123456"
              className="w-full rounded-xl border border-[#D6D3D1] px-3.5 py-2.5 text-center text-xl tracking-[0.4em] font-bold focus:outline-none focus:ring-2 focus:ring-[#C2410C]"
              {...register("codigo", {
                required: "El código es obligatorio",
                pattern: {
                  value: /^\d{6}$/,
                  message: "Debe ingresar exactamente 6 números",
                },
              })}
            />
            {errors.codigo && <p className="text-red-600 text-xs mt-1">{errors.codigo.message}</p>}
          </div>

          <button
            type="submit"
            disabled={enviando}
            className="w-full py-3 rounded-xl font-semibold text-white bg-[#C2410C] hover:bg-[#9A3412] disabled:opacity-60 transition-colors cursor-pointer"
          >
            {enviando ? "Verificando..." : "Confirmar código"}
          </button>
        </form>

        <div className="mt-5 pt-4 border-t border-[#E7E5E4] text-center">
          <button
            type="button"
            disabled={reenviando}
            onClick={manejarReenvio}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#C2410C] hover:underline disabled:opacity-50 cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" aria-hidden="true" />
            {reenviando ? "Reenviando..." : "Reenviar código de verificación"}
          </button>
        </div>
      </div>
    </section>
  );
};

export default VerificarCuenta;
