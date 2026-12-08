import { useEffect } from "react";
import { Link } from "react-router-dom";
import { CheckCircle2, Clock, XCircle } from "lucide-react";
import { usePedido } from "../../../context/PedidoContext";

const CONFIG_ESTADO = {
  exito: {
    titulo: "¡Pago aprobado y pedido confirmado!",
    descripcion:
      "Recibimos tu pago a través de Mercado Pago. Tu pedido ya fue enviado a cocina y el mozo lo acercará a tu mesa.",
    icono: CheckCircle2,
    color: "text-emerald-600 bg-emerald-100",
  },
  pendiente: {
    titulo: "Pago en revisión",
    descripcion:
      "Tu pago quedó en estado pendiente. Apenas Mercado Pago lo confirme, actualizaremos tu pedido automáticamente.",
    icono: Clock,
    color: "text-amber-600 bg-amber-100",
  },
  fallo: {
    titulo: "No se pudo completar el pago",
    descripcion:
      "El pago fue rechazado o cancelado. Tu carrito sigue guardado para que puedas reintentar o concluir el pedido en mesa.",
    icono: XCircle,
    color: "text-red-600 bg-red-100",
  },
};

const ResultadoPago = ({ estado = "exito" }) => {
  const { cargarCarrito } = usePedido();
  const cfg = CONFIG_ESTADO[estado] || CONFIG_ESTADO.exito;
  const Icono = cfg.icono;

  useEffect(() => {
    cargarCarrito();
  }, [cargarCarrito]);

  return (
    <section className="py-12 flex justify-center">
      <div className="w-full max-w-md bg-white rounded-3xl p-8 border border-[#E7E5E4] text-center shadow-sm space-y-4">
        <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mx-auto ${cfg.color}`}>
          <Icono className="w-9 h-9" aria-hidden="true" />
        </div>
        <h1 className="text-2xl font-extrabold text-[#1C1917]">{cfg.titulo}</h1>
        <p className="text-sm text-[#57534E] leading-relaxed">{cfg.descripcion}</p>
        <div className="pt-3 flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            to="/menu"
            className="px-5 py-3 rounded-xl font-semibold bg-[#C2410C] hover:bg-[#9A3412] text-white"
          >
            Volver a la carta
          </Link>
          <Link
            to="/pedido"
            className="px-5 py-3 rounded-xl font-semibold border border-[#D6D3D1] hover:bg-[#FAF7F2] text-[#1C1917]"
          >
            Ver mi pedido
          </Link>
        </div>
      </div>
    </section>
  );
};

export default ResultadoPago;
