import { createContext, useCallback, useContext, useEffect, useState } from "react";
import Swal from "sweetalert2";
import {
  agregarProductoCarrito,
  asignarNumeroMesa,
  crearOrden,
  eliminarProductoCarrito,
  iniciarNuevoPedido,
  obtenerCarrito,
  restarUnidadCarrito,
} from "../helpers/queries";

const PedidoContext = createContext(null);

const CARRITO_VACIO = {
  numeroMesa: null,
  estadoPedido: "En espera",
  items: [],
  total: 0,
  cantidadTotal: 0,
};

export const PedidoProvider = ({ usuarioLogueado, refrescarUsuario, children }) => {
  const [carrito, setCarrito] = useState(CARRITO_VACIO);
  const [cargandoCarrito, setCargandoCarrito] = useState(false);
  const [drawerAbierto, setDrawerAbierto] = useState(false);

  const esCliente = usuarioLogueado?.rol === "cliente";

  const cargarCarrito = useCallback(async () => {
    if (!esCliente) {
      setCarrito(CARRITO_VACIO);
      return;
    }
    setCargandoCarrito(true);
    try {
      const res = await obtenerCarrito();
      if (res.status === 200) {
        const data = await res.json();
        setCarrito(data);
      }
    } finally {
      setCargandoCarrito(false);
    }
  }, [esCliente]);

  useEffect(() => {
    cargarCarrito();
  }, [cargarCarrito]);

  const guardarMesa = async (numeroMesa) => {
    const res = await asignarNumeroMesa(numeroMesa);
    const data = await res.json().catch(() => ({}));
    if (res.status === 200 && data.carrito) {
      setCarrito(data.carrito);
      return { ok: true };
    }
    return { ok: false, mensaje: data.mensaje || "No se pudo guardar el número de mesa" };
  };

  const agregarItem = async (productoId, cantidad = 1) => {
    const res = await agregarProductoCarrito(productoId, cantidad);
    const data = await res.json().catch(() => ({}));
    if (res.status === 200 && data.carrito) {
      setCarrito(data.carrito);
      Swal.fire({
        toast: true,
        position: "top-end",
        icon: "success",
        title: data.mensaje || "Producto agregado",
        showConfirmButton: false,
        timer: 1800,
      });
      return true;
    }
    Swal.fire("Atención", data.mensaje || "No se pudo agregar el producto", "warning");
    return false;
  };

  const restarItem = async (productoId) => {
    const res = await restarUnidadCarrito(productoId);
    const data = await res.json().catch(() => ({}));
    if (res.status === 200 && data.carrito) {
      setCarrito(data.carrito);
    } else if (data.mensaje) {
      Swal.fire("Atención", data.mensaje, "warning");
    }
  };

  const quitarItem = async (productoId) => {
    const res = await eliminarProductoCarrito(productoId);
    const data = await res.json().catch(() => ({}));
    if (res.status === 200 && data.carrito) {
      setCarrito(data.carrito);
    } else if (data.mensaje) {
      Swal.fire("Atención", data.mensaje, "warning");
    }
  };

  const confirmarPedido = async (metodoPago = "mesa") => {
    const res = await crearOrden(metodoPago);
    const data = await res.json().catch(() => ({}));

    if (res.status === 201) {
      if (metodoPago === "mercadopago" && data.checkout_url) {
        window.location.href = data.checkout_url;
        return { ok: true, redirigiendo: true };
      }

      await cargarCarrito();
      if (refrescarUsuario) await refrescarUsuario();
      setDrawerAbierto(false);
      Swal.fire({
        title: "¡Pedido realizado!",
        text:
          data.mensaje ||
          `Tu pedido para la Mesa #${carrito.numeroMesa} fue enviado a cocina. Un mozo lo acercará en breve.`,
        icon: "success",
        confirmButtonColor: "#C2410C",
      });
      return { ok: true };
    }

    Swal.fire("No se pudo confirmar", data.mensaje || "Intentá nuevamente", "error");
    return { ok: false, mensaje: data.mensaje };
  };

  const comenzarNuevoPedido = async () => {
    const confirm = await Swal.fire({
      title: "¿Armar un nuevo pedido?",
      text: `Se limpiará tu pedido anterior y podrás elegir nuevos platos manteniendo tu Mesa #${carrito.numeroMesa}.`,
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Sí, nuevo pedido",
      cancelButtonText: "Cancelar",
      confirmButtonColor: "#C2410C",
    });

    if (!confirm.isConfirmed) return;

    const res = await iniciarNuevoPedido();
    const data = await res.json().catch(() => ({}));
    if (res.status === 200 && data.carrito) {
      setCarrito(data.carrito);
      Swal.fire({
        toast: true,
        position: "top-end",
        icon: "success",
        title: "Estado: En espera. ¡Armá tu nuevo pedido!",
        showConfirmButton: false,
        timer: 2200,
      });
    } else {
      Swal.fire("Error", data.mensaje || "No se pudo reiniciar el pedido", "error");
    }
  };

  const limpiarEstadoLocal = () => {
    setCarrito(CARRITO_VACIO);
    setDrawerAbierto(false);
  };

  return (
    <PedidoContext.Provider
      value={{
        carrito,
        cargandoCarrito,
        drawerAbierto,
        setDrawerAbierto,
        cargarCarrito,
        guardarMesa,
        agregarItem,
        restarItem,
        quitarItem,
        confirmarPedido,
        comenzarNuevoPedido,
        limpiarEstadoLocal,
      }}
    >
      {children}
    </PedidoContext.Provider>
  );
};

export const usePedido = () => useContext(PedidoContext);
