# FavoriteButton Component

Botón animado para marcar/desmarcar elementos como favoritos con efecto de estrella expandible.

## Licencia

Este componente está basado en un diseño de **icochran10** publicado en Uiverse.io bajo licencia MIT.

### MIT License

```
Copyright (c) 2025 icochran10

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

### Adaptación

El diseño HTML/Tailwind original fue adaptado a React con CSS puro por el equipo de Ugoke, manteniendo la esencia y funcionalidad del diseño original.

## Uso

```jsx
import FavoriteButton from './components/FavoriteButton';

function MyComponent() {
  const [isFavorite, setIsFavorite] = useState(false);

  return (
    <FavoriteButton
      isFavorite={isFavorite}
      onChange={setIsFavorite}
      size="medium"
      showLabel={true}
    />
  );
}
```

## Props

| Prop | Tipo | Default | Descripción |
|------|------|---------|-------------|
| `isFavorite` | boolean | - | Estado del favorito (requerido) |
| `onChange` | function | - | Callback cuando cambia el estado |
| `size` | string | 'medium' | Tamaño: 'small', 'medium', 'large' |
| `showLabel` | boolean | true | Mostrar/ocultar el texto "FAVORITO" |
| `className` | string | '' | Clases CSS adicionales |
| `disabled` | boolean | false | Deshabilitar el botón |

## Características

- ✨ Animación suave de expansión al hacer hover
- ⭐ Estrella que se expande desde el centro
- 🎨 Colores amber/dorado para indicar favorito
- 📱 Responsive y adaptable
- ♿ Accesible con checkbox oculto
- 🎯 Tres tamaños predefinidos

## Implementado en

- `/planificacion` - PlanDetailModal (Consultar Planificación)
- `/planificacion` - PlanFormModal (Crear/Editar Planificación)
- `/pacientes` - PlanificacionesTab (Planificaciones de Paciente)

## Créditos

- **Diseño Original:** icochran10 (Uiverse.io)
- **Adaptación React:** Equipo Ugoke
- **Licencia:** MIT
