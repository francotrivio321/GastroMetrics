import { useState } from "react";
import { useForm } from "react-hook-form";
import { Clock, ExternalLink, Mail, MapPin, Phone, Send } from "lucide-react";
import Swal from "sweetalert2";
import { BRAND } from "../../config/brand";
import { REGEX_EMAIL } from "../../helpers/validaciones";
import { enviarFormularioContacto } from "../../helpers/queries";

const Contacto = () => {
  const [enviando, setEnviando] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm();

  const onSubmit = async (data) => {
    setEnviando(true);
    try {
      const res = await enviarFormularioContacto(data);
      const body = await res.json().catch(() => ({}));
      if (res.status === 200) {
        Swal.fire({
          title: "¡Consulta enviada!",
          text: body.mensaje || "Recibimos tu mensaje y te enviamos una confirmación por correo.",
          icon: "success",
          confirmButtonColor: "#C2410C",
        });
        reset();
      } else {
        Swal.fire("Error", body.mensaje || "Revisá los datos ingresados", "error");
      }
    } catch {
      Swal.fire("Error de conexión", "No pudimos comunicarnos con el servidor", "error");
    } finally {
      setEnviando(false);
    }
  };

  return (
    <section className="py-8 space-y-8">
      <div className="max-w-2xl">
        <h1 className="text-3xl font-extrabold text-[#1C1917]">Contacto y Ubicación</h1>
        <p className="text-[#57534E] mt-2">
          ¿Tenés dudas sobre eventos, reservas grupales o nuestra carta? Escribinos y recibí una
          confirmación inmediata en tu correo.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
        {/* Formulario de contacto */}
        <div className="bg-white rounded-2xl p-6 border border-[#E7E5E4] shadow-xs">
          <h2 className="text-xl font-bold text-[#1C1917] mb-5">Envianos tu consulta</h2>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
            <div>
              <label htmlFor="contacto-nombre" className="block text-sm font-semibold mb-1">
                Nombre completo*
              </label>
              <input
                id="contacto-nombre"
                type="text"
                maxLength={80}
                placeholder="Ej: Ana García"
                className="w-full rounded-xl border border-[#D6D3D1] px-3.5 py-2.5 text-sm placeholder:text-[#A8A29E] focus:outline-none focus:ring-2 focus:ring-[#C2410C]"
                {...register("nombre", {
                  required: "El nombre es obligatorio",
                  minLength: { value: 3, message: "Debe tener al menos 3 caracteres" },
                  maxLength: { value: 80, message: "Máximo 80 caracteres" },
                })}
              />
              {errors.nombre && (
                <p className="text-red-600 text-xs mt-1">{errors.nombre.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="contacto-email" className="block text-sm font-semibold mb-1">
                Correo electrónico*
              </label>
              <input
                id="contacto-email"
                type="email"
                maxLength={100}
                placeholder="Ej: ana@correo.com"
                className="w-full rounded-xl border border-[#D6D3D1] px-3.5 py-2.5 text-sm placeholder:text-[#A8A29E] focus:outline-none focus:ring-2 focus:ring-[#C2410C]"
                {...register("email", {
                  required: "El correo electrónico es obligatorio",
                  pattern: {
                    value: REGEX_EMAIL,
                    message: "Ingresá un formato de correo válido",
                  },
                })}
              />
              {errors.email && (
                <p className="text-red-600 text-xs mt-1">{errors.email.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="contacto-asunto" className="block text-sm font-semibold mb-1">
                Asunto*
              </label>
              <input
                id="contacto-asunto"
                type="text"
                maxLength={120}
                placeholder="Ej: Consulta por menú sin TACC"
                className="w-full rounded-xl border border-[#D6D3D1] px-3.5 py-2.5 text-sm placeholder:text-[#A8A29E] focus:outline-none focus:ring-2 focus:ring-[#C2410C]"
                {...register("asunto", {
                  required: "El asunto es obligatorio",
                  minLength: { value: 4, message: "Debe tener al menos 4 caracteres" },
                  maxLength: { value: 120, message: "Máximo 120 caracteres" },
                })}
              />
              {errors.asunto && (
                <p className="text-red-600 text-xs mt-1">{errors.asunto.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="contacto-mensaje" className="block text-sm font-semibold mb-1">
                Mensaje*
              </label>
              <textarea
                id="contacto-mensaje"
                rows={4}
                maxLength={600}
                placeholder="Contanos en qué podemos ayudarte..."
                className="w-full rounded-xl border border-[#D6D3D1] px-3.5 py-2.5 text-sm placeholder:text-[#A8A29E] focus:outline-none focus:ring-2 focus:ring-[#C2410C]"
                {...register("mensaje", {
                  required: "El mensaje es obligatorio",
                  minLength: { value: 10, message: "Debe tener al menos 10 caracteres" },
                  maxLength: { value: 600, message: "Máximo 600 caracteres" },
                })}
              />
              {errors.mensaje && (
                <p className="text-red-600 text-xs mt-1">{errors.mensaje.message}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={enviando}
              className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl font-semibold text-white bg-[#C2410C] hover:bg-[#9A3412] disabled:opacity-60 transition-colors cursor-pointer"
            >
              <Send className="w-4 h-4" aria-hidden="true" />
              {enviando ? "Enviando consulta..." : "Enviar consulta"}
            </button>
          </form>
        </div>

        {/* Mapa funcional + Información */}
        <div className="space-y-5">
          <div className="bg-white rounded-2xl overflow-hidden border border-[#E7E5E4] shadow-xs">
            <iframe
              title={`Mapa de ubicación de ${BRAND.nombre}`}
              src={BRAND.mapaEmbedUrl}
              className="w-full h-72 border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
            <div className="p-4 flex items-center justify-between gap-3 bg-[#FAF7F2] border-t border-[#E7E5E4]">
              <span className="text-xs sm:text-sm font-medium text-[#1C1917]">
                {BRAND.direccion}
              </span>
              <a
                href={BRAND.mapaExternoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="shrink-0 inline-flex items-center gap-1 text-xs font-semibold text-[#C2410C] hover:underline"
              >
                Ver mapa
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-[#E7E5E4] space-y-3 text-sm">
            <h2 className="font-bold text-base text-[#1C1917]">Información del local</h2>
            <p className="flex items-start gap-2.5 text-[#57534E]">
              <MapPin className="w-4 h-4 text-[#C2410C] shrink-0 mt-0.5" aria-hidden="true" />
              <span>{BRAND.direccion}</span>
            </p>
            <p className="flex items-center gap-2.5 text-[#57534E]">
              <Phone className="w-4 h-4 text-[#C2410C] shrink-0" aria-hidden="true" />
              <span>{BRAND.telefono}</span>
            </p>
            <p className="flex items-center gap-2.5 text-[#57534E]">
              <Mail className="w-4 h-4 text-[#C2410C] shrink-0" aria-hidden="true" />
              <span>{BRAND.email}</span>
            </p>
            <p className="flex items-center gap-2.5 text-[#57534E]">
              <Clock className="w-4 h-4 text-[#C2410C] shrink-0" aria-hidden="true" />
              <span>{BRAND.horarios}</span>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Contacto;
