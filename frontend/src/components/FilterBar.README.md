# FilterBar Component

Componente de filtros estandarizado para mantener un diseño consistente en todas las páginas de la aplicación.

## Características

- 🎨 Diseño moderno y consistente
- 🌓 Soporte para tema claro/oscuro
- 📱 Totalmente responsive
- 🔧 Altamente configurable
- ♿ Accesible

## Uso

```jsx
import FilterBar from '../../components/FilterBar';

<FilterBar
  filters={[
    {
      type: 'text',
      label: 'Nombre',
      value: searchValue,
      onChange: (e) => setSearchValue(e.target.value),
      placeholder: 'Buscar por nombre...',
      flex: '1 1 220px'
    },
    {
      type: 'select',
      label: 'Estado',
      value: statusFilter,
      onChange: (e) => setStatusFilter(e.target.value),
      flex: '0 0 180px',
      options: [
        { value: '', label: 'Todos' },
        { value: 'activo', label: 'Activo' },
        { value: 'inactivo', label: 'Inactivo' }
      ]
    }
  ]}
  onRefresh={() => resetFilters()}
  refreshLabel="Refrescar"
  showRefresh={true}
/>
```

## Props

### `filters` (Array) - Requerido

Array de objetos con la configuración de cada filtro. Cada objeto puede tener:

#### Propiedades comunes:
- `type` (string): Tipo de filtro - `'text'`, `'select'`, o `'number'`
- `label` (string): Etiqueta del filtro
- `value` (any): Valor actual del filtro
- `onChange` (function): Función callback cuando cambia el valor
- `flex` (string): Valor CSS flex (default: `'1 1 220px'`)
- `minWidth` (string): Ancho mínimo CSS (default: `'180px'`)
- `disabled` (boolean): Si el filtro está deshabilitado

#### Para type='text':
- `placeholder` (string): Texto placeholder
- `onKeyDown` (function): Función para manejar eventos de teclado

#### Para type='select':
- `options` (array): Array de objetos `{ value, label }`

#### Para type='number':
- `placeholder` (string): Texto placeholder
- `min` (number): Valor mínimo
- `max` (number): Valor máximo

### `onRefresh` (Function)

Callback para el botón de refrescar/limpiar filtros.

### `refreshLabel` (String)

Texto del botón de refrescar (default: `"Refrescar"`).

### `showRefresh` (Boolean)

Si se debe mostrar el botón de refrescar (default: `true`).

### `className` (String)

Clases CSS adicionales para el contenedor.

## Ejemplos

### Filtro simple de búsqueda

```jsx
<FilterBar
  filters={[
    {
      type: 'text',
      label: 'Buscar',
      value: search,
      onChange: (e) => setSearch(e.target.value),
      placeholder: 'Buscar...',
      flex: '1 1 100%'
    }
  ]}
  onRefresh={() => setSearch('')}
  refreshLabel="Limpiar"
  showRefresh={!!search}
/>
```

### Múltiples filtros con select

```jsx
<FilterBar
  filters={[
    {
      type: 'text',
      label: 'Buscar por nombre',
      value: nombre,
      onChange: (e) => setNombre(e.target.value),
      placeholder: 'Nombre...',
      flex: '1 1 250px'
    },
    {
      type: 'select',
      label: 'Zona',
      value: zona,
      onChange: (e) => setZona(e.target.value),
      flex: '0 0 180px',
      options: zonas.map(z => ({ value: z.id, label: z.nombre }))
    },
    {
      type: 'select',
      label: 'Tipo',
      value: tipo,
      onChange: (e) => setTipo(e.target.value),
      flex: '0 0 180px',
      disabled: loadingTipos,
      options: tipos.map(t => ({ value: t.id, label: t.nombre }))
    }
  ]}
  onRefresh={handleReset}
/>
```

### Con números

```jsx
<FilterBar
  filters={[
    {
      type: 'number',
      label: 'Edad mínima',
      value: edadMin,
      onChange: (e) => setEdadMin(e.target.value),
      placeholder: '18',
      min: 0,
      max: 120,
      flex: '0 0 150px'
    },
    {
      type: 'number',
      label: 'Edad máxima',
      value: edadMax,
      onChange: (e) => setEdadMax(e.target.value),
      placeholder: '65',
      min: 0,
      max: 120,
      flex: '0 0 150px'
    }
  ]}
  onRefresh={() => {
    setEdadMin('');
    setEdadMax('');
  }}
/>
```

## Estilo

El componente incluye estilos predefinidos con:
- Gradientes modernos
- Transiciones suaves
- Estados hover y focus
- Soporte para tema oscuro
- Diseño responsive

Los estilos se pueden personalizar mediante la prop `className` o sobrescribiendo las clases CSS en tu propio archivo de estilos.

## Tema Oscuro

El componente detecta automáticamente el tema mediante el atributo `[data-theme="dark"]` y ajusta los colores apropiadamente.

## Responsive

En pantallas pequeñas (móviles):
- Los filtros se apilan verticalmente
- Ocupan el 100% del ancho
- El botón de refrescar se expande para ocupar todo el ancho
- Tamaños de fuente reducidos para mejor legibilidad

## Páginas que usan este componente

- ✅ PacientesPage
- ✅ ExercisePage
- ✅ PlanificacionPage
- ✅ MisPlanesPage
