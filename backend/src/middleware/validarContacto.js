import { body } from "express-validator";
import resultadoValidacion from "./resultadoValidacion.js";

export const reglasContacto = [
  body("nombre")
    .trim()
    .notEmpty()
    .withMessage("El nombre es obligatorio")
    .isLength({ min: 3, max: 80 })
    .withMessage("El nombre debe tener entre 3 y 80 caracteres"),

  body("email")
    .trim()
    .notEmpty()
    .withMessage("El correo electrónico es obligatorio")
    .isEmail()
    .withMessage("Debe ingresar un correo electrónico válido"),

  body("asunto")
    .trim()
    .notEmpty()
    .withMessage("El asunto es obligatorio")
    .isLength({ min: 4, max: 120 })
    .withMessage("El asunto debe tener entre 4 y 120 caracteres"),

  body("mensaje")
    .trim()
    .notEmpty()
    .withMessage("El mensaje es obligatorio")
    .isLength({ min: 10, max: 600 })
    .withMessage("El mensaje debe tener entre 10 y 600 caracteres"),

  resultadoValidacion,
];
