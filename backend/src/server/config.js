import express from "express";
import morgan from "morgan";
import cors from "cors";
import cookieParser from "cookie-parser";
import { dirname } from "path";
import { fileURLToPath } from "url";
import "../database/db.js";

class Server {
  constructor() {
    this.app = express();
    this.port = process.env.PORT || 3001;
    this.middlewares();
  }

  middlewares() {
    const origenesPermitidos = process.env.CORS_ORIGINS
      ? process.env.CORS_ORIGINS.split(",").map((origen) => origen.trim())
      : ["http://localhost:5173"];

    this.app.use(
      cors({
        origin: (origin, callback) => {
          if (!origin || origenesPermitidos.includes(origin)) {
            return callback(null, true);
          }
          return callback(new Error("Origen no permitido por CORS"));
        },
        credentials: true,
      })
    );
    this.app.use(morgan("dev"));
    this.app.use(express.json());
    this.app.use(cookieParser());

    const __dirname = dirname(fileURLToPath(import.meta.url));
    this.app.use(express.static(`${__dirname}/../../public`));
  }

  listen() {
    this.app.listen(this.port, () => {
      console.info(`Servidor RestoMetrics activo en http://localhost:${this.port}`);
    });
  }
}

export default Server;
