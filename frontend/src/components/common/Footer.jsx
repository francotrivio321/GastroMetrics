import { Link } from "react-router-dom";
import { MapPin, Phone, Mail, UtensilsCrossed } from "lucide-react";
import { BRAND } from "../../config/brand";

const Footer = ({ usuarioLogueado }) => {
  const esCliente = usuarioLogueado?.rol === "cliente";

  return (
    <footer
      className={`bg-[#1C1917] text-[#D6D3D1] border-t border-[#292524] ${
        esCliente ? "pb-24 md:pb-8" : "pb-8"
      }`}
    >
      <div className="max-w-6xl mx-auto px-4 pt-10 grid grid-cols-1 md:grid-cols-3 gap-8">
        <div>
          <div className="flex items-center gap-2 text-white font-bold text-lg mb-3">
            <span className="w-8 h-8 rounded-lg bg-[#C2410C] flex items-center justify-center">
              <UtensilsCrossed className="w-4 h-4 text-white" aria-hidden="true" />
            </span>
            <span>{BRAND.nombre}</span>
          </div>
          <p className="text-sm text-[#A8A29E] leading-relaxed">{BRAND.descripcion}</p>
        </div>

        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wider text-white mb-3">
            Navegación
          </h2>
          <ul className="space-y-2 text-sm">
            <li>
              <Link to="/" className="hover:text-[#FB923C] transition-colors">
                Inicio
              </Link>
            </li>
            <li>
              <Link to="/acerca-de" className="hover:text-[#FB923C] transition-colors">
                Acerca de nosotros
              </Link>
            </li>
            <li>
              <Link to="/contacto" className="hover:text-[#FB923C] transition-colors">
                Contacto y Ubicación
              </Link>
            </li>
            {!usuarioLogueado && (
              <li>
                <Link to="/login" className="hover:text-[#FB923C] transition-colors">
                  Iniciar sesión / Registrarse
                </Link>
              </li>
            )}
          </ul>
        </div>

        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wider text-white mb-3">
            Contacto
          </h2>
          <ul className="space-y-2.5 text-sm text-[#A8A29E]">
            <li className="flex items-start gap-2">
              <MapPin className="w-4 h-4 text-[#EA580C] shrink-0 mt-0.5" aria-hidden="true" />
              <span>{BRAND.direccion}</span>
            </li>
            <li className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-[#EA580C] shrink-0" aria-hidden="true" />
              <span>{BRAND.telefono}</span>
            </li>
            <li className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-[#EA580C] shrink-0" aria-hidden="true" />
              <span>{BRAND.email}</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 mt-8 pt-6 border-t border-[#292524] flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#78716C]">
        <p>© {new Date().getFullYear()} {BRAND.nombre}. Todos los derechos reservados.</p>
        <p>{BRAND.horarios}</p>
      </div>
    </footer>
  );
};

export default Footer;
