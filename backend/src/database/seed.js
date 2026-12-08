import mongoose from "mongoose";
import Usuario from "../models/usuario.js";
import Producto from "../models/producto.js";

const PRODUCTOS_INICIALES = [
  {
    nombre: "Bife de Chorizo a las Brasas",
    imagen: "https://images.unsplash.com/photo-1558030006-450675393462?auto=format&fit=crop&w=900&q=80",
    precio: 16500,
    descripcion: "Corte seleccionado de 350g a la parrilla acompañado de papas rústicas al romero y chimichurri artesanal.",
    categoria: "Platos Principales",
    disponible: true,
    ingredientes: ["Bife de chorizo", "Papas rústicas", "Romero", "Chimichurri de la casa"],
    esVegetariano: false,
    esVegano: false,
    sinTacc: true,
    vecesPedido: 34,
  },
  {
    nombre: "Hamburguesa RestoMetrics Doble",
    imagen: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=900&q=80",
    precio: 11800,
    descripcion: "Doble medallón smash de carne vacuna, cheddar fundido, cebolla caramelizada, panceta crocante y salsa ahumada en pan brioche.",
    categoria: "Hamburguesas y Sandwiches",
    disponible: true,
    ingredientes: ["Carne smash 240g", "Cheddar", "Panceta", "Cebolla caramelizada", "Pan brioche"],
    esVegetariano: false,
    esVegano: false,
    sinTacc: false,
    vecesPedido: 48,
  },
  {
    nombre: "Pizza Napolitana Masa Madre",
    imagen: "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=900&q=80",
    precio: 12900,
    descripcion: "Fermentación lenta de 48 horas con salsa de tomates italianos, mozzarella fior di latte, albahaca fresca y aceite de oliva virgen.",
    categoria: "Pizzas y Pastas",
    disponible: true,
    ingredientes: ["Masa madre", "Tomate San Marzano", "Mozzarella", "Albahaca", "Aceite de oliva"],
    esVegetariano: true,
    esVegano: false,
    sinTacc: false,
    vecesPedido: 29,
  },
  {
    nombre: "Bowl Mediterráneo Vegano",
    imagen: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=900&q=80",
    precio: 10200,
    descripcion: "Quinoa tricolor, falafel horneado, hummus de garbanzos, tomates cherry, palta fresca y aderezo de tahini y limón.",
    categoria: "Ensaladas",
    disponible: true,
    ingredientes: ["Quinoa", "Falafel", "Hummus", "Palta", "Tomates cherry", "Tahini"],
    esVegetariano: true,
    esVegano: true,
    sinTacc: true,
    vecesPedido: 21,
  },
  {
    nombre: "Provoleta Ahumada con Rúcula",
    imagen: "https://images.unsplash.com/photo-1626200419199-391ae4be7a41?auto=format&fit=crop&w=900&q=80",
    precio: 8400,
    descripcion: "Queso provolone fundido en hierro con tomates confitados, rúcula selvática y reducción de aceto balsámico.",
    categoria: "Entradas",
    disponible: true,
    ingredientes: ["Queso provolone", "Tomates confitados", "Rúcula", "Aceto balsámico", "Orégano"],
    esVegetariano: true,
    esVegano: false,
    sinTacc: true,
    vecesPedido: 26,
  },
  {
    nombre: "Sorrentinos de Calabaza y Nueces",
    imagen: "https://images.unsplash.com/photo-1551183053-bf91a1d81141?auto=format&fit=crop&w=900&q=80",
    precio: 13200,
    descripcion: "Pasta rellena artesanal con calabaza asada, queso azul suave y nueces tostadas en emulsión de manteca y salvia.",
    categoria: "Pizzas y Pastas",
    disponible: false,
    ingredientes: ["Pasta fresca", "Calabaza asada", "Queso azul", "Nueces", "Salvia"],
    esVegetariano: true,
    esVegano: false,
    sinTacc: false,
    vecesPedido: 7,
  },
  {
    nombre: "Limonada de Menta y Jengibre",
    imagen: "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=900&q=80",
    precio: 4200,
    descripcion: "Jarra individual de 500ml recién exprimida con hojas de menta fresca, jengibre rallado y almíbar liviano.",
    categoria: "Bebidas",
    disponible: true,
    ingredientes: ["Limón", "Menta fresca", "Jengibre", "Hielo", "Almíbar"],
    esVegetariano: true,
    esVegano: true,
    sinTacc: true,
    vecesPedido: 41,
  },
  {
    nombre: "Volcán de Chocolate con Helado",
    imagen: "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=900&q=80",
    precio: 7500,
    descripcion: "Bizcocho tibio de chocolate semiamargo 70% con corazón fundido y bocha de helado artesanal de crema americana.",
    categoria: "Postres",
    disponible: true,
    ingredientes: ["Chocolate 70%", "Manteca", "Huevo", "Helado de crema americana"],
    esVegetariano: true,
    esVegano: false,
    sinTacc: false,
    vecesPedido: 19,
  },
];

const PERSONAL_INTERNO = [
  {
    nombre: "Personal de Caja",
    email: "caja@restometrics.com",
    password: "Caja2026!Resto",
    rol: "caja",
    isVerified: true,
  },
  {
    nombre: "Personal de Cocina",
    email: "cocina@restometrics.com",
    password: "Cocina2026!Resto",
    rol: "cocina",
    isVerified: true,
  },
];

const CLIENTES_DEMO = [
  {
    nombre: "Sofía Martínez",
    email: "sofia.martinez@demo.com",
    password: "Cliente2026!Demo",
    rol: "cliente",
    isVerified: true,
    pedidosRealizados: 6,
  },
  {
    nombre: "Lucas Fernández",
    email: "lucas.fernandez@demo.com",
    password: "Cliente2026!Demo",
    rol: "cliente",
    isVerified: true,
    pedidosRealizados: 3,
  },
  {
    nombre: "Valentina Gómez",
    email: "valentina.gomez@demo.com",
    password: "Cliente2026!Demo",
    rol: "cliente",
    isVerified: true,
    pedidosRealizados: 1,
  },
];

const ejecutarSeed = async () => {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error("Falta MONGO_URI en el archivo .env");
    }

    await mongoose.connect(process.env.MONGO_URI);
    console.info("Conectado a MongoDB para precarga inicial...");

    const adminEmail = (process.env.ADMIN_EMAIL || "admin@restometrics.com").toLowerCase();
    const adminExistente = await Usuario.findOne({ email: adminEmail });

    if (!adminExistente) {
      await Usuario.create({
        nombre: process.env.ADMIN_NOMBRE || "Administrador RestoMetrics",
        email: adminEmail,
        password: process.env.ADMIN_PASSWORD || "Admin2026!Resto",
        rol: "admin",
        isVerified: true,
      });
      console.info(`Administrador permanente creado: ${adminEmail}`);
    } else {
      console.info(`Administrador permanente ya existe: ${adminEmail}`);
    }

    for (const staff of PERSONAL_INTERNO) {
      const existe = await Usuario.findOne({ email: staff.email });
      if (!existe) {
        await Usuario.create(staff);
        console.info(`Cuenta de ${staff.rol} creada: ${staff.email}`);
      }
    }

    for (const cliente of CLIENTES_DEMO) {
      const existe = await Usuario.findOne({ email: cliente.email });
      if (!existe) {
        await Usuario.create(cliente);
      }
    }

    for (const producto of PRODUCTOS_INICIALES) {
      const existe = await Producto.findOne({ nombre: producto.nombre });
      if (!existe) {
        await Producto.create(producto);
      }
    }

    console.info("Seed completado: administrador, clientes demo y carta inicial verificados.");
  } catch (error) {
    console.error("Error ejecutando seed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

ejecutarSeed();
