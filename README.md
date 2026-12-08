# GastroMetrics / RestoMetrics — Proyecto Full Stack (MERN)

Sistema Full Stack para gestión gastronómica y pedidos QR desde la mesa con **4 paneles independientes**: **Cliente**, **Caja**, **Cocina** y **Administrador**.

## Estructura del repositorio

```text
GastroMetrics/
├── backend/     # API REST (Node.js ESM + Express 5 + Mongoose + Cloudinary + Mailtrap + Mercado Pago)
├── frontend/    # SPA Mobile-First (React 19 + Vite + PNPM + Tailwind CSS v4)
└── Proyecto Final - Analisis Funcional Restaurante.pdf
```

## Cómo levantar el proyecto en local

### 1. Clonar y ubicarse en `dev`
```bash
git clone https://github.com/francotrivio321/GastroMetrics.git
cd GastroMetrics
git checkout dev
```

### 2. Configurar Backend
```bash
cd backend
pnpm install
```
Crear un archivo `backend/.env` tomando como base `backend/.env.example` y cargar `MONGO_URI` y `JWT_SECRET` (más las claves opcionales de Mailtrap, Cloudinary y Mercado Pago).

Luego precargar los usuarios iniciales y la carta demo:
```bash
pnpm run seed
pnpm run dev
```
El backend queda corriendo en `http://localhost:3001`.

### 3. Configurar Frontend
En otra terminal:
```bash
cd frontend
pnpm install
```
Crear un archivo `frontend/.env` tomando como base `frontend/.env.example`:
```env
VITE_API_URL=http://localhost:3001/api
```
Levantar Vite:
```bash
pnpm run dev
```
La aplicación queda corriendo en `http://localhost:5173`.

## Usuarios de prueba (creados por `pnpm run seed`)

| Panel / Rol | Ruta | Correo electrónico | Contraseña |
| :--- | :--- | :--- | :--- |
| **Cliente** | `/menu` | `sofia.martinez@demo.com` | `Cliente2026!Demo` |
| **Caja** | `/caja` | `caja@restometrics.com` | `Caja2026!Resto` |
| **Cocina** | `/cocina` | `cocina@restometrics.com` | `Cocina2026!Resto` |
| **Administrador** | `/administrador` | `admin@restometrics.com` | `Admin2026!Resto` |

## Flujo de trabajo Git (Gitflow)
- `main`: versión estable / deploy.
- `dev`: rama de integración del equipo.
- Crear ramas `feature/<funcionalidad>` desde `dev` y abrir Pull Request hacia `dev`.
