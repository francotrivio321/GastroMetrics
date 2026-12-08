import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { LogOut, Receipt, Save, ShoppingBag, User } from "lucide-react";
import Swal from "sweetalert2";
import {
  actualizarPerfil,
  logoutUsuario,
  obtenerMisPedidos,
} from "../../../helpers/queries";
import {
  formatearMoneda,
  REGEX_EMAIL,
  REGEX_PASSWORD,
} from "../../../helpers/validaciones";
import { usePedido } from "../../../context/PedidoContext";

// US 005: Panel de cuenta del cliente (ver datos, modificar nombre/email/clave, cantidad de pedidos y cierre de sesión como acción más visible)
const Cuenta = ({ usuarioLogueado, setUsuarioLogueado }) => {
  const [guardando, setGuardando] = useState(false);
  const [historial, setHistorial] = useState([]);
  const navegacion = useNavigate();
  const { limpiarEstadoLocal } = usePedido();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: {
      nombre: usuarioLogueado?.nombre || "",
      email: usuarioLogueado?.email || "",
      passwordActual: "",
      passwordNueva: "",
    },
  });

  useEffect(() => {
    reset({
      nombre: usuarioLogueado?.nombre || "",
      email: usuarioLogueado?.email || "",
      passwordActual: "",
      passwordNueva: "",
    });
  }, [usuarioLogueado, reset]);

  useEffect(() => {
    const cargarHistorial = async () => {
      const res = await obtenerMisPedidos();
      if (res.status === 200) {
        setHistorial(await res.json());
      }
    };
    cargarHistorial();
  }, []);

  const manejarLogout = async () => {
    const confirm = await Swal.fire({
      title: "¿Cerrar sesión?",
      text: "Al volver a ingresar deberás indicar nuevamente tu número de mesa.",
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Sí, cerrar sesión",
      cancelButtonText: "Cancelar",
      confirmButtonColor: "#B91C1C",
    });

    if (!confirm.isConfirmed) return;

    await logoutUsuario();
    limpiarEstadoLocal();
    setUsuarioLogueado(null);
    navegacion("/", { replace: true });
  };

  const onSubmit = async (data) => {
    setGuardando(true);
    try {
      const payload = {
        nombre: data.nombre,
        email: data.email,
      };
      if (data.passwordNueva) {
        payload.passwordActual = data.passwordActual;
        payload.passwordNueva = data.passwordNueva;
      }

      const res = await actualizarPerfil(payload);
      const body = await res.json().catch(() => ({}));
      if (res.status === 200 && body.usuario) {
        setUsuarioLogueado(body.usuario);
        reset({
          nombre: body.usuario.nombre,
          email: body.usuario.email,
          passwordActual: "",
          passwordNueva: "",
        });
        Swal.fire({
          title: "Datos actualizados",
          text: body.mensaje,
          icon: "success",
          confirmButtonColor: "#C2410C",
        });
      } else {
        Swal.fire("Error", body.mensaje || "No se pudieron guardar los cambios", "error");
      }
    } finally {
      setGuardando(false);
    }
  };

  return (
    <section className="py-6 space-y-6 max-w-3xl mx-auto">
      {/* Cabecera + Botón de Cerrar Sesión como opción más visible (US 005) */}
      <div className="bg-[#1C1917] text-white rounded-3xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-md">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-[#C2410C] flex items-center justify-center shrink-0">
            <User className="w-7 h-7 text-white" aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold">{usuarioLogueado?.nombre}</h1>
            <p className="text-sm text-[#D6D3D1]">{usuarioLogueado?.email}</p>
            <p className="mt-1 inline-flex items-center gap-1.5 text-xs font-bold text-[#FB923C]">
              <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
              Pedidos realizados: {usuarioLogueado?.pedidosRealizados ?? 0}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={manejarLogout}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl font-bold text-white bg-red-600 hover:bg-red-700 shadow-lg transition-colors cursor-pointer"
        >
          <LogOut className="w-5 h-5" aria-hidden="true" />
          Cerrar sesión
        </button>
      </div>

      {/* Edición de datos personales (nombre + EXTRAS email y contraseña) */}
      <div className="bg-white rounded-2xl p-6 border border-[#E7E5E4]">
        <h2 className="text-xl font-bold text-[#1C1917] mb-4">Configuración de mi cuenta</h2>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="cuenta-nombre" className="block text-sm font-semibold mb-1">
                Nombre completo*
              </label>
              <input
                id="cuenta-nombre"
                type="text"
                maxLength={100}
                className="w-full rounded-xl border border-[#D6D3D1] px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#C2410C]"
                {...register("nombre", {
                  required: "El nombre es obligatorio",
                  minLength: { value: 3, message: "Mínimo 3 caracteres" },
                  maxLength: { value: 100, message: "Máximo 100 caracteres" },
                })}
              />
              {errors.nombre && (
                <p className="text-red-600 text-xs mt-1">{errors.nombre.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="cuenta-email" className="block text-sm font-semibold mb-1">
                Correo electrónico*
              </label>
              <input
                id="cuenta-email"
                type="email"
                maxLength={100}
                className="w-full rounded-xl border border-[#D6D3D1] px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#C2410C]"
                {...register("email", {
                  required: "El correo electrónico es obligatorio",
                  pattern: { value: REGEX_EMAIL, message: "Formato de correo inválido" },
                })}
              />
              {errors.email && <p className="text-red-600 text-xs mt-1">{errors.email.message}</p>}
            </div>
          </div>

          <div className="pt-3 border-t border-[#E7E5E4]">
            <p className="text-xs font-bold uppercase tracking-wider text-[#78716C] mb-3">
              Cambiar contraseña (opcional)
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="cuenta-pass-actual" className="block text-sm font-semibold mb-1">
                  Contraseña actual
                </label>
                <input
                  id="cuenta-pass-actual"
                  type="password"
                  maxLength={50}
                  placeholder="Solo si querés cambiarla"
                  className="w-full rounded-xl border border-[#D6D3D1] px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#C2410C]"
                  {...register("passwordActual")}
                />
              </div>

              <div>
                <label htmlFor="cuenta-pass-nueva" className="block text-sm font-semibold mb-1">
                  Nueva contraseña
                </label>
                <input
                  id="cuenta-pass-nueva"
                  type="password"
                  maxLength={18}
                  placeholder="8-18 chars, mayús, minús, 2 nº, símbolo"
                  className="w-full rounded-xl border border-[#D6D3D1] px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#C2410C]"
                  {...register("passwordNueva", {
                    validate: (val) =>
                      !val ||
                      REGEX_PASSWORD.test(val) ||
                      "Debe tener 8-18 chars, 1 mayúscula, 1 minúscula, 2 dígitos y 1 símbolo",
                  })}
                />
                {errors.passwordNueva && (
                  <p className="text-red-600 text-xs mt-1">{errors.passwordNueva.message}</p>
                )}
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={guardando}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-white bg-[#C2410C] hover:bg-[#9A3412] disabled:opacity-60 transition-colors cursor-pointer"
          >
            <Save className="w-4 h-4" aria-hidden="true" />
            {guardando ? "Guardando..." : "Guardar cambios"}
          </button>
        </form>
      </div>

      {/* Historial de pedidos recientes */}
      <div className="bg-white rounded-2xl p-6 border border-[#E7E5E4]">
        <h2 className="text-lg font-bold text-[#1C1917] flex items-center gap-2 mb-4">
          <Receipt className="w-5 h-5 text-[#C2410C]" aria-hidden="true" />
          Historial de pedidos
        </h2>
        {historial.length === 0 ? (
          <p className="text-sm text-[#57534E]">Aún no realizaste pedidos con tu cuenta.</p>
        ) : (
          <div className="space-y-3">
            {historial.map((orden) => (
              <article
                key={orden._id}
                className="p-4 rounded-xl bg-[#FAF7F2] border border-[#E7E5E4] flex flex-col sm:flex-row sm:items-center justify-between gap-2"
              >
                <div>
                  <p className="font-bold text-sm text-[#1C1917]">
                    Mesa #{orden.numeroMesa} ·{" "}
                    {new Date(orden.createdAt).toLocaleDateString("es-AR", {
                      day: "2-digit",
                      month: "short",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                  <p className="text-xs text-[#57534E] mt-0.5">
                    {orden.items.map((it) => `${it.cantidad}x ${it.nombre}`).join(", ")}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-bold capitalize bg-emerald-100 text-emerald-800">
                    {orden.estado}
                  </span>
                  <span className="font-extrabold text-[#C2410C]">
                    {formatearMoneda(orden.montoTotal)}
                  </span>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default Cuenta;
