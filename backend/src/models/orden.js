import mongoose, { Schema } from "mongoose";

const itemOrdenSchema = new Schema(
  {
    producto: {
      type: Schema.Types.ObjectId,
      ref: "Producto",
      required: true,
    },
    nombre: {
      type: String,
      required: true,
    },
    precioUnitario: {
      type: Number,
      required: true,
      min: 0,
    },
    cantidad: {
      type: Number,
      required: true,
      min: 1,
    },
  },
  { _id: false }
);

const ordenSchema = new Schema(
  {
    usuario: {
      type: Schema.Types.ObjectId,
      ref: "Usuario",
      required: true,
    },
    numeroMesa: {
      type: Number,
      required: true,
      min: 1,
      max: 99,
    },
    items: {
      type: [itemOrdenSchema],
      required: true,
    },
    montoTotal: {
      type: Number,
      required: true,
      min: 0,
    },
    metodoPago: {
      type: String,
      enum: ["mesa", "mercadopago"],
      default: "mesa",
    },
    estado: {
      type: String,
      enum: ["pendiente", "aprobado", "rechazado", "cancelado"],
      default: "pendiente",
    },
    estadoOperativo: {
      type: String,
      enum: ["pendiente_caja", "aceptado_caja", "en_preparacion", "listo", "cancelado"],
      default: "pendiente_caja",
    },
    tomadoPorCajaEn: {
      type: Date,
      default: null,
    },
    canceladoEn: {
      type: Date,
      default: null,
    },
    listoEn: {
      type: Date,
      default: null,
    },
    orderIdMP: {
      type: String,
      default: null,
    },
    contadoresAplicados: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

export default mongoose.model("Orden", ordenSchema);
