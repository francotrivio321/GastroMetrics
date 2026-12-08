import { body } from "express-validator";
import { REGEX_PASSWORD } from "../models/usuario.js";
import resultadoValidacion from "./resultadoValidacion.js";

export const reglasRegistro = [
  body("nombre")
    .trim()
    .notEmpty()
    .withMessage("El nombre completo es obligatorio")
    .isLength({ min: 3, max: 100 })
    .withMessage("El nombre debe tener entre 3 y 100 caracteres"),

  body("email")
    .trim()
    .notEmpty()
    .withMessage("El correo electrónico es obligatorio")
    .isEmail()
    .withMessage("Debe ingresar un correo electrónico válido")
    .normalizeEmail({ gmail_remove_dots: false }),

  body("password")
    .notEmpty()
    .withMessage("La contraseña es obligatoria")
    .matches(REGEX_PASSWORD)
    .withMessage(
      "La contraseña debe tener entre 8 y 18 caracteres, al menos 1 mayúscula, 1 minúscula, 2 números y 1 símbolo"
    ),

  resultadoValidacion,
];

export const reglasLogin = [
  body("email")
    .trim()
    .notEmpty()
    .withMessage("El correo electrónico es obligatorio")
    .isEmail()
    .withMessage("Debe ingresar un correo electrónico válido"),

  body("password").notEmpty().withMessage("La contraseña es obligatoria"),

  resultadoValidacion,
];

export const reglasVerificar = [
  body("email")
    .trim()
    .notEmpty()
    .withMessage("El correo electrónico es obligatorio")
    .isEmail()
    .withMessage("Debe ingresar un correo electrónico válido"),

  body("codigo")
    .trim()
    .notEmpty()
    .withMessage("El código de verificación es obligatorio")
    .isLength({ min: 6, max: 6 })
    .withMessage("El código debe tener exactamente 6 dígitos")
    .isNumeric()
    .withMessage("El código debe ser numérico"),

  resultadoValidacion,
];

export const reglasReenviarCodigo = [
  body("email")
    .trim()
    .notEmpty()
    .withMessage("El correo electrónico es obligatorio")
    .isEmail()
    .withMessage("Debe ingresar un correo electrónico válido"),
  resultadoValidacion,
];

export const reglasActualizarPerfil = [
  body("nombre")
    .optional()
    .trim()
    .isLength({ min: 3, max: 100 })
    .withMessage("El nombre debe tener entre 3 y 100 caracteres"),

  body("email")
    .optional()
    .trim()
    .isEmail()
    .withMessage("Debe ingresar un correo electrónico válido"),

  body("passwordNueva")
    .optional({ values: "falsy" })
    .matches(REGEX_PASSWORD)
    .withMessage(
      "La nueva contraseña debe tener entre 8 y 18 caracteres, 1 mayúscula, 1 minúscula, 2 números y 1 símbolo"
    ),

  resultadoValidacion,
];
