import { useCallback, useEffect, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Search,
  Shield,
  Trash2,
  UserCheck,
  UserX,
} from "lucide-react";
import Swal from "sweetalert2";
import { borrarUsuarioAdmin, listarUsuariosAdmin } from "../../../helpers/queries";
import Spinner from "../../common/Spinner";

// US 006 EXTRA: Listado de clientes con sus pedidos y baja de clientes (nunca del administrador)
const ClientesAdmin = () => {
  const [usuarios, setUsuarios] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [termino, setTermino] = useState("");
  const [pagina, setPagina] = useState(1);
  const [totalPaginas, setTotalPaginas] = useState(1);

  const cargarUsuarios = useCallback(async () => {
    setCargando(true);
    try {
      const res = await listarUsuariosAdmin(pagina, 10, termino);
      if (res.status === 200) {
        const data = await res.json();
        setUsuarios(data.usuarios || []);
        setTotalPaginas(data.totalPaginas || 1);
      }
    } finally {
      setCargando(false);
    }
  }, [pagina, termino]);

  useEffect(() => {
    cargarUsuarios();
  }, [cargarUsuarios]);

  const confirmarBaja = (usuario) => {
    if (usuario.rol === "admin") return;

    Swal.fire({
      title: "¿Dar de baja a este cliente?",
      text: `Se eliminará la cuenta de "${usuario.nombre}" (${usuario.email}).`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Sí, dar de baja",
      cancelButtonText: "Cancelar",
      confirmButtonColor: "#B91C1C",
    }).then(async (result) => {
      if (!result.isConfirmed) return;
      const res = await borrarUsuarioAdmin(usuario._id);
      const body = await res.json().catch(() => ({}));
      if (res.status === 200) {
        Swal.fire("Usuario eliminado", body.mensaje, "success");
        cargarUsuarios();
      } else {
        Swal.fire("No permitido", body.mensaje || "No se pudo eliminar el usuario", "error");
      }
    });
  };

  return (
    <section className="py-6 space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1C1917]">Gestión de Clientes</h1>
        <p className="text-sm text-[#57534E] mt-1">
          Visualizá los clientes registrados, su historial de pedidos y gestioná bajas de cuentas
          (las cuentas de administrador están protegidas).
        </p>
      </div>

      <div className="bg-white rounded-2xl p-4 border border-[#E7E5E4]">
        <div className="relative max-w-md">
          <Search
            className="w-4 h-4 text-[#78716C] absolute left-3.5 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          />
          <input
            type="search"
            value={termino}
            onChange={(e) => {
              setTermino(e.target.value);
              setPagina(1);
            }}
            placeholder="Buscar cliente por nombre o email..."
            aria-label="Buscar cliente"
            className="w-full rounded-xl border border-[#D6D3D1] pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#C2410C]"
          />
        </div>
      </div>

      {cargando ? (
        <Spinner mensaje="Cargando clientes..." />
      ) : usuarios.length === 0 ? (
        <div className="bg-white rounded-2xl p-10 text-center border border-[#E7E5E4]">
          <p className="font-bold text-[#1C1917]">No se encontraron usuarios</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-[#E7E5E4] overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead className="bg-[#1C1917] text-white text-xs uppercase tracking-wider">
                <tr>
                  <th className="py-3.5 px-4">Usuario</th>
                  <th className="py-3.5 px-4">Rol</th>
                  <th className="py-3.5 px-4">Estado</th>
                  <th className="py-3.5 px-4">Pedidos</th>
                  <th className="py-3.5 px-4 text-right">Acción</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E7E5E4]">
                {usuarios.map((u) => {
                  const esAdmin = u.rol === "admin";
                  return (
                    <tr key={u._id} className="hover:bg-[#FAF7F2]/70">
                      <td className="py-3.5 px-4">
                        <p className="font-bold text-[#1C1917]">{u.nombre}</p>
                        <p className="text-xs text-[#78716C]">{u.email}</p>
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold capitalize ${
                            esAdmin
                              ? "bg-[#1C1917] text-[#FB923C]"
                              : "bg-orange-100 text-[#C2410C]"
                          }`}
                        >
                          {esAdmin && <Shield className="w-3 h-3" aria-hidden="true" />}
                          {u.rol}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        {u.isVerified ? (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                            <UserCheck className="w-4 h-4" aria-hidden="true" />
                            Verificado
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700">
                            <UserX className="w-4 h-4" aria-hidden="true" />
                            Pendiente
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 font-bold">{u.pedidosRealizados ?? 0}</td>
                      <td className="py-3.5 px-4 text-right">
                        {esAdmin ? (
                          <span className="text-xs font-semibold text-[#78716C] italic">
                            Protegido
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => confirmarBaja(u)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-100 text-red-800 hover:bg-red-200 text-xs font-bold cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                            Dar de baja
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {totalPaginas > 1 && (
        <div className="flex items-center justify-center gap-3">
          <button
            type="button"
            disabled={pagina <= 1}
            onClick={() => setPagina((p) => p - 1)}
            className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl border border-[#D6D3D1] bg-white text-sm font-semibold disabled:opacity-40 cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
            Anterior
          </button>
          <span className="text-sm font-semibold text-[#57534E]">
            Página {pagina} de {totalPaginas}
          </span>
          <button
            type="button"
            disabled={pagina >= totalPaginas}
            onClick={() => setPagina((p) => p + 1)}
            className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl border border-[#D6D3D1] bg-white text-sm font-semibold disabled:opacity-40 cursor-pointer"
          >
            Siguiente
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </section>
  );
};

export default ClientesAdmin;
