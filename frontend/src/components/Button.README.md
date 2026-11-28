# Componente Button - Sistema Ugoke

Sistema de botones personalizado para reemplazar los botones de Bootstrap en toda la aplicación.

## Características

- ✨ Diseño moderno con gradientes y animaciones
- 🎨 Coherente con la paleta de colores del sistema
- ♿ Accesible y responsivo
- 🌓 Soporte para modo claro y oscuro
- 📐 Múltiples tamaños y variantes

## Uso Básico

```jsx
import Button from '@/components/Button';

// Botón primario
<Button variant="primary" onClick={handleClick}>
  Guardar
</Button>

// Botón de cancelar
<Button variant="secondary" onClick={handleCancel}>
  Cancelar
</Button>

// Botón de eliminar
<Button variant="danger" onClick={handleDelete}>
  Eliminar
</Button>

// Botón de éxito
<Button variant="success" onClick={handleSuccess}>
  Confirmar
</Button>
```

## Variantes Disponibles

### Sólidas
- `primary` - Azul médico (acciones principales)
- `secondary` - Gris (acciones secundarias, cancelar)
- `success` - Verde (confirmar, guardar con éxito)
- `danger` - Rojo (eliminar, acciones destructivas)
- `warning` - Amarillo (advertencias)
- `info` - Turquesa (información)

### Outline (Bordes)
- `outline-primary` - Borde azul
- `outline-secondary` - Borde gris
- `outline-danger` - Borde rojo
- `outline-info` - Borde turquesa
- `outline-light` - Borde claro (para fondos oscuros)

## Tamaños

```jsx
<Button size="sm">Pequeño</Button>
<Button size="md">Mediano (por defecto)</Button>
<Button size="lg">Grande</Button>
```

## Props

| Prop | Tipo | Default | Descripción |
|------|------|---------|-------------|
| `variant` | string | `'primary'` | Tipo de botón (ver variantes) |
| `size` | string | `'md'` | Tamaño: 'sm', 'md', 'lg' |
| `disabled` | boolean | `false` | Estado deshabilitado |
| `onClick` | function | - | Función al hacer clic |
| `type` | string | `'button'` | Tipo HTML: 'button', 'submit', 'reset' |
| `className` | string | `''` | Clases CSS adicionales |
| `children` | ReactNode | - | Contenido del botón |

## Ejemplos de Uso por Contexto

### Formularios

```jsx
// Botones de formulario
<div className="d-flex gap-2 justify-content-end">
  <Button variant="secondary" onClick={onClose}>
    Cancelar
  </Button>
  <Button variant="primary" type="submit" disabled={isSubmitting}>
    {isEdit ? 'Actualizar' : 'Guardar'}
  </Button>
</div>
```

### Acciones Destructivas

```jsx
// Eliminar con confirmación
<Button variant="danger" onClick={handleDelete}>
  <i className="bi bi-trash"></i> Eliminar
</Button>
```

### Botones de Acción

```jsx
// Crear nuevo
<Button variant="primary" onClick={handleCreate}>
  <i className="bi bi-plus-circle"></i> Nuevo Paciente
</Button>

// Ver detalles
<Button variant="outline-primary" size="sm" onClick={handleView}>
  <i className="bi bi-eye"></i> Ver
</Button>

// Editar
<Button variant="outline-secondary" size="sm" onClick={handleEdit}>
  <i className="bi bi-pencil"></i> Editar
</Button>
```

### Botones con Íconos

```jsx
// Botón circular
<Button variant="outline-light" size="sm" className="rounded-circle">
  <i className="bi bi-x"></i>
</Button>

// Botón con ícono y texto
<Button variant="success" onClick={handleSave}>
  <i className="bi bi-check-circle"></i> Confirmar
</Button>
```

## Guía de Uso por Acción

### Guardar / Crear
- Usar: `variant="primary"` o `variant="success"`
- Texto: "Guardar", "Crear", "Registrar"

### Cancelar / Cerrar
- Usar: `variant="secondary"` o `variant="outline-secondary"`
- Texto: "Cancelar", "Cerrar"

### Eliminar / Borrar
- Usar: `variant="danger"` o `variant="outline-danger"`
- Texto: "Eliminar", "Borrar"

### Editar / Modificar
- Usar: `variant="outline-primary"` o `variant="outline-secondary"`
- Texto: "Editar", "Modificar"

### Ver / Detalles
- Usar: `variant="outline-primary"` o `variant="info"`
- Texto: "Ver", "Detalles"

## Migración desde Bootstrap

### Reemplazo de clases

```jsx
// Antes (Bootstrap)
<button className="btn btn-primary">Guardar</button>

// Después (Ugoke)
<Button variant="primary">Guardar</Button>

// Antes (Bootstrap)
<button className="btn btn-outline-secondary btn-sm">Cancelar</button>

// Después (Ugoke)
<Button variant="outline-secondary" size="sm">Cancelar</Button>

// Antes (Bootstrap)
<button className="btn btn-danger" onClick={handleDelete}>Eliminar</button>

// Después (Ugoke)
<Button variant="danger" onClick={handleDelete}>Eliminar</Button>
```

## Accesibilidad

- ✅ Soporte completo de teclado
- ✅ Estados focus visibles
- ✅ Estados disabled correctamente manejados
- ✅ Colores con contraste adecuado

## Notas

- Los botones tienen animaciones suaves al hacer hover y click
- Se adaptan automáticamente al modo oscuro
- Mantienen consistencia visual en toda la aplicación
- Compatible con íconos de Bootstrap Icons
