import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { Eye, EyeOff, LogIn, UtensilsCrossed } from "lucide-react";
import Swal from "sweetalert2";
import { BRAND } from "../../config/brand";
import { obtenerRutaPorRol, REGEX_EMAIL } from "../../helpers/validaciones";
import { loginUsuario } from "../../helpers/queries";

const Login = ({ setUsuarioLogueado }) => {
  const [mostrarPassword, setMostrarPassword] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const navegacion = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  const onSubmit = async (data) => {
    setEnviando(true);
    try {
      const res = await loginUsuario(data);
      const body = await res.json().catch(() => ({}));

      if (res.status === 200 && body.usuario) {
        setUsuarioLogueado(body.usuario);
        Swal.fire({
          toast: true,
          position: "top-end",
          icon: "success",
          title: `¡Hola, ${body.usuario.nombre}!`,
          showConfirmButton: false,
          timer: 1800,
        });
        navegacion(obtenerRutaPorRol(body.usuario.rol), { replace: true });
      } else if (res.status === 403 && body.requiereVerificacion) {
        const result = await Swal.fire({
          title: "Cuenta sin verificar",
          text: body.mensaje,
          icon: "warning",
          showCancelButton: true,
          confirmButtonText: "Ingresar código",
          cancelButtonText: "Cancelar",
          confirmButtonColor: "#C2410C",
        });
        if (result.isConfirmed) {
          navegacion("/verificar-cuenta", { state: { email: body.email || data.email } });
        }
      } else {
        Swal.fire({
          title: "No pudimos iniciar sesión",
          text: body.mensaje || "El correo electrónico o la contraseña son incorrectos",
          icon: "error",
          confirmButtonColor: "#C2410C",
        });
      }
    } catch {
      Swal.fire("Error de conexión", "Verificá que el servidor backend esté activo", "error");
    } finally {
      setEnviando(false);
    }
  };

  return (
    <section className="py-10 flex justify-center">
      <div className="w-full max-w-md bg-white rounded-2xl p-6 sm:p-8 border border-[#E7E5E4] shadow-sm">
        <div className="text-center mb-6">
          <div className="w-12 h-12 rounded-2xl bg-[#C2410C] text-white flex items-center justify-center mx-auto mb-3">
            <UtensilsCrossed className="w-6 h-6" aria-hidden="true" />
          </div>
          <h1 className="text-2xl font-extrabold text-[#1C1917]">Iniciar sesión</h1>
          <p className="text-sm text-[#57534E] mt-1">
            Ingresá a {BRAND.nombre} con tu cuenta de cliente, caja, cocina o administrador
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div>
            <label htmlFor="login-email" className="block text-sm font-semibold mb-1">
              Correo electrónico*
            </label>
            <input
              id="login-email"
              type="email"
              maxLength={100}
              autoComplete="email"
              placeholder="Ej: sofia.martinez@demo.com"
              className="w-full rounded-xl border border-[#D6D3D1] px-3.5 py-2.5 text-sm placeholder:text-[#A8A29E] focus:outline-none focus:ring-2 focus:ring-[#C2410C]"
              {...register("email", {
                required: "El correo electrónico es obligatorio",
                pattern: {
                  value: REGEX_EMAIL,
                  message: "Ingresá un formato de correo válido",
                },
              })}
            />
            {errors.email && <p className="text-red-600 text-xs mt-1">{errors.email.message}</p>}
          </div>

          <div>
            <label htmlFor="login-password" className="block text-sm font-semibold mb-1">
              Contraseña*
            </label>
            <div className="relative">
              <input
                id="login-password"
                type={mostrarPassword ? "text" : "password"}
                maxLength={50}
                autoComplete="current-password"
                placeholder="Ingresá tu contraseña"
                className="w-full rounded-xl border border-[#D6D3D1] px-3.5 py-2.5 pr-11 text-sm placeholder:text-[#A8A29E] focus:outline-none focus:ring-2 focus:ring-[#C2410C]"
                {...register("password", {
                  required: "La contraseña es obligatoria",
                })}
              />
              <button
                type="button"
                onClick={() => setMostrarPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#78716C] hover:text-[#1C1917] cursor-pointer"
                aria-label={mostrarPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
              >
                {mostrarPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {errors.password && (
              <p className="text-red-600 text-xs mt-1">{errors.password.message}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={enviando}
            className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl font-semibold text-white bg-[#C2410C] hover:bg-[#9A3412] disabled:opacity-60 transition-colors cursor-pointer"
          >
            <LogIn className="w-4 h-4" aria-hidden="true" />
            {enviando ? "Verificando..." : "Ingresar"}
          </button>
        </form>

        <div className="mt-6 pt-5 border-t border-[#E7E5E4] text-center space-y-2 text-sm">
          <p className="text-[#57534E]">
            ¿Es tu primera vez en {BRAND.nombre}?{" "}
            <Link to="/registro" className="font-semibold text-[#C2410C] hover:underline">
              Crear cuenta de cliente
            </Link>
          </p>
          <p className="text-xs text-[#78716C]">
            ¿Tenés un código de verificación pendiente?{" "}
            <Link to="/verificar-cuenta" className="font-semibold text-[#1C1917] hover:underline">
              Verificar cuenta
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
};

export default Login;
