# UserStatusDialog Component

## 📋 Descripción

Componente de diálogo que se muestra cuando un usuario con estado `SUSPENDIDO` o `INACTIVO` intenta iniciar sesión. Presenta un overlay difuminado de color (amarillo para suspendido, rojo para inactivo) que cubre toda la pantalla, con un modal informativo centrado.

## 🎨 Características Visuales

### Estado SUSPENDIDO
- **Overlay**: Fondo difuminado amarillo (`rgba(255, 193, 7, 0.85)`)
- **Borde del card**: Amarillo (`#FFC107`)
- **Icono**: Símbolo de alerta en fondo amarillo claro
- **Botón**: Degradado amarillo

### Estado INACTIVO
- **Overlay**: Fondo difuminado rojo (`rgba(220, 53, 69, 0.85)`)
- **Borde del card**: Rojo (`#DC3545`)
- **Icono**: Símbolo de alerta en fondo rojo claro
- **Botón**: Degradado rojo

## 🚀 Uso

```jsx
import UserStatusDialog from '../../components/UserStatusDialog';

function MyComponent() {
  const [statusDialog, setStatusDialog] = useState({ 
    show: false, 
    estado: null 
  });

  return (
    <UserStatusDialog
      show={statusDialog.show}
      estado={statusDialog.estado} // 'SUSPENDIDO' o 'INACTIVO'
      onClose={() => setStatusDialog({ show: false, estado: null })}
    />
  );
}
```

## 📝 Props

| Prop | Tipo | Requerido | Descripción |
|------|------|-----------|-------------|
| `show` | `boolean` | Sí | Controla la visibilidad del diálogo |
| `estado` | `string` | Sí | Estado del usuario: `'SUSPENDIDO'` o `'INACTIVO'` |
| `onClose` | `function` | Sí | Callback ejecutado al cerrar el diálogo |

## 🔄 Flujo de Funcionamiento

1. **Login**: Usuario ingresa credenciales
2. **Autenticación**: Backend valida credenciales y retorna usuario con campo `estado`
3. **Navegación**: Usuario es redirigido al dashboard
4. **Verificación en Dashboard**: El `DashboardBootstrap` verifica si `estado === 'SUSPENDIDO'` o `estado === 'INACTIVO'`
5. **Bloqueo**: Si el estado es suspendido o inactivo:
   - Se muestra el `UserStatusDialog` sobre toda la interfaz del dashboard
   - El usuario puede ver la interfaz difuminada detrás del modal
   - Al hacer clic en "Entendido", se cierra la sesión automáticamente
   - El usuario es redirigido a la pantalla de login
6. **Acceso Normal**: Si el estado es ACTIVO, el usuario accede normalmente al dashboard

## 🎯 Implementación en Dashboard

```jsx
// En DashboardBootstrap.jsx
const [userStatusDialog, setUserStatusDialog] = useState({ show: false, estado: null });

// Verificar estado del usuario al cargar el dashboard
useEffect(() => {
  if (user?.rol === 'paciente' && (user?.estado === 'SUSPENDIDO' || user?.estado === 'INACTIVO')) {
    setUserStatusDialog({ show: true, estado: user.estado });
  }
}, [user]);

// Manejar el cierre del diálogo (cerrar sesión)
const handleUserStatusDialogClose = () => {
  sessionStorage.removeItem("accessToken");
  setUser(null);
  navigate("/login", { replace: true });
};

// Renderizar el componente
<UserStatusDialog
  show={userStatusDialog.show}
  estado={userStatusDialog.estado}
  onClose={handleUserStatusDialogClose}
/>
```

## 🌙 Modo Oscuro

El componente incluye soporte completo para modo oscuro:
- Fondo del card adaptado
- Colores de texto ajustados
- Iconos con opacidad reducida para mejor contraste

## 📱 Responsive

- **Desktop**: Modal de 520px de ancho
- **Tablet**: 90% del ancho de la pantalla
- **Mobile**: 95% del ancho con ajustes en tamaños de fuente e íconos

## 🔒 Accesibilidad

- `role="alert"` para indicar contenido importante
- `aria-modal="true"` para indicar que es un modal
- Prevención de scroll del body cuando está abierto
- Click en overlay para cerrar
- Animaciones suaves y no invasivas

## 🎭 Animaciones

- **fadeIn**: Transición suave del overlay (0.3s)
- **slideUp**: Deslizamiento del card desde abajo (0.4s)
- **Hover**: Elevación del botón con sombra

## 📦 Archivos Relacionados

- **Componente**: `frontend/src/components/UserStatusDialog.jsx`
- **Estilos**: `frontend/src/components/UserStatusDialog.css`
- **Implementación**: `frontend/src/pages/dashboard/DashboardBootstrap.jsx`
- **Backend**: `api/services/usuarioService.js` (retorna el estado)
- **Modelo**: `api/models/estadoPaciente.js` (estados disponibles)

## 🗄️ Estados en Base de Datos

Los estados posibles están definidos en la tabla `estados_paciente`:
- `ACTIVO`: Usuario puede acceder normalmente
- `SUSPENDIDO`: Usuario bloqueado temporalmente
- `INACTIVO`: Usuario dado de baja

## 💡 Notas Importantes

1. Solo los usuarios con rol `paciente` tienen estados asociados
2. Los profesionales siempre tienen estado `'activo'` por defecto
3. El componente solo se renderiza si `estado === 'SUSPENDIDO'` o `estado === 'INACTIVO'`
4. El z-index es alto (10060-10061) para asegurar que aparezca sobre otros elementos
5. Se usa `ReactDOM.createPortal` para renderizar en el body y evitar problemas de stacking context
