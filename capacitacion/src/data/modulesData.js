export const modulesData = [
  {
    id: 'acceso-y-perfil',
    number: 1,
    title: 'Entrar a Ugoke y ver tu perfil',
    shortTitle: 'Entrar a Ugoke',
    description: 'CÃ³mo entrar con tu DNI, revisar tus datos y cambiar tu clave, desde el celular o la compu.'
  },
  {
    id: 'mis-ejercicios',
    number: 2,
    title: 'Tus planes y ejercicios',
    shortTitle: 'Tus ejercicios',
    description: 'CÃ³mo ver tu plan, repasar los anteriores, entender series y repeticiones, y descargar tu rutina en PDF.'
  },
  {
    id: 'contacto',
    number: 3,
    title: 'A quiÃ©n pedirle ayuda',
    shortTitle: 'Pedir ayuda',
    description: 'CÃ³mo escribirle a tu kinesiÃ³logo por WhatsApp y dÃ³nde encontrar ayuda si tenÃ©s dudas con la pÃ¡gina.'
  },
  {
    id: 'evaluacion',
    number: 4,
    title: 'ComprobÃ¡ lo que aprendiste',
    shortTitle: 'Comprobar',
    description: 'Situaciones de todos los dÃ­as y una lista de lo que ya sabÃ©s hacer.'
  }
];

// Podcasts grabados por el equipo: cualquier MP3 o M4A guardado en src/assets/audio/ se incluye
// automÃ¡ticamente al compilar. Si falta alguno, la audio-guÃ­a usa la voz sintetizada del navegador.
const recordedAudio = import.meta.glob('../assets/audio/*.{mp3,m4a}', {
  eager: true,
  query: '?url',
  import: 'default'
});

// Nombre del archivo sin extensiÃ³n: sirve tanto el .m4a como el .mp3 (si estÃ¡n los dos, gana el .m4a)
const audioFiles = {
  'inicio': 'inicio',
  'acceso-y-perfil': 'modulo-1',
  'mis-ejercicios': 'modulo-2',
  'contacto': 'modulo-3',
  'evaluacion': 'modulo-4',
  'encuesta': 'encuesta'
};

const findAudio = (name) =>
  recordedAudio[`../assets/audio/${name}.m4a`] || recordedAudio[`../assets/audio/${name}.mp3`] || null;

export const moduleAudioTracks = Object.fromEntries(
  Object.entries(audioFiles).map(([tabId, name]) => [tabId, findAudio(name)])
);

export const audioScripts = {
  'inicio': "Hola, te damos la bienvenida a la capacitaciÃ³n de Ugoke. AcÃ¡ vas a aprender, paso a paso, a usar la plataforma para hacer tus ejercicios en casa. Si todavÃ­a no lo hiciste, empezÃ¡ creando el acceso directo en tu celular. DespuÃ©s seguÃ­ por el mÃ³dulo 1. PodÃ©s ir a tu ritmo y volver cuando quieras.",
  'acceso-y-perfil': "En este mÃ³dulo vas a aprender a entrar a Ugoke por primera vez. Tu kinesiÃ³logo crea tu ficha y te da tu usuario, que es tu DNI, y una clave temporal. PodÃ©s entrar desde el celular o la computadora. Acordate de cambiar tu clave, y de tocar Cerrar sesiÃ³n si usÃ¡s un equipo que no es tuyo.",
  'mis-ejercicios': "En este mÃ³dulo vas a aprender a ver tu plan de ejercicios. A la izquierda de la pantalla estÃ¡ tu plan en progreso. Al tocar un ejercicio, ves cuÃ¡ntas series y repeticiones te indicÃ³ tu kinesiÃ³logo, y el tiempo. Si te vas a quedar sin internet, descargÃ¡ antes tu plan en PDF.",
  'contacto': "En este mÃ³dulo vas a ver a quiÃ©n pedirle ayuda y vas a conocer a nuestro equipo. La regla es simple: si tenÃ©s dudas con la pÃ¡gina, mirÃ¡ el video tutorial o escribile a soporte. Si sentÃ­s un dolor fuerte o una molestia mientras hacÃ©s un ejercicio, frenÃ¡ y escribile enseguida a tu kinesiÃ³logo por WhatsApp, al 351 555-0199.",
  'evaluacion': "Llegaste al Ãºltimo mÃ³dulo. No es un examen: son nueve situaciones de todos los dÃ­as, para que compruebes lo que aprendiste. DespuÃ©s vas a marcar lo que ya sabÃ©s hacer.",
  'encuesta': "Tu opiniÃ³n nos ayuda mucho. En esta encuesta nos podÃ©s contar cÃ³mo te resultÃ³ la capacitaciÃ³n y quÃ© mejorarÃ­as. Es anÃ³nima y lleva menos de 2 minutos."
};
