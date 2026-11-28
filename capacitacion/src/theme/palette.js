// Paleta de Ugoke: los mismos celestes de la plataforma ugoke.com.ar.
// Modo claro: blanco y celeste. Modo oscuro: negro y celeste.
// Toda la página toma sus colores de este archivo.

// Protagonista: botones, títulos y selección.
// celeste[600] es el azul del ícono de Ugoke (botones sobre blanco, contraste AA).
// celeste[400] es el celeste de las tarjetas de la plataforma.
// En modo oscuro los botones usan celeste[200] sobre negro.
export const celeste = {
  50: '#EFF8FD',
  100: '#DCF0FA',
  200: '#A9E0F7',
  300: '#6CCAF0',
  400: '#38B6E6',
  500: '#1496D1',
  600: '#0A78B2',
  700: '#0B6496',
  800: '#0D527A',
  900: '#0E4363',
  950: '#082A40'
};

// Neutros fríos: textos y bordes en modo claro; en modo oscuro, el negro de fondo (950) y las tarjetas (900)
export const neutro = {
  50: '#F5F8FA',
  100: '#EDF1F5',
  200: '#DFE5EB',
  300: '#C5CFD8',
  400: '#96A3B0',
  500: '#687684',
  600: '#4F5B68',
  700: '#3A4550',
  800: '#232B34', // texto de lectura
  900: '#131920',
  950: '#0A0E13'
};

// Un tinte suave por sección, para saber siempre dónde estás (ver data-modulo en index.css)
export const pastel = {
  celeste: '#EAF6FC',
  hielo: '#EEF3F8',
  agua: '#E6F6F5',
  bruma: '#F0F3F7',
  lavanda: '#EEF0FA'
};

// Los mismos tintes en modo oscuro: apenas despegados del negro
export const pastelOscuro = {
  celeste: '#0F2433',
  hielo: '#131C26',
  agua: '#0F2029',
  bruma: '#161C23',
  lavanda: '#141B29'
};

// Verde: respuestas correctas y lo terminado
export const verde = {
  50: '#EEF8F3',
  100: '#D6F0E3',
  200: '#AFE0C9',
  300: '#7BC9A8',
  400: '#48AE86',
  500: '#26926B',
  600: '#1A7756',
  700: '#165F46',
  800: '#144C39',
  900: '#113E2F',
  950: '#08241B'
};

// Rojo: errores, dolor y emergencias. Se distingue bien del celeste de las acciones.
export const rojo = {
  50: '#FEF3F2',
  100: '#FDE4E2',
  200: '#FBCDC9',
  300: '#F6A8A1',
  400: '#EE776C',
  500: '#DE5244',
  600: '#C2392C',
  700: '#A12E23',
  800: '#852821',
  900: '#6E2520',
  950: '#3C0F0C'
};

// Botón de WhatsApp: un verde que los pacientes reconocen
export const whatsapp = { DEFAULT: '#1F6E4F', oscuro: '#185A40' };

// Ámbar: avisos ("revisar") y el sol del dibujo de inicio
export const ambar = {
  50: '#FEFAEE',
  100: '#FCF2D3',
  200: '#F8E4A8',
  300: '#F0CF73',
  400: '#E4B74D',
  500: '#C99A30',
  600: '#A67C23',
  700: '#85621D',
  800: '#694D18',
  900: '#513C14',
  950: '#2F230B'
};

// Las dos series del gráfico de brecha del informe ("dice que lo sabe" / "lo resuelve").
// Validadas para daltonismo y contraste, con un tono propio para cada modo.
export const serie = {
  declara: '#4C53BF',
  'declara-oscuro': '#565FCB',
  resuelve: '#1496D1',
  'resuelve-oscuro': '#18A0D8'
};

// Índigo: detalles del dibujo de inicio
export const indigo = {
  50: '#F2F4FD',
  100: '#E5E9FB',
  200: '#CDD5F7',
  300: '#A9B6F0',
  400: '#7F8EE5',
  500: '#5F6BD6',
  600: '#4C53BF',
  700: '#3F439B',
  800: '#363A7C',
  900: '#303463',
  950: '#1D1F3A'
};
