# FloatingHelpButton - Botón de Ayuda Flotante

## Descripción

Componente de botón flotante que proporciona acceso rápido a los manuales de usuario del sistema Ugoke. El botón muestra un ícono de signo de pregunta y redirige a diferentes videos tutoriales según el rol del usuario.

## Características

- **Diseño flotante**: Similar al estilo de WhatsApp
- **Tooltip informativo**: Muestra "Manual de usuario" al pasar el mouse
- **Rol específico**: Diferentes enlaces según el tipo de usuario (Profesional/Paciente)
- **Responsive**: Se adapta a diferentes tamaños de pantalla
- **Posicionamiento inteligente**: Se ajusta automáticamente cuando hay otros botones flotantes (como WhatsApp)

## Uso

El botón se integra automáticamente en el `DashboardBootstrap` y está disponible para todos los usuarios autenticados.

```jsx
import FloatingHelpButton from '../components/FloatingHelpButton';

// En tu componente
<FloatingHelpButton />
```

## Configuración

Los enlaces a los manuales de usuario se configuran mediante variables de entorno en el archivo `.env`:

```env
# Manual de Usuario para Profesionales
VITE_MANUAL_PROFESIONAL=https://youtu.be/hA4Nz90ryx4

# Manual de Usuario para Pacientes
VITE_MANUAL_PACIENTE=https://youtu.be/cMydJc0Qtkc
```

### Modificar los enlaces

1. Edita el archivo `frontend/.env`
2. Actualiza las URLs correspondientes
3. Reinicia el servidor de desarrollo para que los cambios tomen efecto

## Comportamiento por Rol

### Profesional
- Al hacer clic, se abre el manual para profesionales
- Enlace: `VITE_MANUAL_PROFESIONAL`

### Paciente
- Al hacer clic, se abre el manual para pacientes
- Enlace: `VITE_MANUAL_PACIENTE`
- El botón se posiciona más arriba para no superponerse con el botón de WhatsApp

## Estilos

El botón utiliza:
- Gradiente púrpura (`#667eea` a `#764ba2`)
- Efecto de hover con escala y rotación del ícono
- Animación suave de tooltip
- Z-index de 1000 para mantenerse sobre otros elementos

## Posicionamiento

### Vista Profesional
- `bottom: 24px`
- `right: 24px`

### Vista Paciente (con WhatsApp)
- `bottom: 110px` (desktop)
- `bottom: 96px` (mobile)
- `right: 24px` / `16px` (responsive)

## Accesibilidad

- Soporte para navegación por teclado (`tabIndex={0}`)
- Atributos ARIA (`role="button"`, `aria-label`)
- Indicador visual de enfoque para usuarios de teclado

## Archivos Relacionados

- `frontend/src/components/FloatingHelpButton.jsx` - Componente principal
- `frontend/src/components/FloatingHelpButton.css` - Estilos
- `frontend/.env` - Configuración de enlaces
- `frontend/manualusuarioconfig.env` - Documentación de configuración
