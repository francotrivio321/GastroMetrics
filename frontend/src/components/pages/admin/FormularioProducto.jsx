import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { ArrowLeft, Save, Upload } from "lucide-react";
import Swal from "sweetalert2";
import { CATEGORIAS_PRODUCTO } from "../../../config/brand";
import {
  buscarProductoPorId,
  crearProducto,
  editarProducto,
} from "../../../helpers/queries";
import {
  MAX_IMAGEN_BYTES,
  REGEX_URL_IMAGEN,
  TIPOS_IMAGEN_PERMITIDOS,
} from "../../../helpers/validaciones";
import Spinner from "../../common/Spinner";

const FormularioProducto = ({ modo = "crear" }) => {
  const esEdicion = modo === "editar";
  const { id } = useParams();
  const navegacion = useNavigate();
  const [cargando, setCargando] = useState(esEdicion);
  const [enviando, setEnviando] = useState(false);
  const [imagenActual, setImagenActual] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm({
    defaultValues: {
      nombre: "",
      precio: "",
      categoria: "",
      descripcion: "",
      imagenUrl: "",
      ingredientesTexto: "",
      disponible: true,
      esVegetariano: false,
      esVegano: false,
      sinTacc: false,
    },
  });

  const archivoSeleccionado = watch("imagenArchivo");
  const urlIngresada = watch("imagenUrl");

  useEffect(() => {
    const cargarProducto = async () => {
      if (!esEdicion || !id) return;
      setCargando(true);
      try {
        const res = await buscarProductoPorId(id);
        if (res.status === 200) {
          const prod = await res.json();
          setValue("nombre", prod.nombre);
          setValue("precio", prod.precio);
          setValue("categoria", prod.categoria);
          setValue("descripcion", prod.descripcion);
          setValue("imagenUrl", prod.imagen || "");
          setValue("ingredientesTexto", (prod.ingredientes || []).join(", "));
          setValue("disponible", Boolean(prod.disponible));
          setValue("esVegetariano", Boolean(prod.esVegetariano));
          setValue("esVegano", Boolean(prod.esVegano));
          setValue("sinTacc", Boolean(prod.sinTacc));
          setImagenActual(prod.imagen || "");
        } else {
          Swal.fire("No encontrado", "El producto solicitado no existe", "error");
          navegacion("/administrador", { replace: true });
        }
      } finally {
        setCargando(false);
      }
    };
    cargarProducto();
  }, [esEdicion, id, setValue, navegacion]);

  const onSubmit = async (data) => {
    setEnviando(true);
    try {
      const res = esEdicion ? await editarProducto(id, data) : await crearProducto(data);
      const body = await res.json().catch(() => ({}));

      if (!esEdicion && res.status === 201) {
        await Swal.fire({
          title: "Producto creado",
          text: `"${data.nombre}" se agregó a la carta correctamente`,
          icon: "success",
          confirmButtonColor: "#C2410C",
        });
        reset();
        navegacion("/administrador");
      } else if (esEdicion && res.status === 200) {
        await Swal.fire({
          title: "Producto actualizado",
          text: `"${data.nombre}" fue modificado correctamente`,
          icon: "success",
          confirmButtonColor: "#C2410C",
        });
        navegacion("/administrador");
      } else {
        Swal.fire("Error al guardar", body.mensaje || "Verificá los campos ingresados", "error");
      }
    } catch {
      Swal.fire("Error de conexión", "No pudimos comunicarnos con el servidor", "error");
    } finally {
      setEnviando(false);
    }
  };

  if (cargando) return <Spinner mensaje="Cargando datos del producto..." />;

  return (
    <section className="py-6 max-w-2xl mx-auto space-y-5">
      <div>
        <Link
          to="/administrador"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#C2410C] hover:underline mb-1"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Volver al listado de productos
        </Link>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1C1917]">
          {esEdicion ? "Editar Producto" : "Nuevo Producto"}
        </h1>
      </div>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="bg-white rounded-2xl p-6 border border-[#E7E5E4] shadow-xs space-y-5"
        noValidate
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label htmlFor="prod-nombre" className="block text-sm font-semibold mb-1">
              Nombre del producto*
            </label>
            <input
              id="prod-nombre"
              type="text"
              maxLength={100}
              placeholder="Ej: Milanesa Napolitana con Papas"
              className="w-full rounded-xl border border-[#D6D3D1] px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#C2410C]"
              {...register("nombre", {
                required: "El nombre del producto es obligatorio",
                minLength: { value: 3, message: "Debe tener al menos 3 caracteres" },
                maxLength: { value: 100, message: "Máximo 100 caracteres" },
              })}
            />
            {errors.nombre && <p className="text-red-600 text-xs mt-1">{errors.nombre.message}</p>}
          </div>

          <div>
            <label htmlFor="prod-precio" className="block text-sm font-semibold mb-1">
              Precio (ARS)*
            </label>
            <input
              id="prod-precio"
              type="number"
              min={50}
              max={1000000}
              placeholder="Ej: 12500"
              className="w-full rounded-xl border border-[#D6D3D1] px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#C2410C]"
              {...register("precio", {
                required: "El precio es obligatorio",
                min: { value: 50, message: "El precio mínimo es $50" },
                max: { value: 1000000, message: "El precio máximo es $1.000.000" },
              })}
            />
            {errors.precio && <p className="text-red-600 text-xs mt-1">{errors.precio.message}</p>}
          </div>

          <div>
            <label htmlFor="prod-categoria" className="block text-sm font-semibold mb-1">
              Categoría*
            </label>
            <select
              id="prod-categoria"
              className="w-full rounded-xl border border-[#D6D3D1] px-3.5 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#C2410C]"
              {...register("categoria", {
                required: "Debés seleccionar una categoría",
              })}
            >
              <option value="">Seleccioná una categoría</option>
              {CATEGORIAS_PRODUCTO.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
            {errors.categoria && (
              <p className="text-red-600 text-xs mt-1">{errors.categoria.message}</p>
            )}
          </div>
        </div>

        {/* Imagen: archivo (Multer + Cloudinary) o URL directa */}
        <div className="p-4 rounded-xl bg-[#FAF7F2] border border-[#E7E5E4] space-y-3">
          <p className="text-sm font-bold text-[#1C1917] flex items-center gap-1.5">
            <Upload className="w-4 h-4 text-[#C2410C]" aria-hidden="true" />
            Imagen del producto (subir archivo o pegar URL)
          </p>

          <div>
            <label htmlFor="prod-imagen-archivo" className="block text-xs font-semibold mb-1">
              Subir imagen a Cloudinary (JPG, PNG o WebP — máx. 2 MB)
            </label>
            <input
              id="prod-imagen-archivo"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="w-full text-xs bg-white border border-[#D6D3D1] rounded-xl p-2"
              {...register("imagenArchivo", {
                validate: {
                  formatoValido: (files) =>
                    !files?.[0] ||
                    TIPOS_IMAGEN_PERMITIDOS.includes(files[0].type) ||
                    "Formato no permitido. Solo JPG, PNG o WebP",
                  tamanoValido: (files) =>
                    !files?.[0] ||
                    files[0].size <= MAX_IMAGEN_BYTES ||
                    "La imagen supera el máximo permitido de 2 MB",
                },
              })}
            />
            {errors.imagenArchivo && (
              <p className="text-red-600 text-xs mt-1">{errors.imagenArchivo.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="prod-imagen-url" className="block text-xs font-semibold mb-1">
              O ingresar URL de imagen {!archivoSeleccionado?.[0] && !esEdicion ? "*" : "(opcional)"}
            </label>
            <input
              id="prod-imagen-url"
              type="url"
              placeholder="https://images.unsplash.com/..."
              className="w-full rounded-xl border border-[#D6D3D1] bg-white px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#C2410C]"
              {...register("imagenUrl", {
                validate: {
                  requeridaSiNoHayArchivo: (val) =>
                    esEdicion ||
                    Boolean(archivoSeleccionado?.[0]) ||
                    Boolean(val?.trim()) ||
                    "Subí un archivo de imagen o ingresá una URL válida",
                  urlValida: (val) =>
                    !val?.trim() ||
                    REGEX_URL_IMAGEN.test(val.trim()) ||
                    "La URL debe ser válida (Cloudinary o terminar en jpg, jpeg, png, webp, avif, svg)",
                },
              })}
            />
            {errors.imagenUrl && (
              <p className="text-red-600 text-xs mt-1">{errors.imagenUrl.message}</p>
            )}
          </div>

          {(urlIngresada || imagenActual) && !archivoSeleccionado?.[0] && (
            <img
              src={urlIngresada || imagenActual}
              alt="Vista previa del producto"
              className="w-28 h-20 rounded-xl object-cover border border-[#D6D3D1]"
            />
          )}
        </div>

        <div>
          <label htmlFor="prod-descripcion" className="block text-sm font-semibold mb-1">
            Descripción básica*
          </label>
          <textarea
            id="prod-descripcion"
            rows={3}
            maxLength={500}
            placeholder="Describí la preparación, guarnición y presentación del plato..."
            className="w-full rounded-xl border border-[#D6D3D1] px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#C2410C]"
            {...register("descripcion", {
              required: "La descripción es obligatoria",
              minLength: { value: 10, message: "Debe tener al menos 10 caracteres" },
              maxLength: { value: 500, message: "Máximo 500 caracteres" },
            })}
          />
          {errors.descripcion && (
            <p className="text-red-600 text-xs mt-1">{errors.descripcion.message}</p>
          )}
        </div>

        <div>
          <label htmlFor="prod-ingredientes" className="block text-sm font-semibold mb-1">
            Ingredientes (separados por coma)
          </label>
          <input
            id="prod-ingredientes"
            type="text"
            maxLength={300}
            placeholder="Ej: Carne vacuna, Queso cheddar, Panceta, Pan brioche"
            className="w-full rounded-xl border border-[#D6D3D1] px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#C2410C]"
            {...register("ingredientesTexto")}
          />
        </div>

        {/* Disponibilidad y etiquetas dietarias */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
          <label className="flex items-center gap-2 p-3 rounded-xl border border-[#E7E5E4] bg-[#FAF7F2] text-xs font-semibold cursor-pointer">
            <input
              type="checkbox"
              className="accent-[#C2410C] w-4 h-4"
              {...register("disponible")}
            />
            ¿Disponible?
          </label>
          <label className="flex items-center gap-2 p-3 rounded-xl border border-[#E7E5E4] bg-[#FAF7F2] text-xs font-semibold cursor-pointer">
            <input
              type="checkbox"
              className="accent-emerald-600 w-4 h-4"
              {...register("esVegetariano")}
            />
            Vegetariano
          </label>
          <label className="flex items-center gap-2 p-3 rounded-xl border border-[#E7E5E4] bg-[#FAF7F2] text-xs font-semibold cursor-pointer">
            <input
              type="checkbox"
              className="accent-green-600 w-4 h-4"
              {...register("esVegano")}
            />
            Vegano
          </label>
          <label className="flex items-center gap-2 p-3 rounded-xl border border-[#E7E5E4] bg-[#FAF7F2] text-xs font-semibold cursor-pointer">
            <input
              type="checkbox"
              className="accent-amber-600 w-4 h-4"
              {...register("sinTacc")}
            />
            Sin TACC
          </label>
        </div>

        <button
          type="submit"
          disabled={enviando}
          className="w-full inline-flex items-center justify-center gap-2 py-3.5 rounded-xl font-semibold text-white bg-[#C2410C] hover:bg-[#9A3412] disabled:opacity-60 transition-colors cursor-pointer"
        >
          <Save className="w-4 h-4" aria-hidden="true" />
          {enviando
            ? "Guardando..."
            : esEdicion
            ? "Guardar cambios"
            : "Crear producto"}
        </button>
      </form>
    </section>
  );
};

export default FormularioProducto;
