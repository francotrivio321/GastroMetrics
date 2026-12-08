import { body, param } from "express-validator";
import resultadoValidacion from "./resultadoValidacion.js";

export const reglasNumeroMesa = [
  body("numeroMesa")
    .notEmpty()
    .withMessage("El número de mesa es obligatorio")
    .isInt({ min: 1, max: 99 })
    .withMessage("El número de mesa debe ser un entero entre 1 y 99"),
  resultadoValidacion,
];

export const reglasAgregarCarrito = [
  body("productoId")
    .notEmpty()
    .withMessage("El producto es obligatorio")
    .isMongoId()
    .withMessage("El identificador de producto no es válido"),

  body("cantidad")
    .optional()
    .isInt({ min: 1, max: 20 })
    .withMessage("La cantidad debe ser un entero entre 1 y 20"),

  resultadoValidacion,
];

export const validarProductoIdParam = [
  param("productoId").isMongoId().withMessage("El identificador de producto no es válido"),
  resultadoValidacion,
];
