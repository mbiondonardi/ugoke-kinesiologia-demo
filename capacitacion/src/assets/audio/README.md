# Podcasts de las audio-guías

Guardá en esta carpeta los episodios grabados, en formato M4A (o MP3) y con estos nombres exactos:

| Pantalla | Archivo |
| :--- | :--- |
| Inicio (Módulo 0) | `inicio.m4a` |
| Módulo 1: Acceso y Perfil | `modulo-1.m4a` |
| Módulo 2: Mis Ejercicios | `modulo-2.m4a` |
| Módulo 3: Ayuda y Equipo | `modulo-3.m4a` |
| Módulo 4: Evaluación | `modulo-4.m4a` |
| Encuesta (Módulo 5) | `encuesta.m4a` |

Un `.mp4` que tenga solo audio sirve: alcanza con cambiarle la extensión a `.m4a`.
Si hay un `.m4a` y un `.mp3` con el mismo nombre, se usa el `.m4a`.

El sitio los detecta solo: con `npm run dev` aparecen al instante y con `npm run build` se incluyen en `dist/`.
Mientras falte algún archivo, esa pantalla usa la lectura en voz alta del navegador (voz sintetizada).
