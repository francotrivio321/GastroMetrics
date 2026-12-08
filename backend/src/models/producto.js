import mongoose, { Schema } from "mongoose";

export const CATEGORIAS_PRODUCTO = [
  "Entradas",
  "Platos Principales",
  "Hamburguesas y Sandwiches",
  "Pizzas y Pastas",
  "Ensaladas",
  "Bebidas",
  "Postres",
];

const productoSchema = new Schema(
  {
    nombre: {
      type: String,
      required: true,
      minLength: 3,
      maxLength: 100,
      trim: true,
    },
    imagen: {
      type: String,
      required: true,
      trim: true,
      validate: {
        validator: (valor) =>
          /^https?:\/\/.+(\.(jpg|jpeg|png|webp|avif|svg)(\?.*)?$|images\.unsplash\.com|images\.pexels\.com|res\.cloudinary\.com)/i.test(
            valor
          ),
        message: "La imagen debe ser una URL válida (Cloudinary o terminada en jpg, jpeg, png, webp, avif, svg)",
      },
    },
    precio: {
      type: Number,
      required: true,
      min: 50,
      max: 1000000,
    },
    descripcion: {
      type: String,
      required: true,
      minLength: 10,
      maxLength: 500,
      trim: true,
    },
    categoria: {
      type: String,
      required: true,
      enum: CATEGORIAS_PRODUCTO,
      default: "Platos Principales",
    },
    disponible: {
      type: Boolean,
      default: true,
    },
    ingredientes: {
      type: [String],
      default: [],
    },
    esVegetariano: {
      type: Boolean,
      default: false,
    },
    esVegano: {
      type: Boolean,
      default: false,
    },
    sinTacc: {
      type: Boolean,
      default: false,
    },
    vecesPedido: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  { timestamps: true }
);

export default mongoose.model("Producto", productoSchema);
