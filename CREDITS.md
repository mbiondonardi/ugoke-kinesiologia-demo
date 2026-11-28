# Créditos y Atribuciones

Este documento lista todas las bibliotecas, frameworks y recursos de terceros utilizados en el proyecto **Ugoke**.

---

## Backend (API)

### Dependencias de Producción

| Paquete | Versión | Licencia | Descripción | URL |
|---------|---------|----------|-------------|-----|
| **express** | ^5.1.0 | MIT | Framework web minimalista para Node.js | https://expressjs.com/ |
| **sequelize** | ^6.37.5 | MIT | ORM para bases de datos SQL | https://sequelize.org/ |
| **sqlite3** | ^5.1.7 | BSD-3-Clause | Binding de SQLite3 para Node.js | https://github.com/TryGhost/node-sqlite3 |
| **better-sqlite3** | ^12.2.0 | MIT | SQLite3 sincrónico más rápido | https://github.com/WiseLibs/better-sqlite3 |
| **bcryptjs** | ^3.0.2 | MIT | Biblioteca para hash de contraseñas | https://github.com/dcodeIO/bcrypt.js |
| **jsonwebtoken** | ^9.0.2 | MIT | Implementación de JSON Web Tokens | https://github.com/auth0/node-jsonwebtoken |
| **crypto-js** | ^4.2.0 | MIT | Biblioteca de criptografía | https://github.com/brix/crypto-js |
| **cors** | ^2.8.5 | MIT | Middleware para habilitar CORS | https://github.com/expressjs/cors |
| **cookie-parser** | ^1.4.7 | MIT | Middleware para parsear cookies | https://github.com/expressjs/cookie-parser |
| **dotenv** | ^17.2.2 | BSD-2-Clause | Carga variables de entorno desde archivo .env | https://github.com/motdotla/dotenv |
| **nodemailer** | ^7.0.10 | MIT | Envío de emails desde Node.js | https://nodemailer.com/ |
| **puppeteer** | ^24.26.0 | Apache-2.0 | Automatización de navegador para generar PDFs | https://pptr.dev/ |
| **qrcode** | ^1.5.4 | MIT | Generación de códigos QR | https://github.com/soldair/node-qrcode |
| **react-bootstrap** | ^2.10.10 | MIT | Componentes de Bootstrap para React | https://react-bootstrap.github.io/ |

### Dependencias de Desarrollo

| Paquete | Versión | Licencia | Descripción |
|---------|---------|----------|-------------|
| **cross-env** | ^7.0.3 | MIT | Variables de entorno multiplataforma |

---

## Frontend

### Dependencias de Producción

| Paquete | Versión | Licencia | Descripción | URL |
|---------|---------|----------|-------------|-----|
| **react** | ^19.1.1 | MIT | Biblioteca para construir interfaces de usuario | https://react.dev/ |
| **react-dom** | ^19.1.1 | MIT | Renderizado de React para navegador | https://react.dev/ |
| **react-router-dom** | ^7.8.2 | MIT | Enrutamiento para aplicaciones React | https://reactrouter.com/ |
| **axios** | ^1.11.0 | MIT | Cliente HTTP basado en promesas | https://axios-http.com/ |
| **bootstrap** | ^5.3.8 | MIT | Framework CSS responsive | https://getbootstrap.com/ |
| **bootstrap-icons** | ^1.13.1 | MIT | Librería de íconos oficial de Bootstrap | https://icons.getbootstrap.com/ |
| **react-bootstrap** | ^2.10.10 | MIT | Componentes de Bootstrap para React | https://react-bootstrap.github.io/ |
| **react-hook-form** | ^7.62.0 | MIT | Manejo de formularios con validación | https://react-hook-form.com/ |
| **zustand** | ^5.0.8 | MIT | Gestión de estado global minimalista | https://github.com/pmndrs/zustand |
| **styled-components** | ^6.1.19 | MIT | CSS-in-JS para componentes React | https://styled-components.com/ |
| **bcryptjs** | ^3.0.2 | MIT | Biblioteca para hash de contraseñas (cliente) | https://github.com/dcodeIO/bcrypt.js |
| **cors** | ^2.8.5 | MIT | CORS middleware | https://github.com/expressjs/cors |
| **express** | ^5.1.0 | MIT | Framework web | https://expressjs.com/ |

### Dependencias de Desarrollo

| Paquete | Versión | Licencia | Descripción |
|---------|---------|----------|-------------|
| **vite** | ^7.1.2 | MIT | Build tool y dev server ultrarrápido |
| **@vitejs/plugin-react** | ^5.0.0 | MIT | Plugin de React para Vite |
| **eslint** | ^9.33.0 | MIT | Linter de JavaScript |
| **eslint-plugin-react-hooks** | ^5.2.0 | MIT | Reglas de ESLint para React Hooks |
| **eslint-plugin-react-refresh** | ^0.4.20 | MIT | Plugin de ESLint para React Refresh |
| **@eslint/js** | ^9.33.0 | MIT | Configuración de ESLint |
| **globals** | ^16.3.0 | MIT | Variables globales de JavaScript |
| **@types/react** | ^19.1.10 | MIT | Definiciones de tipos TypeScript para React |
| **@types/react-dom** | ^19.1.7 | MIT | Definiciones de tipos TypeScript para React DOM |

---

## Recursos Visuales y de Diseño

### Íconos

- **Bootstrap Icons** (v1.13.1) - MIT License
  - Usado en toda la aplicación para iconografía
  - URL: https://icons.getbootstrap.com/
  - Todos los íconos utilizados (ejemplos):
    - `bi-house-door-fill`, `bi-person-fill`, `bi-calendar3`
    - `bi-clipboard2-pulse-fill`, `bi-play-circle-fill`
    - `bi-lightbulb-fill`, `bi-check-circle-fill`
    - `bi-x-lg`, `bi-chevron-right`, etc.

### WhatsApp Logo/Icon

- **SVG del logo de WhatsApp** en `WhatsAppButton.jsx`
  - El SVG path utilizado es una representación vectorial estándar del logo de WhatsApp
  - WhatsApp es una marca registrada de Meta Platforms, Inc.
  - Uso permitido bajo las guías de marca de WhatsApp para enlaces de contacto

---

## Código Propio vs. Código de Terceros

### Código 100% Original (Desarrollado por el equipo Ugoke)

Todos los siguientes componentes y módulos fueron desarrollados completamente por el equipo:

#### Backend (API)
- Sistema de autenticación con JWT y expiración por inactividad
- Sistema de cifrado de datos sensibles (DNI, teléfono, email)
- Modelos de base de datos (Sequelize)
- Servicios de negocio (ejercicioService, pacienteService, planificacionService, etc.)
- Generación de PDFs personalizados con Puppeteer
- Sistema de recuperación de contraseña
- Middleware de autenticación personalizado
- Repositorios de acceso a datos

#### Frontend (React)
- Todos los componentes de UI personalizados
- Páginas y vistas de la aplicación
- Sistema de gestión de sesión con advertencia de inactividad
- Hooks personalizados (useSessionTimeout, usePagination)
- Utilidades de normalización de texto (textUtils, normalize)
- Servicios de API
- Store de autenticación con Zustand
- Estilos CSS personalizados
- Componentes reutilizables (Button, FilterBar, Footer, NavBar, WhatsAppButton, etc.)

### Código Adaptado o Inspirado

#### Normalización de texto (normalize.js y textUtils.js)
```javascript
// Técnica estándar de normalización Unicode NFD
// Basado en la API estándar de JavaScript String.prototype.normalize()
// Referencia: https://developer.mozilla.org/es/docs/Web/JavaScript/Reference/Global_Objects/String/normalize
```

**Nota**: Esta técnica es un patrón común documentado en MDN Web Docs para remover acentos de strings usando Unicode NFD (Normalization Form Canonical Decomposition).

---

## Agradecimientos Especiales

- **Node.js Foundation** - Por proporcionar el runtime de JavaScript
- **React Team (Meta)** - Por el framework React
- **Vite Team** - Por la herramienta de build ultrarrápida
- **Bootstrap Team** - Por el framework CSS
- **Sequelize Team** - Por el ORM
- **Todos los mantenedores de open source** - Por hacer posible este proyecto

---

## Licencias

Todas las dependencias listadas están bajo licencias permisivas (MIT, BSD, Apache 2.0) que permiten uso comercial y modificación del código.

### Resumen de Licencias Utilizadas:

- **MIT License**: Mayoría de las dependencias
- **BSD-2-Clause / BSD-3-Clause**: dotenv, sqlite3
- **Apache 2.0**: puppeteer

Estas licencias son compatibles entre sí y permiten:
- ✅ Uso comercial
- ✅ Modificación
- ✅ Distribución
- ✅ Uso privado

**Obligaciones principales**:
- Incluir aviso de copyright y licencia en distribuciones
- No usar nombres de los autores para promoción sin permiso

---

## Cumplimiento Legal

Este proyecto cumple con todas las obligaciones de las licencias open source utilizadas:

1. ✅ Todas las dependencias están documentadas
2. ✅ Se mantienen los avisos de copyright originales en node_modules
3. ✅ No se modifican las bibliotecas de terceros directamente
4. ✅ Se utiliza gestión de paquetes (npm) que preserva metadatos de licencia

---

## Actualizaciones

**Última actualización**: 3 de Noviembre de 2025

Para ver las versiones exactas de todas las dependencias, consultar:
- `/api/package.json` - Dependencias del backend
- `/frontend/package.json` - Dependencias del frontend

---

## Contacto

Para consultas sobre licencias o atribuciones:
- Proyecto: Ugoke - Sistema de Gestión de Rehabilitación Kinesiológica
- Repositorio: https://github.com/Yan1802/Ugoke-Seminario-2025

---

*Este archivo de créditos se genera en cumplimiento de las obligaciones de licencia de software open source y como buena práctica de desarrollo profesional.*
