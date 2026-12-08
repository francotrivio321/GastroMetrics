import { Link } from "react-router-dom";
import { ArrowRight, QrCode, ShoppingBag, Sparkles, UtensilsCrossed } from "lucide-react";
import { BRAND } from "../../config/brand";
import { obtenerRutaPorRol } from "../../helpers/validaciones";

const Inicio = ({ usuarioLogueado }) => {
  const rutaAcceso = usuarioLogueado ? obtenerRutaPorRol(usuarioLogueado.rol) : "/login";

  return (
    <div className="space-y-12 py-6 sm:py-10">
      {/* Hero Mobile-First */}
      <section className="relative overflow-hidden rounded-3xl bg-[#1C1917] text-white shadow-xl">
        <img
          src="https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1400&q=80"
          alt="Salón principal del restaurante RestoMetrics"
          className="absolute inset-0 w-full h-full object-cover opacity-35"
        />
        <div className="relative z-10 px-6 py-12 sm:px-12 sm:py-16 max-w-2xl">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#C2410C]/90 text-white mb-4">
            <QrCode className="w-3.5 h-3.5" aria-hidden="true" />
            Pedidos inteligentes desde tu mesa
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight">
            Bienvenido a <span className="text-[#FB923C]">{BRAND.nombre}</span>
          </h1>
          <p className="mt-4 text-sm sm:text-lg text-[#E7E5E4] leading-relaxed">
            {BRAND.slogan} {BRAND.descripcion}
          </p>
          <div className="mt-7 flex flex-col sm:flex-row gap-3">
            <Link
              to={rutaAcceso}
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl font-semibold bg-[#C2410C] hover:bg-[#9A3412] text-white shadow-lg transition-colors"
            >
              {usuarioLogueado ? "Ir a mi panel" : "Ingresar para pedir"}
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
            <Link
              to="/contacto"
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl font-semibold bg-white/10 hover:bg-white/20 text-white border border-white/25 transition-colors"
            >
              Ubicación y contacto
            </Link>
          </div>
        </div>
      </section>

      {/* Cómo funciona el flujo QR */}
      <section aria-labelledby="como-funciona">
        <div className="text-center max-w-xl mx-auto mb-8">
          <h2 id="como-funciona" className="text-2xl sm:text-3xl font-bold text-[#1C1917]">
            ¿Cómo pedir en {BRAND.nombre}?
          </h2>
          <p className="text-sm sm:text-base text-[#57534E] mt-2">
            Nuestros mozos se enfocan en acercarte cada plato caliente y a tiempo; vos armás el pedido
            directo desde tu celular.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <article className="bg-white rounded-2xl p-6 border border-[#E7E5E4] shadow-xs">
            <div className="w-11 h-11 rounded-xl bg-orange-100 text-[#C2410C] flex items-center justify-center mb-4">
              <QrCode className="w-6 h-6" aria-hidden="true" />
            </div>
            <h3 className="font-bold text-lg text-[#1C1917]">1. Escaneá e ingresá</h3>
            <p className="text-sm text-[#57534E] mt-2">
              Iniciá sesión con tu cuenta o registrate en segundos e indicá el número de mesa en el
              que estás sentado.
            </p>
          </article>

          <article className="bg-white rounded-2xl p-6 border border-[#E7E5E4] shadow-xs">
            <div className="w-11 h-11 rounded-xl bg-orange-100 text-[#C2410C] flex items-center justify-center mb-4">
              <ShoppingBag className="w-6 h-6" aria-hidden="true" />
            </div>
            <h3 className="font-bold text-lg text-[#1C1917]">2. Armá tu carrito</h3>
            <p className="text-sm text-[#57534E] mt-2">
              Consultá la carta actualizada en tiempo real, mirá ingredientes y opciones veganas,
              vegetarianas o sin TACC.
            </p>
          </article>

          <article className="bg-white rounded-2xl p-6 border border-[#E7E5E4] shadow-xs">
            <div className="w-11 h-11 rounded-xl bg-orange-100 text-[#C2410C] flex items-center justify-center mb-4">
              <UtensilsCrossed className="w-6 h-6" aria-hidden="true" />
            </div>
            <h3 className="font-bold text-lg text-[#1C1917]">3. Confirmá y disfrutá</h3>
            <p className="text-sm text-[#57534E] mt-2">
              Cerrá tu pedido para cocina o pagá con Mercado Pago. Seguí el estado en pantalla y
              pedí otra ronda cuando quieras.
            </p>
          </article>
        </div>
      </section>

      {/* Banner inferior hacia Acerca de */}
      <section className="bg-white rounded-3xl p-6 sm:p-10 border border-[#E7E5E4] flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="max-w-xl">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#C2410C]">
            <Sparkles className="w-4 h-4" aria-hidden="true" />
            Nuestra historia
          </span>
          <h2 className="text-2xl font-bold text-[#1C1917] mt-1">
            Conocé al equipo detrás de {BRAND.nombre}
          </h2>
          <p className="text-sm sm:text-base text-[#57534E] mt-2">{BRAND.fraseEquipo}</p>
        </div>
        <Link
          to="/acerca-de"
          className="shrink-0 px-6 py-3 rounded-xl font-semibold bg-[#1C1917] hover:bg-[#292524] text-white transition-colors"
        >
          Ver equipo
        </Link>
      </section>
    </div>
  );
};

export default Inicio;
