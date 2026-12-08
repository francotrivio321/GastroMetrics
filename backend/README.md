# RestoMetrics — Backend API REST

API REST del proyecto **RestoMetrics**, plataforma Full Stack para gestión gastronómica y pedidos QR desde la mesa. Desarrollada con **Node.js (ESM) + Express 5 + MongoDB Atlas (Mongoose)** siguiendo validación en 3 capas, autenticación JWT en cookies `httpOnly`, carga de imágenes con **Multer + Cloudinary**, correos vía **Nodemailer / Mailtrap** y pagos con **Mercado Pago SDK v3**.

## Tecnologías principales

- **Runtime & Framework:** Node.js (`type: "module"`), Express 5, Morgan, CORS, Cookie Parser
- **Base de datos:** MongoDB Atlas + Mongoose
- **Seguridad & Validación:** `express-validator`, `bcryptjs`, `jsonwebtoken` (cookie `httpOnly`)
- **Integraciones:** `multer` (`memoryStorage`, máx. 2 MB) + `cloudinary`, `nodemailer` (Mailtrap SMTP), `mercadopago` SDK v3

## Estructura de carpetas

```text
backend/
├── public/index.html
├── src/
│   ├── config/cloudinary.js
│   ├── controllers/        # usuarios, productos, carrito, orden, estadisticas, contacto
│   ├── database/           # db.js y seed.js
│   ├── middleware/         # autenticador, multer, resultadoValidacion, validar*
│   ├── models/             # usuario, producto, carrito, orden
│   ├── routes/             # index.routes y routers por recurso
│   ├── server/config.js
│   └── utils/              # mailer.js y subirImagen.js
├── .env.example
├── .gitignore
├── index.js
├── package.json
└── pnpm-lock.yaml
```

## Variables de entorno (`.env`)

Crear un archivo `.env` a partir de `.env.example` (nunca subir `.env` al repositorio):

```env
PORT=3001
MONGO_URI=mongodb+srv://<usuario>:<password>@<cluster>.mongodb.net/restometrics
SMTP_HOST=sandbox.smtp.mailtrap.io
SMTP_PORT=2525
SMTP_USER=<tu_smtp_user>
SMTP_PASS=<tu_smtp_pass>
RESTAURANT_EMAIL=contacto@restometrics.com
JWT_SECRET=<clave_secreta_larga>
NODE_ENV=desarrollo
CORS_ORIGINS=http://localhost:5173,https://<tu-front>.netlify.app
MP_ACCESS_TOKEN=<tu_access_token_prueba>
CLIENT_URL=http://localhost:5173
MP_WEBHOOK_SECRET=<tu_webhook_secret>
CLOUDINARY_CLOUD_NAME=<tu_cloud_name>
CLOUDINARY_API_KEY=<tu_api_key>
CLOUDINARY_API_SECRET=<tu_api_secret>
ADMIN_NOMBRE=Administrador RestoMetrics
ADMIN_EMAIL=admin@restometrics.com
ADMIN_PASSWORD=Admin2026!Resto
```

## Comandos para ejecutar en local

```bash
# 1. Instalar dependencias
pnpm install

# 2. Precargar administrador permanente, clientes demo y carta inicial
pnpm run seed

# 3. Iniciar servidor en modo desarrollo (--env-file .env --watch)
pnpm run dev

# Producción
pnpm start
```

## Endpoints principales (`/api`)

- **Usuarios & Auth (`/api/usuarios`):** `POST /registro`, `POST /verificar`, `POST /reenviar-codigo`, `POST /login`, `POST /logout`, `GET /perfil`, `PUT /perfil`, `GET /` (Admin), `DELETE /:id` (Admin, bloquea baja de admins)
- **Productos (`/api/productos`):** `GET /` (paginado + búsqueda + categoría), `GET /:id`, `POST /` (Admin + Multer/Cloudinary), `PUT /:id` (Admin), `PATCH /:id/disponibilidad` (Admin), `DELETE /:id` (Admin)
- **Carrito & Mesa (`/api/carrito`):** `GET /`, `PUT /mesa`, `POST /`, `PATCH /:productoId/restar`, `DELETE /:productoId`, `DELETE /`, `POST /nuevo-pedido`
- **Órdenes & Mercado Pago (`/api/ordenes`):** `POST /` (`mesa` o `mercadopago`), `GET /mis-pedidos`, `POST /webhook`
- **Estadísticas (`/api/estadisticas`):** `GET /` (Admin)
- **Contacto (`/api/contacto`):** `POST /` (envía confirmación al usuario y consulta al restaurante)

## Equipo y Roles

- **Scrum Master:** *(Completar nombre)*
- **Tech Lead:** *(Completar nombre)*
- **Developers:** *(Completar nombres)*

## Links de Despliegue

- **Backend (Render):** `https://<tu-backend>.onrender.com`
- **Frontend (Netlify / Vercel):** `https://<tu-frontend>.netlify.app`
