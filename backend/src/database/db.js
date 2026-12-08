import mongoose from "mongoose";

const conectarDB = async () => {
  try {
    if (!process.env.MONGO_URI) {
      console.warn("MONGO_URI no está definida en el archivo .env");
      return;
    }
    await mongoose.connect(process.env.MONGO_URI);
    console.info("Conexión con MongoDB Atlas exitosa");
  } catch (error) {
    console.error("Error al conectar con MongoDB:", error.message);
  }
};

conectarDB();
