import multer from "multer";

const LIMITE_TAMANO = 2 * 1024 * 1024; // 2 MB
const TIPOS_PERMITIDOS = ["image/jpeg", "image/png", "image/webp"];

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: LIMITE_TAMANO,
    files: 1,
  },
  fileFilter: (req, file, cb) => {
    if (!TIPOS_PERMITIDOS.includes(file.mimetype)) {
      return cb(new Error("Formato no permitido. Solo se aceptan JPG, PNG o WEBP"), false);
    }
    cb(null, true);
  },
});

export const subirImagen = upload.single("imagen");

export const manejarErroresMulter = (err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === "LIMIT_FILE_SIZE") {
      return res.status(400).json({ mensaje: "La imagen supera el tamaño máximo permitido (2 MB)" });
    }
    if (err.code === "LIMIT_UNEXPECTED_FILE") {
      return res.status(400).json({ mensaje: 'El campo de la imagen debe llamarse "imagen"' });
    }
    return res.status(400).json({ mensaje: err.message });
  }
  if (err) {
    return res.status(400).json({ mensaje: err.message });
  }
  next();
};
