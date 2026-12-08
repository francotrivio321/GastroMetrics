import { BRAND } from "../../config/brand";

const AcercaDe = () => {
  return (
    <section className="py-8 space-y-10">
      <div className="max-w-3xl mx-auto text-center space-y-4">
        <span className="inline-block px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-orange-100 text-[#C2410C]">
          Acerca de nosotros
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-[#1C1917]">
          El equipo que da vida a {BRAND.nombre}
        </h1>
        <p className="text-[#57534E] text-base sm:text-lg leading-relaxed">
          {BRAND.descripcion}
        </p>
        <blockquote className="bg-white rounded-2xl p-6 border border-[#E7E5E4] shadow-xs italic text-[#1C1917] font-medium">
          “{BRAND.fraseEquipo}”
        </blockquote>
      </div>

      {/* US 001: Galería de integrantes con imagen circular y nombre */}
      <div>
        <h2 className="text-xl sm:text-2xl font-bold text-[#1C1917] text-center mb-6">
          Nuestro equipo
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {BRAND.equipo.map((miembro) => (
            <article
              key={miembro.nombre}
              className="bg-white rounded-2xl p-6 border border-[#E7E5E4] shadow-xs flex flex-col items-center text-center hover:shadow-md transition-shadow"
            >
              <img
                src={miembro.avatar}
                alt={`Foto de ${miembro.nombre}, ${miembro.rol}`}
                className="w-28 h-28 rounded-full object-cover ring-4 ring-orange-100 mb-4"
              />
              <h3 className="font-bold text-lg text-[#1C1917]">{miembro.nombre}</h3>
              <p className="text-sm text-[#C2410C] font-medium mt-1">{miembro.rol}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};

export default AcercaDe;
