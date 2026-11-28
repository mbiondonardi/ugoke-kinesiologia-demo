# Ugoke Kinesiología · Demo Local + Plan de Capacitación Web

> **⚠️ Aviso importante:** Este repositorio es una **versión demostrativa pública y ejecutable localmente** del sistema real **Ugoke Kinesiología** (desplegado en producción) junto con su **Plan de Capacitación Web**.  
> **Todos los pacientes, profesionales, DNIs, historias clínicas, teléfonos, direcciones y turnos incluidos en esta demo son 100 % ficticios.** No contiene credenciales reales, archivos `.env` de producción ni datos personales de pacientes.

---

## ¿Qué incluye esta demostración?

Esta demo integra en una única aplicación ejecutable localmente dos proyectos complementarios:

### 1. Sistema de Gestión de Rehabilitación Kinesiológica (`api/` + `frontend/`)
- **Autenticación por roles (JWT + cookies + cifrado AES-256 de datos sensibles):**
  - **Vista Kinesiólogo (Profesional):**
    - Dashboard con métricas de pacientes por estado, turnos del día, pacientes recientes y plantillas favoritas.
    - Gestión integral de **Pacientes** (ficha clínica, antecedentes, adherencia, sesiones, planes asignados y cambio de estado Activo/Suspendido/Inactivo).
    - **Agenda de Turnos** mensual/semanal/diaria con generación automática de horarios libres por sucursal, confirmación y registro de asistencia.
    - **Planificaciones** multi-día con plantillas favoritas reutilizables, asignación a pacientes y exportación a **PDF con códigos QR**.
    - **Biblioteca de Ejercicios** filtrable por zona corporal y tipo (Fuerza / Movilidad).
    - **Perfil y Sucursales** configurables por días y franjas horarias.
  - **Vista Paciente:**
    - Panel personalizado con **próximo turno** (con confirmación directa) y **plan de rehabilitación activo**.
    - Sección **Mis Planes** con ejercicios agrupados por día, detalle técnico, videos y descarga en **PDF offline**.
    - Flujo de **cambio obligatorio de contraseña en primer ingreso** y recuperación de contraseña en 3 pasos.
    - Modo claro / oscuro.

### 2. Plan de Capacitación Web Integrado (`capacitacion/`)
Accesible directamente desde la navegación de Ugoke Demo —tanto **antes de iniciar sesión** (para visitantes) como desde la barra lateral de **Pacientes y Profesionales** (`/capacitacion` y `/capacitacion/`):
- **Módulos interactivos (Inicio + Módulos 1 a 4 + Encuesta)** pensados para pacientes adultos y adultos mayores.
- **Audio-guías** en cada pantalla (podcasts grabados + fallback a síntesis de voz en español).
- **Simulador clínico de 9 casos** en 3 etapas, lista de cotejo de autonomía y **tarjeta de bolsillo imprimible**.
- **Herramientas de accesibilidad:** tamaño de letra (`A-` / `A+`), alto contraste, modo dislexia (*OpenDyslexic*) y modo oscuro.
- **Informe Analítico de Capacitadores** (`#/reportes`, accesible con un clic desde el perfil Kinesiólogo; código de acceso de demostración: `123456`).

---

## Requisitos previos

- **Node.js 18 o superior** (recomendado Node 20 LTS) y `npm`.
- No se requiere instalar MySQL, Docker ni configurar claves externas: la demo corre con **SQLite local** y **modo mock automático** para servicios externos.

---

## Ejecución rápida (en 2 pasos)

Cloná el repositorio y ejecutá desde la carpeta raíz:

```bash
npm run setup
npm start
```

Luego abrí en tu navegador:
- **Ugoke Demo (app completa):** <http://localhost:3000>
- **Plan de Capacitación Web (directo):** <http://localhost:3000/capacitacion/>

> **¿Qué hace `npm run setup`?**  
> 1. Instala las dependencias de `api/`, `frontend/` y `capacitacion/`.  
> 2. Compila `frontend/` y `capacitacion/` dentro de `api/public/`.  
> 3. Crea la base SQLite (`api/data/dbUgoke.sqlite`) y la puebla con datos ficticios completos y fechas relativas al día actual.

Si querés **reiniciar la base de datos de prueba** en cualquier momento:

```bash
npm run seed:reset
```

---

## Credenciales de prueba

En la pantalla de login también encontrarás botones rápidos para autocompletar las credenciales principales. Todas las cuentas de prueba usan la contraseña **`Demo1234!`**:

| Rol | Nombre (ficticio) | DNI | Contraseña | Qué permite probar |
| :--- | :--- | :---: | :---: | :--- |
| **Kinesiólogo (principal)** | Lic. Lucas Herrera | `30000001` | `Demo1234!` | Dashboard completo, 8 pacientes, 2 sucursales, turnos de hoy, planes, sesiones, ejercicios e informe de capacitadores. |
| **Kinesióloga (secundaria)** | Lic. Valentina Morales | `30000002` | `Demo1234!` | Segunda profesional con sus propias sucursales, horarios y agenda. |
| **Paciente (principal)** | Sofía Benítez | `40000001` | `Demo1234!` | Plan activo multi-día (3 días), plan completado anterior, descarga PDF, próximo turno para confirmar y Plan de Capacitación. |
| **Paciente (1er ingreso)** | Martín Quiroga | `40000002` | `Demo1234!` | Prueba el modal obligatorio de cambio de contraseña al primer inicio de sesión. |
| **Paciente (suspendido)** | Paula Roldán | `40000007` | `Demo1234!` | Prueba el aviso de cuenta suspendida al ingresar. |
| **Visitante (sin login)** | — | — | — | Acceso directo al **Plan de Capacitación Web** desde el botón de la pantalla de login (`/capacitacion-publica`). |

---

## Integraciones externas en Modo Mock

Para que cualquiera pueda probar la aplicación sin crear cuentas de terceros ni exponer credenciales:

| Integración | Comportamiento por defecto (sin keys) | Cómo activar la integración real (opcional) |
| :--- | :--- | :--- |
| **Correo SMTP** (Recuperación de contraseña) | **Modo Mock automático:** al solicitar recuperación de clave desde el Login, el backend imprime el código de 6 dígitos en consola y lo muestra en pantalla para completar el flujo completo de 3 pasos. | Copiar `api/.env.example` a `api/.env` y definir `SMTP_HOST`, `SMTP_USER` y `SMTP_PASS`. |
| **Google Calendar OAuth 2.0** | **Modo Demo local:** la agenda funciona 100 % contra SQLite sin intentar redirecciones OAuth externas ni arrojar errores. | Definir `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` y `GOOGLE_REDIRECT_URI` en `api/.env`. |
| **Base de datos** | **SQLite local** (`api/data/dbUgoke.sqlite`) con inicialización y seed automático si la base está vacía. | Opcionalmente cambiar `DB_DIALECT=mysql` y completar `DB_*` en `api/.env`. |

---

## Modo desarrollo (hot-reload)

Si querés desarrollar con recarga en vivo en lugar del build unificado:

```bash
# Terminal 1 — Backend API (puerto 3000) + SQLite
npm run dev:api

# Terminal 2 — Frontend Ugoke (puerto 5173 con proxy a /api y /capacitacion)
npm run dev:frontend

# Terminal 3 (opcional) — Plan de Capacitación standalone (puerto 3000/libre)
npm run dev:capacitacion
```

---

## Estructura del proyecto

```text
ugoke-demo/
├── package.json                 # Scripts unificados (setup, build, seed, start)
├── api/                         # Backend Node.js + Express 5 + Sequelize + SQLite
│   ├── app.js                   # Servidor API + SPA Ugoke + portal /capacitacion
│   ├── db.js                    # Conexión SQLite/MySQL e inicialización segura
│   ├── .env.example             # Variables de entorno seguras para demo local
│   ├── data/
│   │   ├── BDugoke.sql          # Esquema SQLite limpio (sin datos reales)
│   │   └── BDugoke.mysql.sql    # Esquema MySQL limpio (sin datos reales)
│   ├── models/                  # Modelos Sequelize (con cifrado AES-256)
│   ├── routes/                  # Endpoints REST + mocks de Calendar y Recuperación
│   ├── services/                # Lógica de negocio + EmailService con modo mock
│   └── scripts/
│       ├── seed-demo.js         # Generador de datos ficticios realistas
│       └── build-frontend.js    # Build automatizado de frontend y capacitación
├── frontend/                    # App web Ugoke (React 19 + Vite 7 + Bootstrap 5)
│   ├── .env.example
│   └── src/pages/capacitacion/  # Vista integrada del Plan de Capacitación
├── capacitacion/                # Portal Plan de Capacitación Web (React 18 + Tailwind 3)
└── CREDITS.md                   # Atribuciones y licencias de código abierto
```

---

## Stack tecnológico

- **Backend:** Node.js, Express 5, Sequelize 6, SQLite (`sqlite3` / `better-sqlite3`), JWT, `bcryptjs`, `crypto-js` (AES-256), Nodemailer.
- **Frontend Ugoke:** React 19, Vite 7, React Router 7, Bootstrap 5, Zustand, Axios, `@react-pdf/renderer`, `qrcode`.
- **Plan de Capacitación Web:** React 18, Vite 6, Tailwind CSS 3, `lucide-react`, `@fontsource/opendyslexic`.

---

*Proyecto de portafolio · Versión demostrativa pública de Ugoke Kinesiología.*
