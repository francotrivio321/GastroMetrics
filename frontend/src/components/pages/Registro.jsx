import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { Check, Circle, Eye, EyeOff, UserPlus } from "lucide-react";
import Swal from "sweetalert2";
import {
  evaluarRequisitosPassword,
  REGEX_EMAIL,
  REGEX_PASSWORD,
} from "../../helpers/validaciones";
import { registrarUsuario } from "../../helpers/queries";

const Registro = () => {
  const [mostrarPassword, setMostrarPassword] = useState(false);
  const [mostrarConfirmar, setMostrarConfirmar] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const navegacion = useNavigate();

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm();

  const passwordActual = watch("password", "");
  const requisitos = evaluarRequisitosPassword(passwordActual);

  const onSubmit = async (data) => {
    setEnviando(true);
    try {
      const res = await registrarUsuario({
        nombre: data.nombre,
        email: data.email,
        password: data.password,
      });
      const body = await res.json().catch(() => ({}));

      if (res.status === 201) {
        await Swal.fire({
          title: "¡Cuenta creada!",
          text:
            body.mensaje ||
            "Te enviamos un código de 6 dígitos por correo para verificar tu cuenta.",
          icon: "success",
          confirmButtonColor: "#C2410C",
        });
        navegacion("/verificar-cuenta", { state: { email: data.email } });
      } else {
        Swal.fire("No se pudo registrar", body.mensaje || "Revisá los datos ingresados", "error");
      }
    } catch {
      Swal.fire("Error de conexión", "No pudimos comunicarnos con el servidor", "error");
    } finally {
      setEnviando(false);
    }
  };

  return (
    <section className="py-10 flex justify-center">
      <div className="w-full max-w-md bg-white rounded-2xl p-6 sm:p-8 border border-[#E7E5E4] shadow-sm">
        <div className="text-center mb-6">
          <div className="w-12 h-12 rounded-2xl bg-[#C2410C] text-white flex items-center justify-center mx-auto mb-3">
            <UserPlus className="w-6 h-6" aria-hidden="true" />
          </div>
          <h1 className="text-2xl font-extrabold text-[#1C1917]">Crear cuenta</h1>
          <p className="text-sm text-[#57534E] mt-1">
            Registrate como cliente para pedir desde tu mesa en segundos
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div>
            <label htmlFor="registro-nombre" className="block text-sm font-semibold mb-1">
              Nombre completo*
            </label>
            <input
              id="registro-nombre"
              type="text"
              maxLength={100}
              placeholder="Ej: Sofía Martínez"
              className="w-full rounded-xl border border-[#D6D3D1] px-3.5 py-2.5 text-sm placeholder:text-[#A8A29E] focus:outline-none focus:ring-2 focus:ring-[#C2410C]"
              {...register("nombre", {
                required: "El nombre completo es obligatorio",
                minLength: { value: 3, message: "Debe tener al menos 3 caracteres" },
                maxLength: { value: 100, message: "Máximo 100 caracteres" },
              })}
            />
            {errors.nombre && <p className="text-red-600 text-xs mt-1">{errors.nombre.message}</p>}
          </div>

          <div>
            <label htmlFor="registro-email" className="block text-sm font-semibold mb-1">
              Dirección de correo electrónico*
            </label>
            <input
              id="registro-email"
              type="email"
              maxLength={100}
              placeholder="Ej: sofia@correo.com"
              className="w-full rounded-xl border border-[#D6D3D1] px-3.5 py-2.5 text-sm placeholder:text-[#A8A29E] focus:outline-none focus:ring-2 focus:ring-[#C2410C]"
              {...register("email", {
                required: "El correo electrónico es obligatorio",
                pattern: {
                  value: REGEX_EMAIL,
                  message: "Ingresá un formato de correo electrónico válido",
                },
              })}
            />
            {errors.email && <p className="text-red-600 text-xs mt-1">{errors.email.message}</p>}
          </div>

          <div>
            <label htmlFor="registro-password" className="block text-sm font-semibold mb-1">
              Contraseña*
            </label>
            <div className="relative">
              <input
                id="registro-password"
                type={mostrarPassword ? "text" : "password"}
                maxLength={18}
                placeholder="Creá una contraseña segura"
                className="w-full rounded-xl border border-[#D6D3D1] px-3.5 py-2.5 pr-11 text-sm placeholder:text-[#A8A29E] focus:outline-none focus:ring-2 focus:ring-[#C2410C]"
                {...register("password", {
                  required: "La contraseña es obligatoria",
                  pattern: {
                    value: REGEX_PASSWORD,
                    message: "La contraseña no cumple con todos los requisitos de seguridad",
                  },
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

            {/* Checklist interactivo en tiempo real */}
            <ul className="mt-2.5 space-y-1 bg-[#FAF7F2] rounded-xl p-3 border border-[#E7E5E4]">
              {requisitos.map((req) => (
                <li
                  key={req.etiqueta}
                  className={`flex items-center gap-2 text-xs ${
                    req.cumple ? "text-emerald-700 font-semibold" : "text-[#78716C]"
                  }`}
                >
                  {req.cumple ? (
                    <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  ) : (
                    <Circle className="w-3 h-3 shrink-0" aria-hidden="true" />
                  )}
                  <span>{req.etiqueta}</span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <label htmlFor="registro-confirmar" className="block text-sm font-semibold mb-1">
              Confirmar contraseña*
            </label>
            <div className="relative">
              <input
                id="registro-confirmar"
                type={mostrarConfirmar ? "text" : "password"}
                maxLength={18}
                placeholder="Repetí tu contraseña"
                className="w-full rounded-xl border border-[#D6D3D1] px-3.5 py-2.5 pr-11 text-sm placeholder:text-[#A8A29E] focus:outline-none focus:ring-2 focus:ring-[#C2410C]"
                {...register("confirmarPassword", {
                  required: "Debés confirmar la contraseña",
                  validate: (valor) =>
                    valor === passwordActual || "Las contraseñas no coinciden",
                })}
              />
              <button
                type="button"
                onClick={() => setMostrarConfirmar((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#78716C] hover:text-[#1C1917] cursor-pointer"
                aria-label={mostrarConfirmar ? "Ocultar confirmación" : "Mostrar confirmación"}
              >
                {mostrarConfirmar ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {errors.confirmarPassword && (
              <p className="text-red-600 text-xs mt-1">{errors.confirmarPassword.message}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={enviando}
            className="w-full py-3 rounded-xl font-semibold text-white bg-[#C2410C] hover:bg-[#9A3412] disabled:opacity-60 transition-colors cursor-pointer"
          >
            {enviando ? "Creando cuenta..." : "Registrarme"}
          </button>
        </form>

        <p className="mt-6 pt-5 border-t border-[#E7E5E4] text-center text-sm text-[#57534E]">
          ¿Ya tenés cuenta?{" "}
          <Link to="/login" className="font-semibold text-[#C2410C] hover:underline">
            Iniciar sesión
          </Link>
        </p>
      </div>
    </section>
  );
};

export default Registro;
