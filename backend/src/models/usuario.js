import mongoose, { Schema } from "mongoose";
import bcrypt from "bcryptjs";

export const REGEX_EMAIL = /^[\w-.]+@([\w-]+\.)+[\w-]{2,4}$/;
// Cumple simultáneamente PDF (>=6 chars, >=2 dígitos, >=2 letras) y Guía Maestra (8-18, mayús, minús, número, símbolo)
export const REGEX_PASSWORD = /^(?=.*[a-z])(?=.*[A-Z])(?=(?:.*\d){2,})(?=.*[\W_]).{8,18}$/;

const usuarioSchema = new Schema(
  {
    nombre: {
      type: String,
      required: true,
      minLength: 3,
      maxLength: 100,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      validate: {
        validator: (valor) => REGEX_EMAIL.test(valor),
        message: "El correo electrónico no tiene un formato válido",
      },
    },
    password: {
      type: String,
      required: true,
      trim: true,
      validate: {
        validator: (valor) => REGEX_PASSWORD.test(valor),
        message:
          "La contraseña debe tener entre 8 y 18 caracteres, al menos 1 mayúscula, 1 minúscula, 2 números y 1 símbolo",
      },
    },
    rol: {
      type: String,
      required: true,
      enum: ["admin", "cliente", "caja", "cocina"],
      default: "cliente",
    },
    isVerified: {
      type: Boolean,
      default: false,
    },
    verificationCode: {
      type: String,
    },
    verificationExpires: {
      type: Date,
    },
    pedidosRealizados: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  { timestamps: true }
);

usuarioSchema.pre("save", async function () {
  if (!this.isModified("password")) return;
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

export default mongoose.model("Usuario", usuarioSchema);
