// El informe de capacitadores guarda el Ã­ndice de cada opciÃ³n: no cambiar el orden
// de las opciones ni los id de los casos, solo sus textos.
export const simulatorStages = [
  {
    number: 1,
    title: 'Antes de empezar',
    description: 'CÃ³mo entrar fÃ¡cil y cuidar tu informaciÃ³n.',
    cases: [
      {
        id: 1,
        tema: 'Cerrar sesiÃ³n en un celular que no es tuyo',
        repaso: { tab: 'acceso-y-perfil', label: 'Repasar el mÃ³dulo 1' },
        text: 'Terminaste tu rutina con el celular de un familiar. Â¿QuÃ© hacÃ©s antes de devolverlo?',
        options: [
          {
            text: 'Minimizo el navegador o bloqueo el telÃ©fono.',
            correct: false,
            feedback: 'AsÃ­ tu sesiÃ³n sigue abierta, y quien use el celular despuÃ©s puede ver tu informaciÃ³n. Lo seguro es tocar "Cerrar sesiÃ³n".'
          },
          {
            text: 'Toco "Cerrar sesiÃ³n" en el menÃº lateral de Ugoke.',
            correct: true,
            feedback: 'Con la sesiÃ³n cerrada, tu informaciÃ³n de salud queda protegida.'
          },
          {
            text: 'Borro las fotos y las apps del celular para no dejar rastro.',
            correct: false,
            feedback: 'No hace falta, y puede ser un problema para quien te prestÃ³ el celular. AdemÃ¡s, tu sesiÃ³n seguirÃ­a abierta. Alcanza con tocar "Cerrar sesiÃ³n".'
          }
        ]
      },
      {
        id: 2,
        tema: 'Crear el acceso directo en tu celular',
        repaso: { tab: 'inicio', label: 'Ver el acceso directo en Inicio' },
        text: 'QuerÃ©s entrar a hacer tus ejercicios sin buscar el enlace todos los dÃ­as. Â¿QuÃ© es lo mÃ¡s prÃ¡ctico?',
        options: [
          {
            text: 'Mandarme el enlace por correo todos los dÃ­as.',
            correct: false,
            feedback: 'Funciona, pero es un trabajo de mÃ¡s cada dÃ­a. Con un acceso directo entrÃ¡s de un toque.'
          },
          {
            text: 'Dejar el navegador abierto todo el tiempo.',
            correct: false,
            feedback: 'Gasta baterÃ­a y, si el celular se reinicia, perdÃ©s la pantalla. Un acceso directo es mÃ¡s simple.'
          },
          {
            text: 'Crear un acceso directo en la pantalla del celular.',
            correct: true,
            feedback: 'Con el acceso directo entrÃ¡s a Ugoke de un toque, como a cualquier app. Si todavÃ­a no lo hiciste, estÃ¡ explicado en Inicio.'
          }
        ]
      },
      {
        id: 3,
        tema: 'QuÃ© hacer si te olvidÃ¡s la clave',
        repaso: { tab: 'contacto', label: 'Repasar el mÃ³dulo 3' },
        text: 'QuerÃ©s entrar a Ugoke, aparece "Credenciales incorrectas" y no te acordÃ¡s de la clave. Â¿QuÃ© hacÃ©s?',
        options: [
          {
            text: 'Le escribo a soporte (contacto@ugoke.com) o le pido una clave nueva a mi kinesiÃ³logo.',
            correct: true,
            feedback: 'AsÃ­ recuperÃ¡s tu clave de forma segura y no perdÃ©s nada de tu historial.'
          },
          {
            text: 'Creo una cuenta nueva con el DNI de un familiar para ver los ejercicios.',
            correct: false,
            feedback: 'Cada plan estÃ¡ armado para una sola persona. Hacer los ejercicios de otra cuenta puede lastimarte.'
          },
          {
            text: 'Pruebo muchas claves distintas, una atrÃ¡s de otra, hasta que alguna funcione.',
            correct: false,
            feedback: 'Muchos intentos seguidos pueden bloquear tu acceso por seguridad. Mejor pedile ayuda a soporte o a tu kinesiÃ³logo.'
          }
        ]
      }
    ]
  },
  {
    number: 2,
    title: 'Haciendo tus ejercicios',
    description: 'CÃ³mo seguir tu plan y quÃ© hacer si algo duele.',
    cases: [
      {
        id: 4,
        tema: 'Respetar series, repeticiones y descansos',
        repaso: { tab: 'mis-ejercicios', label: 'Repasar el mÃ³dulo 2' },
        text: 'Tu plan dice: "3 series de 10 repeticiones, con 45 segundos de descanso". Â¿CÃ³mo lo hacÃ©s?',
        options: [
          {
            text: 'Hago 10 repeticiones, descanso 45 segundos y repito hasta completar 3 veces.',
            correct: true,
            feedback: 'El descanso tambiÃ©n es parte del ejercicio: le da tiempo al mÃºsculo para recuperarse.'
          },
          {
            text: 'Hago las 30 repeticiones seguidas, asÃ­ termino mÃ¡s rÃ¡pido.',
            correct: false,
            feedback: 'Sin descanso, el mÃºsculo se cansa antes y el cuerpo compensa con malas posturas. RespetÃ¡ las pausas.'
          },
          {
            text: 'Hago 3 repeticiones cada media hora, a lo largo de todo el dÃ­a.',
            correct: false,
            feedback: 'AsÃ­ no se cumple lo que indicÃ³ tu kinesiÃ³logo. HacÃ© las 3 series en un mismo momento, con sus descansos.'
          }
        ]
      },
      {
        id: 5,
        tema: 'Frenar si aparece un dolor fuerte',
        repaso: { tab: 'contacto', label: 'Repasar el mÃ³dulo 3' },
        text: 'En la repeticiÃ³n 6 sentÃ­s de golpe un dolor fuerte y punzante en la zona que estÃ¡s tratando, como un 7 de 10. Â¿QuÃ© hacÃ©s?',
        options: [
          {
            text: 'Aprieto los dientes y termino la serie: si duele, es porque sirve.',
            correct: false,
            feedback: 'Eso de "si no duele, no sirve" es un mito. Un dolor fuerte y de golpe es un aviso de tu cuerpo: frenÃ¡.'
          },
          {
            text: 'Freno, dejo descansar la zona y le escribo a mi kinesiÃ³logo por WhatsApp (351 555-0199).',
            correct: true,
            feedback: 'Frenar a tiempo evita un problema mayor, y tu kinesiÃ³logo puede revisar o ajustar tu plan.'
          },
          {
            text: 'Tomo analgÃ©sicos por mi cuenta y sigo con la rutina para que se me pase.',
            correct: false,
            feedback: 'El analgÃ©sico puede tapar una lesiÃ³n y demorar el tratamiento. FrenÃ¡ y avisale a tu kinesiÃ³logo.'
          }
        ]
      },
      {
        id: 6,
        tema: 'Cuidar la postura antes que la velocidad',
        repaso: { tab: 'mis-ejercicios', label: 'Repasar el mÃ³dulo 2' },
        text: 'QuerÃ©s terminar rÃ¡pido y, por apurarte, notÃ¡s que empezÃ¡s a arquear la espalda. Â¿QuÃ© es lo mÃ¡s importante?',
        options: [
          {
            text: 'Seguir igual de rÃ¡pido, aunque sienta un tirÃ³n en la cintura.',
            correct: false,
            feedback: 'Los tirones por ir rÃ¡pido pueden lastimar la espalda. En rehabilitaciÃ³n importa mÃ¡s hacerlo bien que hacerlo rÃ¡pido.'
          },
          {
            text: 'Dejar la rutina para siempre, porque no me sale.',
            correct: false,
            feedback: 'No hace falta dejar. Alcanza con bajar la velocidad y cuidar la postura.'
          },
          {
            text: 'Bajar el ritmo y mantener la espalda derecha y estable.',
            correct: true,
            feedback: 'Cada movimiento bien hecho vale mÃ¡s que terminar rÃ¡pido. El ritmo lo marcÃ¡s vos.'
          }
        ]
      }
    ]
  },
  {
    number: 3,
    title: 'Por tu cuenta',
    description: 'CÃ³mo seguir sin internet, a quiÃ©n pedirle ayuda y cÃ³mo llegar a tu control.',
    cases: [
      {
        id: 7,
        tema: 'Seguir tu plan sin internet',
        repaso: { tab: 'mis-ejercicios', label: 'Repasar el mÃ³dulo 2' },
        text: 'Es sÃ¡bado a la maÃ±ana, se cortÃ³ internet y te toca hacer tus ejercicios. Â¿QuÃ© hacÃ©s?',
        options: [
          {
            text: 'Dejo los ejercicios hasta que vuelva internet.',
            correct: false,
            feedback: 'No hace falta frenar: podÃ©s seguir con el PDF de tu plan. Cortar varios dÃ­as puede demorar tu recuperaciÃ³n.'
          },
          {
            text: 'Sigo mi rutina con el PDF de mi plan, que descarguÃ© antes.',
            correct: true,
            feedback: 'Con el PDF descargado o impreso seguÃ­s tu plan sin depender de internet.'
          },
          {
            text: 'Hago ejercicios que veo en las redes sociales.',
            correct: false,
            feedback: 'Esos ejercicios no estÃ¡n pensados para vos: pueden empeorar tu problema o hacerte caer.'
          }
        ]
      },
      {
        id: 8,
        tema: 'Elegir el canal correcto para cada consulta',
        repaso: { tab: 'contacto', label: 'Repasar el mÃ³dulo 3' },
        text: 'TenÃ©s un problema con tu clave de Ugoke y no podÃ©s resolverlo por tu cuenta. Â¿A quiÃ©n recurrÃ­s?',
        options: [
          {
            text: 'Llamo al 107 o voy a la guardia del hospital.',
            correct: false,
            feedback: 'El 107 es para emergencias mÃ©dicas graves. De las claves se ocupa soporte.'
          },
          {
            text: 'Dejo la rehabilitaciÃ³n, porque no puedo entrar.',
            correct: false,
            feedback: 'No hace falta dejar por una clave: soporte te ayuda a resolverlo.'
          },
          {
            text: 'Le escribo a soporte (contacto@ugoke.com) y dejo el WhatsApp para consultas de salud.',
            correct: true,
            feedback: 'Soporte se ocupa de la pÃ¡gina y tu kinesiÃ³logo, de tu cuerpo. AsÃ­ cada consulta llega a quien corresponde.'
          }
        ]
      },
      {
        id: 9,
        tema: 'Preparar tu control con el kinesiÃ³logo',
        repaso: { tab: 'mis-ejercicios', label: 'Repasar el mÃ³dulo 2' },
        text: 'Completaste tus sesiones de la semana y pronto tenÃ©s control con tu kinesiÃ³logo. Â¿QuÃ© te conviene hacer antes?',
        options: [
          {
            text: 'Reviso mis planes en Ugoke y anoto cÃ³mo me sentÃ­ con los ejercicios.',
            correct: true,
            feedback: 'Con esas notas, tu kinesiÃ³logo puede ajustar mejor tu plan.'
          },
          {
            text: 'Me agrego mÃ¡s repeticiones por mi cuenta, para avanzar mÃ¡s rÃ¡pido.',
            correct: false,
            feedback: 'Cambiar la carga es una decisiÃ³n de tu kinesiÃ³logo. Contale cÃ³mo te sentÃ­s y lo definen en el control.'
          },
          {
            text: 'Borro el acceso directo de Ugoke, para no llevar registros al control.',
            correct: false,
            feedback: 'AsÃ­ te costarÃ­a mÃ¡s entrar, y tu kinesiÃ³logo necesita saber cÃ³mo venÃ­s. Mejor llevÃ¡ tus anotaciones.'
          }
        ]
      }
    ]
  }
];
