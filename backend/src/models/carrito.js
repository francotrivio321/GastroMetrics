import mongoose, { Schema } from "mongoose";

const itemCarritoSchema = new Schema(
  {
    producto: {
      type: Schema.Types.ObjectId,
      ref: "Producto",
      required: true,
    },
    cantidad: {
      type: Number,
      required: true,
      min: 1,
      default: 1,
    },
  },
  { _id: false }
);

const carritoSchema = new Schema(
  {
    usuario: {
      type: Schema.Types.ObjectId,
      ref: "Usuario",
      required: true,
      unique: true,
    },
    numeroMesa: {
      type: Number,
      min: 1,
      max: 99,
      default: null,
    },
    items: {
      type: [itemCarritoSchema],
      default: [],
    },
    estadoPedido: {
      type: String,
      enum: ["En espera", "Pedido realizado"],
      default: "En espera",
    },
  },
  { timestamps: true }
);

export default mongoose.model("Carrito", carritoSchema);
