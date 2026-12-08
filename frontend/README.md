# RestoMetrics — Frontend (SPA React)

Aplicación web **Mobile-First** de **RestoMetrics** para que los clientes escaneen el QR de su mesa, ingresen su número de mesa, exploren la carta digital, armen su carrito y confirmen sus pedidos; y para que el administrador gestione productos, disponibilidad, clientes y estadísticas.

## Tecnologías principales

- **Core:** React 19 + Vite + PNPM (`pnpm-lock.yaml`)
- **Estilos:** Tailwind CSS v4 (`@tailwindcss/vite`) + Lucide React
- **Enrutamiento y Formularios:** `react-router-dom` + `react-hook-form` + `sweetalert2`

## Funcionalidades cubiertas

- **US 001 (Público):** Landing de bienvenida con botón único de inicio de sesión, **Contacto** con mapa interactivo + envío de correos, **Acerca de** con equipo en avatares circulares y página **Error 404**.
- **US 002 (Auth):** Login unificado (detecta rol `admin` o `cliente`), Registro exclusivo de clientes con checklist en vivo de contraseña segura y verificación por código de 6 dígitos.
- **US 003 y US 004 (Cliente):** Modal de número de mesa por sesión, carta digital con modal de detalle (ingredientes, vegetariano, vegano, sin TACC), productos marcados como **No disponible** bloqueados, barra sticky + navegación móvil fija siempre accesible, estados `"En espera"` y `"Pedido realizado"`, botón `"Nuevo pedido"` sin cambiar mesa, Drawer de carrito y checkout en mesa o con **Mercado Pago**.
- **US 005 (Cuenta):** Visualización y edición de nombre, email y contraseña, contador de pedidos realizados, historial y botón destacado de **Cerrar sesión**.
- **US 006 (Admin):** CRUD de productos con subida de imagen a Cloudinary (`<= 2MB`) o URL, toggle rápido de disponibilidad, paginación, modal de detalle con `vecesPedido`, **Estadísticas** (producto más/menos pedido y clientes top) y **Gestión de clientes** (baja protegida: nunca permite eliminar al administrador).

## Estructura de carpetas

```text
frontend/
├── public/
│   ├── _redirects          # Redirect SPA para Netlify
│   └── favicon.svg
├── src/
│   ├── components/
│   │   ├── common/         # Menu, Footer, BarraClienteFija, DrawerCarrito, Spinner
│   │   ├── pages/          # Públicas, cliente/ y admin/
│   │   └── routes/         # ProtectorAdmin, ProtectorCliente
│   ├── config/brand.js     # Identidad visual, dirección, mapa y equipo
│   ├── context/PedidoContext.jsx
│   ├── helpers/            # queries.js y validaciones.js
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── .env.example
├── .gitignore
├── index.html
├── package.json
├── pnpm-lock.yaml
├── vercel.json             # Redirect SPA para Vercel
└── vite.config.js
```

## Variables de entorno (`.env`)

Crear un archivo `.env` a partir de `.env.example`:

```env
VITE_API_URL=http://localhost:3001/api
```

## Comandos para ejecutar en local

```bash
# 1. Instalar dependencias
pnpm install

# 2. Levantar entorno de desarrollo
pnpm run dev

# 3. Compilar para producción
pnpm run build
```

## Equipo y Roles

- **Scrum Master:** *(Completar nombre)*
- **Tech Lead:** *(Completar nombre)*
- **Developers:** *(Completar nombres)*

## Links de Despliegue

- **Frontend (Netlify / Vercel):** `https://<tu-frontend>.netlify.app`
- **Backend (Render):** `https://<tu-backend>.onrender.com`
