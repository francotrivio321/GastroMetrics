import { body, param } from "express-validator";
import Producto, { CATEGORIAS_PRODUCTO } from "../models/producto.js";
import resultadoValidacion from "./resultadoValidacion.js";

const REGEX_URL_IMAGEN =
  /^https?:\/\/.+(\.(jpg|jpeg|png|webp|avif|svg)(\?.*)?$|images\.unsplash\.com|images\.pexels\.com|res\.cloudinary\.com)/i;

export const reglasProducto = [
  body("nombre")
    .trim()
    .notEmpty()
    .withMessage("El nombre del producto es obligatorio")
    .isString()
    .withMessage("El nombre debe ser un texto")
    .isLength({ min: 3, max: 100 })
    .withMessage("El nombre debe contener entre 3 y 100 caracteres")
    .custom(async (valor, { req }) => {
      const existente = await Producto.findOne({
        nombre: { $regex: `^${valor.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, $options: "i" },
      });
      if (!existente) return true;
      if (req.params?.id && existente._id.toString() === req.params.id) return true;
      throw new Error("Ya existe un producto con ese nombre en la carta");
    }),

  body("precio")
    .notEmpty()
    .withMessage("El precio es obligatorio")
    .isNumeric()
    .withMessage("El precio debe ser numérico")
    .isFloat({ min: 50, max: 1000000 })
    .withMessage("El precio debe estar entre $50 y $1.000.000"),

  body("categoria")
    .notEmpty()
    .withMessage("La categoría es obligatoria")
    .isIn(CATEGORIAS_PRODUCTO)
    .withMessage("La categoría seleccionada no es válida"),

  body("descripcion")
    .trim()
    .notEmpty()
    .withMessage("La descripción es obligatoria")
    .isLength({ min: 10, max: 500 })
    .withMessage("La descripción debe contener entre 10 y 500 caracteres"),

  body("imagen")
    .optional({ values: "falsy" })
    .isString()
    .matches(REGEX_URL_IMAGEN)
    .withMessage("La URL de imagen debe ser válida (Cloudinary o terminar en jpg, jpeg, png, webp, avif, svg)"),

  body("disponible")
    .optional()
    .isIn([true, false, "true", "false"])
    .withMessage("El campo disponible debe ser verdadero o falso"),

  body("esVegetariano")
    .optional()
    .isIn([true, false, "true", "false"])
    .withMessage("Valor inválido para vegetariano"),

  body("esVegano")
    .optional()
    .isIn([true, false, "true", "false"])
    .withMessage("Valor inválido para vegano"),

  body("sinTacc")
    .optional()
    .isIn([true, false, "true", "false"])
    .withMessage("Valor inválido para sin TACC"),

  resultadoValidacion,
];

export const validarID = [
  param("id").isMongoId().withMessage("El identificador no tiene un formato válido de MongoDB"),
  resultadoValidacion,
];
