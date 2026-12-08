import { Link } from "react-router-dom";
import { Home, UtensilsCrossed } from "lucide-react";

const Error404 = () => {
  return (
    <section className="py-16 flex flex-col items-center justify-center text-center px-4">
      <div className="w-20 h-20 rounded-3xl bg-orange-100 text-[#C2410C] flex items-center justify-center mb-5">
        <UtensilsCrossed className="w-10 h-10" aria-hidden="true" />
      </div>
      <p className="text-sm font-bold uppercase tracking-widest text-[#C2410C]">Error 404</p>
      <h1 className="text-3xl sm:text-4xl font-extrabold text-[#1C1917] mt-2">
        Esta mesa no existe en nuestro salón
      </h1>
      <p className="text-[#57534E] max-w-md mt-3">
        La ruta que intentaste visitar no se encuentra disponible o fue movida. Volvé al inicio para
        continuar navegando.
      </p>
      <Link
        to="/"
        className="mt-6 inline-flex items-center gap-2 px-6 py-3 rounded-xl font-semibold bg-[#C2410C] hover:bg-[#9A3412] text-white transition-colors"
      >
        <Home className="w-4 h-4" aria-hidden="true" />
        Volver al inicio
      </Link>
    </section>
  );
};

export default Error404;
