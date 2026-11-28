# Ugoke · Plan de Capacitación Web

Portal multimedia de capacitación para pacientes de **Ugoke Kinesiología**. Enseña a usar la plataforma de rehabilitación domiciliaria [ugoke.com.ar](https://ugoke.com.ar/login) de forma segura y autónoma: ingresar con DNI, interpretar las rutinas de ejercicios, saber a quién recurrir ante dolor o dudas técnicas y validar lo aprendido con un simulador de casos.

**Destinatarios:** pacientes en tratamiento activo (adultos, adultos mayores y familiares a cargo). **Duración estimada:** 20 minutos, a su propio ritmo, desde el celular o la computadora.

## Equipo

- Iker Gabriel Mansilla
- Santiago Martín Bosi
- Martín Biondo Nardi
- Francisco Demaría
- Agustín Gil

## Contenido

| Sección | Qué incluye |
| :--- | :--- |
| **Inicio** | Recorrido interactivo con el avance de cada persona, audio-guía de bienvenida, acceso directo en el celular (con pasos para tildar), mapa de módulos y mural de Genially. |
| **Módulo 1 · Acceso y Perfil** (OE1) | Primer ingreso con DNI, práctica guiada con datos de ejemplo, cambio de contraseña, privacidad en dispositivos compartidos y pregunta rápida. |
| **Módulo 2 · Mis Ejercicios** (OE2) | Plan en progreso, historial, series y repeticiones, PDF sin conexión, guía interactiva y pregunta rápida. |
| **Módulo 3 · Ayuda y Equipo** (OE3) | Plan de capacitación completo para descargar en PDF, pregunta rápida y equipo del proyecto. |
| **Módulo 4 · Evaluación** | 9 situaciones en 3 etapas, de a una por vez (con resultado final, temas para repasar y reintento), lista de "lo que ya sé hacer" y tarjeta de bolsillo imprimible. |
| **Encuesta** | Formulario de opinión de la cátedra (Google Forms). |

Diseño: los celestes de la plataforma Ugoke, sobre blanco en modo claro y sobre negro en modo oscuro, con un tinte suave por módulo.

El informe de capacitadores (`#/reportes`) muestra tres reportes de la sección 9 (Seguimiento) del plan: indicadores críticos, logro por objetivo específico y brecha de falsa autonomía. Los colores se cambian en un solo archivo: [`src/theme/palette.js`](src/theme/palette.js).

## Accesibilidad

- Tamaño de letra ajustable (**A-** / **A+**): cambia solo el texto, sin agrandar márgenes, íconos ni cajas. Se recuerda entre visitas igual que el modo claro u oscuro, y ambos se aplican sin parpadeo al cargar.
- **Alto contraste** (opcional): textos negros sobre claro o blancos sobre negro, bordes más marcados, celeste más profundo y enlaces subrayados.
- **Modo dislexia** (opcional): fuente OpenDyslexic (incluida en el sitio, se descarga solo al activarla), renglones más espaciados, sin cursivas ni texto justificado y fondo crema suave en modo claro.
- Las dos opciones están en la barra superior; en celular y tablet, dentro de **Opciones de lectura**. Se recuerdan entre visitas y se pueden combinar con el modo oscuro y el tamaño de letra.
- Diseño responsive revisado de 320 px a escritorio, incluso con letra al 130 % y modo dislexia: nada se sale de la pantalla.
- Audio-guía en cada pantalla: reproduce el podcast grabado por el equipo o, si todavía no existe, lee el resumen en voz alta con una voz en español (rioplatense cuando el sistema la tiene).
- Uso completo con teclado: enlace "Saltar al contenido principal", foco siempre visible y visor de imágenes que se abre con Enter y se cierra con Escape.
- Contrastes de color de nivel AA y respeto por la preferencia del sistema de reducir animaciones.
- Cada módulo tiene su propia dirección (por ejemplo `#/mis-ejercicios`): recargar la página o usar Atrás/Adelante no hace perder el lugar.
- La tarjeta de bolsillo se imprime siempre en modo claro, a dos columnas y con línea de corte punteada (o se guarda como PDF desde el cuadro de impresión).

## Cómo ejecutarlo

Requisito: [Node.js](https://nodejs.org/) 18 o superior.

```bash
npm install
npm run dev
```

Abrí <http://127.0.0.1:3000> en el navegador.

### Versión de producción

```bash
npm run build    # genera la carpeta dist/
npm run serve    # sirve dist/ en http://localhost:3000 (o el siguiente puerto libre)
```

También funciona `npm run preview`. La carpeta `dist/` usa rutas relativas, así que se puede publicar tal cual en GitHub Pages, Netlify, Vercel o cualquier hosting estático, en la raíz o en una subcarpeta.

## Podcasts de las audio-guías

Los audios grabados (M4A o MP3) van en `src/assets/audio/` con los nombres indicados en [`src/assets/audio/README.md`](src/assets/audio/README.md). El sitio los detecta solo; mientras falte alguno, esa pantalla usa la voz sintetizada.

## Exposición

Los guiones para presentar el proyecto están en [`guiones/guiones-exposicion.md`](guiones/guiones-exposicion.md): uno por integrante, con qué mostrar en la página y qué decir.

## Estructura

```
├── index.html               página base (tema y tamaño de letra antes de cargar React)
├── public/                  favicon y capturas de Ugoke / fotos del equipo
├── src/
│   ├── App.jsx              navegación entre módulos sincronizada con la URL
│   ├── components/
│   │   ├── common/          acceso directo, pregunta rápida, visor de imágenes
│   │   ├── layout/          barra de navegación, pie y audio-guía
│   │   ├── inicio/          pantalla de inicio
│   │   ├── modulo1/ … modulo4/, encuesta/
│   ├── data/                textos de módulos, casos del simulador, lista de cotejo y equipo
│   ├── hooks/               tema, tamaño de letra y lectura en voz alta
│   ├── services/            avance de la persona e informe de capacitadores
│   ├── theme/               paleta de colores
│   └── assets/audio/        podcasts grabados (MP3)
├── guiones/                 guiones de la exposición, uno por integrante
└── server.js                servidor estático para la carpeta dist/
```

## Tecnologías

React 18 · Vite 6 · Tailwind CSS 3 · lucide-react. Contenido embebido de Genially, Google Forms y YouTube.
