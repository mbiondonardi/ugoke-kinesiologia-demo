/**
 * Script de población de datos ficticios para Ugoke Demo (SQLite).
 *
 * Uso:
 *   node scripts/seed-demo.js           # Siembra si la base no tiene usuarios
 *   node scripts/seed-demo.js --reset   # Recrea la base desde cero y la siembra
 *
 * IMPORTANTE: Todos los datos (DNIs, nombres, correos, teléfonos, historias
 * clínicas y turnos) son 100 % ficticios y exclusivos para demostración local.
 */
import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import bcrypt from "bcryptjs";
import sequelize, { initDb } from "../db.js";
import {
  setupAssociations,
  Usuario,
  EstadoPaciente,
  EstadoTurno,
  TipoNotificacion,
  TipoEjercicio,
  Zona,
  Sucursal,
  Profesional,
  ProfesionalSucursal,
  Paciente,
  Ejercicio,
  Plan,
  PlanEjercicio,
  Turno,
  Sesion,
} from "../models/index.js";
import { clearDecryptCache } from "../utils/crypto.js";
import { generarTurnosAutomaticamente } from "../services/turnoAutomaticoService.js";

const DEMO_PASSWORD = process.env.DEMO_PASSWORD || "Demo1234!";
const BCRYPT_ROUNDS = Number(process.env.BCRYPT_ROUNDS || 10);

function dateOffset({ days = 0, hours = 10, minutes = 0 }) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  d.setHours(hours, minutes, 0, 0);
  return d;
}

export async function seedDemoData({ reset = false, silentIfNotEmpty = false } = {}) {
  const dbDialect = (process.env.DB_DIALECT || "sqlite").toLowerCase();
  const storage = process.env.SQLITE_STORAGE || path.resolve("./data/dbUgoke.sqlite");

  if (reset && dbDialect === "sqlite") {
    // Sequelize abre el archivo SQLite de forma perezosa (al autenticar/consultar),
    // por lo que podemos borrar los archivos previos sin cerrar el ConnectionManager.
    for (const suffix of ["", "-wal", "-shm"]) {
      const target = `${storage}${suffix}`;
      if (fs.existsSync(target)) {
        fs.unlinkSync(target);
      }
    }
    clearDecryptCache();
    console.log("🧹 Base SQLite anterior eliminada para regenerar desde cero.");
  }

  await initDb();
  setupAssociations();

  const existingUsers = await Usuario.count();
  if (existingUsers > 0 && !reset) {
    if (!silentIfNotEmpty) {
      console.log(
        `ℹ️  La base ya contiene ${existingUsers} usuario(s). Usá "--reset" (npm run seed:reset) para reiniciarla.`
      );
    }
    return { seeded: false, existingUsers };
  }

  console.log("🌱 Sembrando datos ficticios de demostración en SQLite...");

  // 1. Catálogos base
  const estadosPacienteNombres = ["Activo", "Suspendido", "Inactivo"];
  const estadosPaciente = {};
  for (const nombre of estadosPacienteNombres) {
    const [row] = await EstadoPaciente.findOrCreate({ where: { nombre }, defaults: { nombre } });
    estadosPaciente[nombre] = row;
  }

  const estadosTurnoNombres = ["PROGRAMADO", "REALIZADO", "CANCELADO", "AUSENTE", "Confirmado"];
  const estadosTurno = {};
  for (const nombre of estadosTurnoNombres) {
    const [row] = await EstadoTurno.findOrCreate({ where: { nombre }, defaults: { nombre } });
    estadosTurno[nombre] = row;
  }

  for (const nombre of ["PROXIMO_TURNO", "REPROGRAMACION", "CANCELACION"]) {
    await TipoNotificacion.findOrCreate({ where: { nombre }, defaults: { nombre } });
  }

  const tiposEjercicio = {};
  for (const nombre of ["Fuerza", "Movilidad"]) {
    const [row] = await TipoEjercicio.findOrCreate({ where: { nombre }, defaults: { nombre } });
    tiposEjercicio[nombre] = row;
  }

  const zonasNombres = [
    "Cervical",
    "Hombro",
    "Codo",
    "Mano",
    "Dorsal",
    "Lumbar",
    "Cadera",
    "Rodilla",
    "Tobillo",
    "Pie",
  ];
  const zonas = {};
  for (const nombre of zonasNombres) {
    const [row] = await Zona.findOrCreate({ where: { nombre }, defaults: { nombre } });
    zonas[nombre] = row;
  }

  // Hash único reutilizado para los usuarios demo (misma contraseña de prueba)
  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, BCRYPT_ROUNDS);

  // 2. Profesionales (2 kinesiólogos ficticios)
  const uProf1 = await Usuario.create({
    nombre: "Lucas",
    apellido: "Herrera",
    dni: "30000001",
    email: "lucas.herrera@ugoke.demo",
    contrasena: passwordHash,
    telefono: "3515550101",
    rol: "profesional",
    primerLogin: false,
    passwordChangedAt: new Date(Date.now() - 86400000 * 30),
  });

  const prof1 = await Profesional.create({
    usuarioId: uProf1.id,
    especialidad: "Kinesiología Deportiva y Rehabilitación Traumatológica",
  });

  const uProf2 = await Usuario.create({
    nombre: "Valentina",
    apellido: "Morales",
    dni: "30000002",
    email: "valentina.morales@ugoke.demo",
    contrasena: passwordHash,
    telefono: "3515550102",
    rol: "profesional",
    primerLogin: false,
    passwordChangedAt: new Date(Date.now() - 86400000 * 30),
  });

  const prof2 = await Profesional.create({
    usuarioId: uProf2.id,
    especialidad: "Osteopatía y Reeducación Postural Global",
  });

  // 3. Sucursales ficticias y horarios de atención
  const sucCentro = await Sucursal.create({
    nombre: "Consultorio Centro (Demo)",
    direccion: "Av. Hipólito Yrigoyen 450, Piso 2, Córdoba",
  });

  const sucNuevaCba = await Sucursal.create({
    nombre: "Sede Nueva Córdoba (Demo)",
    direccion: "Bv. Chacabuco 920, Planta Baja, Córdoba",
  });

  await ProfesionalSucursal.create({
    profesionalId: prof1.id,
    sucursalId: sucCentro.id,
    diasAtencion: [1, 3, 5], // Lunes, Miércoles, Viernes
    horaInicio: "08:00",
    horaFin: "19:00",
    horariosPorDia: {
      1: [
        { inicio: "08:00", fin: "13:00" },
        { inicio: "15:00", fin: "19:00" },
      ],
      3: [
        { inicio: "08:00", fin: "13:00" },
        { inicio: "15:00", fin: "19:00" },
      ],
      5: [
        { inicio: "08:00", fin: "13:00" },
        { inicio: "15:00", fin: "18:00" },
      ],
    },
    activo: 1,
  });

  await ProfesionalSucursal.create({
    profesionalId: prof1.id,
    sucursalId: sucNuevaCba.id,
    diasAtencion: [2, 4, 6], // Martes, Jueves, Sábado
    horaInicio: "09:00",
    horaFin: "20:00",
    horariosPorDia: {
      2: [
        { inicio: "09:00", fin: "13:00" },
        { inicio: "16:00", fin: "20:00" },
      ],
      4: [
        { inicio: "09:00", fin: "13:00" },
        { inicio: "16:00", fin: "20:00" },
      ],
      6: [{ inicio: "09:00", fin: "13:00" }],
    },
    activo: 1,
  });

  await ProfesionalSucursal.create({
    profesionalId: prof2.id,
    sucursalId: sucNuevaCba.id,
    diasAtencion: [1, 3, 5],
    horaInicio: "14:00",
    horaFin: "19:00",
    activo: 1,
  });

  await ProfesionalSucursal.create({
    profesionalId: prof2.id,
    sucursalId: sucCentro.id,
    diasAtencion: [2, 4],
    horaInicio: "09:00",
    horaFin: "14:00",
    activo: 1,
  });

  // 4. Pacientes ficticios (8 pacientes variados)
  const pacientesDefinicion = [
    {
      nombre: "Sofía",
      apellido: "Benítez",
      dni: "40000001",
      email: "sofia.benitez@demo.local",
      telefono: "3515550201",
      primerLogin: false,
      estado: "Activo",
      fechaNacimiento: "1996-05-14",
      sexo: "F",
      peso: 61,
      altura: 167,
      ocupacion: "Arquitecta / Jugadora amateur de hockey",
      habitos: "Entrena 3 veces por semana, camina 30 min diarios.",
      antecedentesEnfermedades: "Ninguno de relevancia.",
      cirugias: "Reconstrucción de LCA rodilla derecha (hace 5 meses).",
      historialClinico:
        "Evolución favorable post-quirúrgica de rodilla derecha. Sin derrame articular, rango articular completo en extensión y 125° de flexión.",
    },
    {
      nombre: "Martín",
      apellido: "Quiroga",
      dni: "40000002",
      email: "martin.quiroga@demo.local",
      telefono: "3515550202",
      primerLogin: true, // Permite probar el flujo de cambio de clave en primer ingreso
      estado: "Activo",
      fechaNacimiento: "1984-11-03",
      sexo: "M",
      peso: 79,
      altura: 178,
      ocupacion: "Ingeniero en Sistemas",
      habitos: "Natación 2 veces por semana, trabajo frente a escritorio 8 hs.",
      antecedentesEnfermedades: "Tendinitis de supraespinoso leve en 2023.",
      cirugias: "Ninguna.",
      historialClinico:
        "Dolor subacromial en hombro derecho al elevar el brazo sobre los 90°. Buena respuesta a ejercicios de rotación externa y control escapular.",
    },
    {
      nombre: "Camila",
      apellido: "Ferreyra",
      dni: "40000003",
      email: "camila.ferreyra@demo.local",
      telefono: "3515550203",
      primerLogin: false,
      estado: "Activo",
      fechaNacimiento: "1991-03-22",
      sexo: "F",
      peso: 58,
      altura: 164,
      ocupacion: "Contadora Pública",
      habitos: "Pilates 2 veces por semana, sedentarismo laboral prolongado.",
      antecedentesEnfermedades: "Lumbalgia mecánica recurrente sin irradiación.",
      cirugias: "Ninguna.",
      historialClinico:
        "Sobrecarga paravertebral lumbar y rigidez de cadera. En plan de fortalecimiento de core y movilidad toraco-lumbar.",
    },
    {
      nombre: "Diego",
      apellido: "Pereyra",
      dni: "40000004",
      email: "diego.pereyra@demo.local",
      telefono: "3515550204",
      primerLogin: false,
      estado: "Activo",
      fechaNacimiento: "1993-08-19",
      sexo: "M",
      peso: 74,
      altura: 175,
      ocupacion: "Profesor de Educación Física / Runner",
      habitos: "Corre 35 km semanales.",
      antecedentesEnfermedades: "Esguinces previos de tobillo izquierdo.",
      cirugias: "Ninguna.",
      historialClinico:
        "Esguince lateral de tobillo izquierdo grado II (hace 3 semanas). Sin edema residual; trabajando propiocepción y retorno al trote.",
    },
    {
      nombre: "Lucía",
      apellido: "Domínguez",
      dni: "40000005",
      email: "lucia.dominguez@demo.local",
      telefono: "3515550205",
      primerLogin: false,
      estado: "Activo",
      fechaNacimiento: "1978-01-27",
      sexo: "F",
      peso: 64,
      altura: 162,
      ocupacion: "Docente universitaria",
      habitos: "Caminatas recreativas, yoga ocasional.",
      antecedentesEnfermedades: "Rectificación cervical y cefalea tensional.",
      cirugias: "Apendicectomía (2012).",
      historialClinico:
        "Tensión en trapecio superior y suboccipitales. Mejora significativa tras sesiones de terapia manual y movilidad cervical diaria.",
    },
    {
      nombre: "Nicolás",
      apellido: "Acosta",
      dni: "40000006",
      email: "nicolas.acosta@demo.local",
      telefono: "3515550206",
      primerLogin: false,
      estado: "Activo",
      fechaNacimiento: "2000-07-10",
      sexo: "M",
      peso: 82,
      altura: 185,
      ocupacion: "Estudiante / Básquet amateur",
      habitos: "Entrena básquet 4 veces por semana.",
      antecedentesEnfermedades: "Tendinopatía rotuliana bilateral por sobrecarga.",
      cirugias: "Ninguna.",
      historialClinico:
        "Dolor en polo inferior de rótula al saltar (EVA 4/10). Protocolo progresivo de isométricos y carga excéntrica de cuádriceps.",
    },
    {
      nombre: "Paula",
      apellido: "Roldán",
      dni: "40000007",
      email: "paula.roldan@demo.local",
      telefono: "3515550207",
      primerLogin: false,
      estado: "Suspendido",
      fechaNacimiento: "1988-12-09",
      sexo: "F",
      peso: 63,
      altura: 168,
      ocupacion: "Diseñadora Gráfica",
      habitos: "Ciclismo urbano.",
      antecedentesEnfermedades: "Síndrome del túnel carpiano leve.",
      cirugias: "Ninguna.",
      historialClinico:
        "Tratamiento pausado temporalmente por viaje laboral de la paciente. Reevaluar al regreso.",
    },
    {
      nombre: "Esteban",
      apellido: "Giménez",
      dni: "40000008",
      email: "esteban.gimenez@demo.local",
      telefono: "3515550208",
      primerLogin: false,
      estado: "Inactivo",
      fechaNacimiento: "1972-04-30",
      sexo: "M",
      peso: 81,
      altura: 176,
      ocupacion: "Comerciante / Tenis recreativo",
      habitos: "Tenis 2 veces por semana.",
      antecedentesEnfermedades: "Epicondilitis lateral resuelta.",
      cirugias: "Ninguna.",
      historialClinico:
        "Alta kinesiológica otorgada tras 8 semanas de rehabilitación sin dolor al agarre ni a la extensión resistida de muñeca.",
    },
  ];

  const pacientes = [];
  for (const p of pacientesDefinicion) {
    const usuario = await Usuario.create({
      nombre: p.nombre,
      apellido: p.apellido,
      dni: p.dni,
      email: p.email,
      contrasena: passwordHash,
      telefono: p.telefono,
      rol: "paciente",
      primerLogin: p.primerLogin,
      passwordChangedAt: p.primerLogin ? null : new Date(Date.now() - 86400000 * 10),
    });

    const paciente = await Paciente.create({
      usuarioId: usuario.id,
      fechaNacimiento: p.fechaNacimiento,
      historialClinico: p.historialClinico,
      estadoPacienteId: estadosPaciente[p.estado].id,
      ocupacion: p.ocupacion,
      habitos: p.habitos,
      antecedentesEnfermedades: p.antecedentesEnfermedades,
      cirugias: p.cirugias,
      sexo: p.sexo,
      peso: p.peso,
      altura: p.altura,
    });

    pacientes.push({ ...p, usuario, paciente });
  }

  // 5. Biblioteca de ejercicios (18 ejercicios realistas por zona y tipo)
  const ejerciciosDefinicion = [
    {
      key: "sentadilla_isometrica",
      nombre: "Sentadilla Isométrica en Pared",
      zona: "Rodilla",
      tipo: "Fuerza",
      descripcion:
        "Apoyá la espalda contra la pared y flexioná las rodillas a 60° manteniendo el peso distribuido en ambos talones.",
      observaciones: "Evitar que las rodillas se junten hacia adentro. Respirar de forma continua.",
      videoUrl: "https://www.youtube.com/watch?v=y-wV4Venusw",
    },
    {
      key: "extension_cuadriceps",
      nombre: "Extensión de Rodilla con Banda Elástica",
      zona: "Rodilla",
      tipo: "Fuerza",
      descripcion:
        "Sentado en una silla con la banda sujeta al tobillo, extendé la rodilla por completo controlando el descenso.",
      observaciones: "Pausa de 2 segundos en extensión máxima. Sin balancear el tronco.",
      videoUrl: "https://www.youtube.com/watch?v=YyvSfVjQeL0",
    },
    {
      key: "puente_gluteo",
      nombre: "Puente de Glúteos Bilateral",
      zona: "Cadera",
      tipo: "Fuerza",
      descripcion:
        "Acostado boca arriba con rodillas flexionadas, elevá la pelvis contrayendo glúteos y abdomen hasta alinear tronco y muslos.",
      observaciones: "No hiperextender la zona lumbar. Mantener 3 segundos arriba.",
      videoUrl: "https://www.youtube.com/watch?v=OUgsJ8-Vi0E",
    },
    {
      key: "step_down",
      nombre: "Descenso Controlado de Escalón (Step-Down)",
      zona: "Rodilla",
      tipo: "Fuerza",
      descripcion:
        "Parado sobre un escalón bajo, descendé lentamente el pie contrario hasta rozar el suelo y volvé a subir.",
      observaciones: "Alinear rótula con el segundo dedo del pie durante todo el movimiento.",
      videoUrl: "https://www.youtube.com/watch?v=k4M2jJ7u2_c",
    },
    {
      key: "movilidad_rodilla_talon",
      nombre: "Deslizamiento de Talón (Heel Slides)",
      zona: "Rodilla",
      tipo: "Movilidad",
      descripcion:
        "Acostado boca arriba, deslizá el talón hacia los glúteos flexionando suavemente la rodilla y volvé a extender.",
      observaciones: "Movimiento fluido sin dolor punzante. Utilizar media o toalla para deslizar.",
      videoUrl: "https://www.youtube.com/watch?v=4b5xK8R4n_Q",
    },
    {
      key: "gato_camello",
      nombre: "Movilidad Lumbo-Pélvica Gato-Camello",
      zona: "Lumbar",
      tipo: "Movilidad",
      descripcion:
        "En cuadrupedia, alterná lentamente entre redondear la espalda hacia el techo y extenderla suavemente.",
      observaciones: "Coordinar exhalación al flexionar e inhalación al extender.",
      videoUrl: "https://www.youtube.com/watch?v=kqnua4rHVVA",
    },
    {
      key: "bird_dog",
      nombre: "Estabilización Lumbar Bird-Dog",
      zona: "Lumbar",
      tipo: "Fuerza",
      descripcion:
        "En cuatro apoyos, extendé brazo derecho y pierna izquierda manteniendo la pelvis nivelada y el abdomen activo.",
      observaciones: "Evitar rotar la cadera o arquear la espalda baja.",
      videoUrl: "https://www.youtube.com/watch?v=wiFNA3sqjCA",
    },
    {
      key: "dead_bug",
      nombre: "Dead Bug (Control de Core)",
      zona: "Lumbar",
      tipo: "Fuerza",
      descripcion:
        "Acostado boca arriba con piernas a 90° y brazos arriba, extendé brazo y pierna contrarios sin despegar la lumbar.",
      observaciones: "Mantener costillas bajas y zona lumbar apoyada en colchoneta.",
      videoUrl: "https://www.youtube.com/watch?v=4XLEnwUr1d8",
    },
    {
      key: "rotacion_toracica",
      nombre: "Apertura de Libro (Movilidad Dorsal)",
      zona: "Dorsal",
      tipo: "Movilidad",
      descripcion:
        "Acostado de costado con rodillas flexionadas, abrí el brazo superior rotando el tórax hacia atrás siguiendo la mano con la mirada.",
      observaciones: "Mantener las rodillas juntas apoyadas en el suelo.",
      videoUrl: "https://www.youtube.com/watch?v=1m8C_6k3Y9A",
    },
    {
      key: "rotacion_externa_hombro",
      nombre: "Rotación Externa de Hombro con Banda",
      zona: "Hombro",
      tipo: "Fuerza",
      descripcion:
        "De pie con el codo pegado al costado a 90°, rotá el antebrazo hacia afuera venciendo la resistencia de la banda.",
      observaciones: "Colocar una toalla doblada entre el codo y el torso para mantener técnica.",
      videoUrl: "https://www.youtube.com/watch?v=7f7J6A7xQ-w",
    },
    {
      key: "wall_slides",
      nombre: "Deslizamiento Escapular en Pared (Wall Slides)",
      zona: "Hombro",
      tipo: "Movilidad",
      descripcion:
        "Apoyá antebrazos sobre la pared y deslizalos hacia arriba manteniendo los hombros lejos de las orejas.",
      observaciones: "Detener el ascenso si aparece pinzamiento en la parte anterior del hombro.",
      videoUrl: "https://www.youtube.com/watch?v=tWDGEy8N1iI",
    },
    {
      key: "pendulo_codman",
      nombre: "Ejercicios Pendulares de Codman",
      zona: "Hombro",
      tipo: "Movilidad",
      descripcion:
        "Inclinado hacia adelante apoyando la mano sana en una mesa, dejá colgar el brazo afectado dibujando círculos suaves.",
      observaciones: "El movimiento nace del impulso del tronco, manteniendo el hombro relajado.",
      videoUrl: "https://www.youtube.com/watch?v=0Q6T2G1C8mU",
    },
    {
      key: "retraccion_cervical",
      nombre: "Retracción Cervical (Chin Tucks)",
      zona: "Cervical",
      tipo: "Movilidad",
      descripcion:
        "Sentado erguido, llevá el mentón suavemente hacia atrás como generando doble mentón sin inclinar la cabeza.",
      observaciones: "Mantener 5 segundos y relajar. Ideal cada 2 horas de pantalla.",
      videoUrl: "https://www.youtube.com/watch?v=wQylqaCl8Zo",
    },
    {
      key: "estiramiento_trapecio",
      nombre: "Elongación de Trapecio Superior",
      zona: "Cervical",
      tipo: "Movilidad",
      descripcion:
        "Incliná la oreja hacia el hombro contrario aplicando una presión muy suave con la mano mientras bajás el hombro opuesto.",
      observaciones: "Tensión agradable, nunca dolor punzante ni hormigueo.",
      videoUrl: "https://www.youtube.com/watch?v=2NOsE-VPpkE",
    },
    {
      key: "dorsiflexion_tobillo",
      nombre: "Movilidad de Tobillo en Pared (Lunge Test)",
      zona: "Tobillo",
      tipo: "Movilidad",
      descripcion:
        "Con el pie a unos centímetros de la pared, llevá la rodilla hacia adelante intentando tocar la pared sin despegar el talón.",
      observaciones: "Mantener el arco plantar activo y el talón firme en el piso.",
      videoUrl: "https://www.youtube.com/watch?v=IikP_teeLkI",
    },
    {
      key: "elevacion_talones",
      nombre: "Elevación de Talones (Gemelos y Sóleo)",
      zona: "Tobillo",
      tipo: "Fuerza",
      descripcion:
        "Parado con apoyo suave de manos, elevá ambos talones lo máximo posible y bajá en 3 segundos.",
      observaciones: "Controlar la fase de descenso para fortalecer el tendón de Aquiles.",
      videoUrl: "https://www.youtube.com/watch?v=gwLzBJYoWlI",
    },
    {
      key: "equilibrio_unipodal",
      nombre: "Propiocepción Unipodal en Superficie Estable",
      zona: "Pie",
      tipo: "Fuerza",
      descripcion:
        "Mantené el equilibrio sobre un solo pie con rodilla levemente flexionada durante 30 segundos.",
      observaciones: "Fijar la mirada en un punto fijo. Progresar cerrando los ojos según indicación.",
      videoUrl: "https://www.youtube.com/watch?v=xQ7V2y9mF_o",
    },
    {
      key: "excentrico_muneca",
      nombre: "Extensión Excéntrica de Muñeca con Mancuerna",
      zona: "Codo",
      tipo: "Fuerza",
      descripcion:
        "Apoyá el antebrazo en una mesa con la palma hacia abajo, subí con ayuda de la otra mano y bajá lento en 4 segundos.",
      observaciones: "Peso liviano (0.5 a 1 kg). Clave para tendinopatía lateral de codo.",
      videoUrl: "https://www.youtube.com/watch?v=we4UoiKG3Co",
    },
  ];

  const ejercicios = {};
  for (const ej of ejerciciosDefinicion) {
    const created = await Ejercicio.create({
      nombre: ej.nombre,
      zonaId: zonas[ej.zona].id,
      tipoEjercicioId: tiposEjercicio[ej.tipo].id,
      descripcion: ej.descripcion,
      observaciones: ej.observaciones,
      videoUrl: ej.videoUrl,
      imagenUrl: null,
    });
    ejercicios[ej.key] = created;
  }

  // Helper para crear un plan con sus ejercicios
  async function crearPlanConEjercicios({
    pacienteId = null,
    profesionalId,
    nombre,
    descripcion,
    favorito = false,
    dias = 1,
    activo = 1,
    diasAtras = 0,
    items = [],
  }) {
    const plan = await Plan.create({
      pacienteId,
      profesionalId,
      nombre,
      descripcion,
      favorito,
      dias,
      activo,
      fechaCreacion: dateOffset({ days: -diasAtras, hours: 10 }),
    });

    for (let idx = 0; idx < items.length; idx++) {
      const it = items[idx];
      await PlanEjercicio.create({
        planId: plan.id,
        ejercicioId: ejercicios[it.key].id,
        orden: idx + 1,
        dia: it.dia || 1,
        series: it.series,
        repeticiones: it.repeticiones ?? null,
        porcentajePeso: it.porcentajePeso ?? null,
        tiempoRepeticiones: it.tiempoRepeticiones ?? null,
        observaciones: it.observaciones || null,
      });
    }

    return plan;
  }

  // 6. Plantillas Favoritas (4 plantillas reutilizables para el profesional)
  await crearPlanConEjercicios({
    profesionalId: prof1.id,
    nombre: "Plantilla · Rodilla Post-LCA (Fase 2)",
    descripcion: "Fortalecimiento progresivo de cuádriceps, glúteos y control neuromuscular en 3 días.",
    favorito: true,
    dias: 3,
    activo: 1,
    diasAtras: 40,
    items: [
      { key: "movilidad_rodilla_talon", dia: 1, series: 3, repeticiones: 15, observaciones: "Entrada en calor suave" },
      { key: "sentadilla_isometrica", dia: 1, series: 4, tiempoRepeticiones: 35, observaciones: "Descansar 45 seg entre series" },
      { key: "puente_gluteo", dia: 2, series: 3, repeticiones: 12, observaciones: "Sostener 3 seg arriba" },
      { key: "extension_cuadriceps", dia: 2, series: 3, repeticiones: 12, porcentajePeso: 40, observaciones: "Banda resistencia media" },
      { key: "step_down", dia: 3, series: 3, repeticiones: 10, observaciones: "Escalón de 15 cm, descenso en 3 seg" },
      { key: "equilibrio_unipodal", dia: 3, series: 3, tiempoRepeticiones: 30, observaciones: "Sin calzado, foco en estabilidad" },
    ],
  });

  await crearPlanConEjercicios({
    profesionalId: prof1.id,
    nombre: "Plantilla · Core y Estabilidad Lumbar",
    descripcion: "Rutina domiciliaria para lumbalgia mecánica y control postural en jornadas de oficina.",
    favorito: true,
    dias: 2,
    activo: 1,
    diasAtras: 35,
    items: [
      { key: "gato_camello", dia: 1, series: 2, repeticiones: 12, observaciones: "Ritmo lento y respirado" },
      { key: "bird_dog", dia: 1, series: 3, repeticiones: 10, observaciones: "10 repeticiones por lado" },
      { key: "rotacion_toracica", dia: 2, series: 2, repeticiones: 10, observaciones: "Pausa de 2 seg en apertura" },
      { key: "dead_bug", dia: 2, series: 3, repeticiones: 10, observaciones: "Mantener zona lumbar apoyada" },
    ],
  });

  await crearPlanConEjercicios({
    profesionalId: prof1.id,
    nombre: "Plantilla · Hombro y Manguito Rotador",
    descripcion: "Movilidad escapular y activación progresiva de rotadores externos.",
    favorito: true,
    dias: 2,
    activo: 1,
    diasAtras: 28,
    items: [
      { key: "pendulo_codman", dia: 1, series: 2, tiempoRepeticiones: 45, observaciones: "Relajar completamente el brazo" },
      { key: "wall_slides", dia: 1, series: 3, repeticiones: 10, observaciones: "Sin elevar los hombros" },
      { key: "rotacion_externa_hombro", dia: 2, series: 3, repeticiones: 12, porcentajePeso: 30, observaciones: "Banda liviana, pausa de 45 seg" },
    ],
  });

  await crearPlanConEjercicios({
    profesionalId: prof1.id,
    nombre: "Plantilla · Esguince de Tobillo y Retorno Deportivo",
    descripcion: "Recuperación de dorsiflexión, fuerza de pantorrilla y equilibrio unipodal.",
    favorito: true,
    dias: 2,
    activo: 1,
    diasAtras: 22,
    items: [
      { key: "dorsiflexion_tobillo", dia: 1, series: 3, repeticiones: 12, observaciones: "Sin despegar el talón" },
      { key: "elevacion_talones", dia: 1, series: 3, repeticiones: 15, observaciones: "Subir en 1 seg, bajar en 3 seg" },
      { key: "equilibrio_unipodal", dia: 2, series: 4, tiempoRepeticiones: 30, observaciones: "Alternar ambas piernas" },
    ],
  });

  // 7. Planes asignados a pacientes (activos y completados)
  const [sofia, martin, camila, diego, lucia, nicolas, paula, esteban] = pacientes;

  // Sofía Benítez: 1 plan completado (Fase 1) + 1 plan activo multi-día (Fase 2)
  await crearPlanConEjercicios({
    pacienteId: sofia.paciente.id,
    profesionalId: prof1.id,
    nombre: "Fase 1 · Activación y Movilidad de Rodilla",
    descripcion: "Primera etapa orientada a recuperar flexo-extensión sin dolor y activar cuádriceps.",
    dias: 2,
    activo: 0,
    diasAtras: 45,
    items: [
      { key: "movilidad_rodilla_talon", dia: 1, series: 3, repeticiones: 15, observaciones: "Realizar mañana y tarde" },
      { key: "puente_gluteo", dia: 1, series: 3, repeticiones: 10, observaciones: "Sin fatiga lumbar" },
      { key: "sentadilla_isometrica", dia: 2, series: 3, tiempoRepeticiones: 20, observaciones: "Ángulo cómodo de 45°" },
    ],
  });

  await crearPlanConEjercicios({
    pacienteId: sofia.paciente.id,
    profesionalId: prof1.id,
    nombre: "Fase 2 · Fuerza y Control Post-LCA",
    descripcion:
      "Plan domiciliario de 3 días semanales para fortalecer miembro inferior derecho y preparar retorno al trote. Respetá 45 segundos de pausa entre series.",
    dias: 3,
    activo: 1,
    diasAtras: 12,
    items: [
      { key: "movilidad_rodilla_talon", dia: 1, series: 2, repeticiones: 15, observaciones: "Entrada en calor articular" },
      { key: "sentadilla_isometrica", dia: 1, series: 4, tiempoRepeticiones: 40, observaciones: "Pausa de 45 seg entre series" },
      { key: "puente_gluteo", dia: 1, series: 3, repeticiones: 12, observaciones: "Mantener 3 seg en el punto alto" },
      { key: "extension_cuadriceps", dia: 2, series: 3, repeticiones: 12, porcentajePeso: 50, observaciones: "Banda azul, control en bajada" },
      { key: "step_down", dia: 2, series: 3, repeticiones: 10, observaciones: "Cuidar alineación de rodilla" },
      { key: "bird_dog", dia: 2, series: 3, repeticiones: 10, observaciones: "Estabilidad lumbo-pélvica" },
      { key: "equilibrio_unipodal", dia: 3, series: 4, tiempoRepeticiones: 35, observaciones: "Superficie firme, luego almohadón" },
      { key: "elevacion_talones", dia: 3, series: 3, repeticiones: 15, observaciones: "Descenso lento controlado" },
      { key: "sentadilla_isometrica", dia: 3, series: 3, tiempoRepeticiones: 35, observaciones: "Frenar si aparece dolor punzante" },
    ],
  });

  // Martín Quiroga: plan activo hombro
  await crearPlanConEjercicios({
    pacienteId: martin.paciente.id,
    profesionalId: prof1.id,
    nombre: "Rehabilitación de Manguito Rotador",
    descripcion: "Movilidad escapular sin pinzamiento y fortalecimiento progresivo de rotadores externos.",
    dias: 2,
    activo: 1,
    diasAtras: 7,
    items: [
      { key: "pendulo_codman", dia: 1, series: 2, tiempoRepeticiones: 45, observaciones: "Iniciar siempre relajando el hombro" },
      { key: "wall_slides", dia: 1, series: 3, repeticiones: 10, observaciones: "Subir solo hasta donde no moleste" },
      { key: "rotacion_externa_hombro", dia: 2, series: 3, repeticiones: 12, porcentajePeso: 30, observaciones: "Toalla entre codo y costillas" },
      { key: "rotacion_toracica", dia: 2, series: 2, repeticiones: 10, observaciones: "Favorece movilidad dorsal" },
    ],
  });

  // Camila Ferreyra: 1 completado + 1 activo lumbar
  await crearPlanConEjercicios({
    pacienteId: camila.paciente.id,
    profesionalId: prof1.id,
    nombre: "Etapa Inicial · Alivio Lumbar",
    descripcion: "Ejercicios suaves de descarga y movilidad lumbo-pélvica.",
    dias: 1,
    activo: 0,
    diasAtras: 32,
    items: [
      { key: "gato_camello", dia: 1, series: 3, repeticiones: 10, observaciones: "Sin forzar extremos" },
      { key: "puente_gluteo", dia: 1, series: 3, repeticiones: 10, observaciones: "Respiración diafragmática" },
    ],
  });

  await crearPlanConEjercicios({
    pacienteId: camila.paciente.id,
    profesionalId: prof1.id,
    nombre: "Estabilidad de Core y Postura Laboral",
    descripcion: "Rutina de 2 días para prevenir recaídas de lumbalgia y mejorar resistencia postural.",
    dias: 2,
    activo: 1,
    diasAtras: 10,
    items: [
      { key: "gato_camello", dia: 1, series: 2, repeticiones: 12, observaciones: "Movilización inicial" },
      { key: "bird_dog", dia: 1, series: 3, repeticiones: 10, observaciones: "Pelvis estable" },
      { key: "dead_bug", dia: 2, series: 3, repeticiones: 10, observaciones: "Lento y controlado" },
      { key: "puente_gluteo", dia: 2, series: 3, repeticiones: 15, observaciones: "Activación glútea" },
    ],
  });

  // Diego Pereyra: plan activo tobillo
  await crearPlanConEjercicios({
    pacienteId: diego.paciente.id,
    profesionalId: prof1.id,
    nombre: "Recuperación Esguince de Tobillo · Runners",
    descripcion: "Ganancia de dorsiflexión, fuerza de pantorrilla y estabilidad unipodal.",
    dias: 2,
    activo: 1,
    diasAtras: 8,
    items: [
      { key: "dorsiflexion_tobillo", dia: 1, series: 3, repeticiones: 12, observaciones: "Medir distancia a la pared" },
      { key: "elevacion_talones", dia: 1, series: 3, repeticiones: 15, observaciones: "Bajada en 3 seg" },
      { key: "equilibrio_unipodal", dia: 2, series: 4, tiempoRepeticiones: 30, observaciones: "Progresar girando la cabeza" },
    ],
  });

  // Lucía Domínguez: plan activo cervical
  await crearPlanConEjercicios({
    pacienteId: lucia.paciente.id,
    profesionalId: prof2.id,
    nombre: "Higiene Postural y Movilidad Cervical",
    descripcion: "Pausas activas para reducir tensión en trapecio superior y cefalea tensional.",
    dias: 2,
    activo: 1,
    diasAtras: 14,
    items: [
      { key: "retraccion_cervical", dia: 1, series: 3, repeticiones: 10, observaciones: "Mantener 5 seg cada rep" },
      { key: "estiramiento_trapecio", dia: 1, series: 3, tiempoRepeticiones: 25, observaciones: "Suave, ambos lados" },
      { key: "rotacion_toracica", dia: 2, series: 2, repeticiones: 10, observaciones: "Exhalar al abrir el pecho" },
    ],
  });

  // Nicolás Acosta: plan activo tendinopatía rotuliana
  await crearPlanConEjercicios({
    pacienteId: nicolas.paciente.id,
    profesionalId: prof1.id,
    nombre: "Carga Progresiva · Tendón Rotuliano",
    descripcion: "Protocolo de analgesia isométrica y fortalecimiento de cadena anterior.",
    dias: 2,
    activo: 1,
    diasAtras: 15,
    items: [
      { key: "sentadilla_isometrica", dia: 1, series: 5, tiempoRepeticiones: 45, observaciones: "Isometría analgésica" },
      { key: "extension_cuadriceps", dia: 1, series: 3, repeticiones: 10, porcentajePeso: 60, observaciones: "Control excéntrico" },
      { key: "step_down", dia: 2, series: 3, repeticiones: 10, observaciones: "Dolor tolerable <= 3/10" },
    ],
  });

  // Esteban Giménez: plan completado (alta)
  await crearPlanConEjercicios({
    pacienteId: esteban.paciente.id,
    profesionalId: prof1.id,
    nombre: "Rehabilitación Epicondilitis Lateral (Alta)",
    descripcion: "Plan finalizado con éxito para retorno al tenis recreativo.",
    dias: 1,
    activo: 0,
    diasAtras: 60,
    items: [
      { key: "excentrico_muneca", dia: 1, series: 3, repeticiones: 15, observaciones: "Mancuerna 1 kg, descenso lento" },
      { key: "rotacion_externa_hombro", dia: 1, series: 3, repeticiones: 12, observaciones: "Soporte proximal del miembro superior" },
    ],
  });

  // 8. Turnos (pasados, de hoy y futuros con fechas relativas al día actual)
  const ahora = new Date();
  const horaActual = ahora.getHours();
  // Asegurar que haya al menos un turno futuro hoy (si no es muy tarde) y turnos pasados hoy
  const horaHoyTemprano = Math.max(9, Math.min(horaActual - 1, 11));
  const horaHoyTarde1 = Math.min(22, Math.max(horaActual + 1, 15));
  const horaHoyTarde2 = Math.min(23, Math.max(horaActual + 2, 17));

  const turnosCreados = {};

  // Turnos pasados realizados (para adherencia e historial)
  turnosCreados.sofiaPasado1 = await Turno.create({
    pacienteId: sofia.paciente.id,
    profesionalId: prof1.id,
    sucursalId: sucCentro.id,
    fechaHora: dateOffset({ days: -21, hours: 10 }),
    estadoTurnoId: estadosTurno.REALIZADO.id,
    motivo: "Evaluación inicial post-LCA y plan Fase 1",
    duracionMinutos: 60,
  });

  turnosCreados.sofiaPasado2 = await Turno.create({
    pacienteId: sofia.paciente.id,
    profesionalId: prof1.id,
    sucursalId: sucCentro.id,
    fechaHora: dateOffset({ days: -12, hours: 10 }),
    estadoTurnoId: estadosTurno.REALIZADO.id,
    motivo: "Control de evolución y pase a Fase 2",
    duracionMinutos: 60,
  });

  turnosCreados.sofiaPasado3 = await Turno.create({
    pacienteId: sofia.paciente.id,
    profesionalId: prof1.id,
    sucursalId: sucCentro.id,
    fechaHora: dateOffset({ days: -5, hours: 11 }),
    estadoTurnoId: estadosTurno.REALIZADO.id,
    motivo: "Sesión de fuerza y control de step-down",
    duracionMinutos: 60,
  });

  turnosCreados.martinPasado = await Turno.create({
    pacienteId: martin.paciente.id,
    profesionalId: prof1.id,
    sucursalId: sucNuevaCba.id,
    fechaHora: dateOffset({ days: -7, hours: 16 }),
    estadoTurnoId: estadosTurno.REALIZADO.id,
    motivo: "Evaluación de hombro derecho y asignación de rutina",
    duracionMinutos: 60,
  });

  turnosCreados.camilaPasado = await Turno.create({
    pacienteId: camila.paciente.id,
    profesionalId: prof1.id,
    sucursalId: sucCentro.id,
    fechaHora: dateOffset({ days: -10, hours: 9 }),
    estadoTurnoId: estadosTurno.REALIZADO.id,
    motivo: "Control lumbalgia y progresión de core",
    duracionMinutos: 60,
  });

  turnosCreados.diegoPasado = await Turno.create({
    pacienteId: diego.paciente.id,
    profesionalId: prof1.id,
    sucursalId: sucNuevaCba.id,
    fechaHora: dateOffset({ days: -8, hours: 17 }),
    estadoTurnoId: estadosTurno.REALIZADO.id,
    motivo: "Evaluación esguince tobillo grado II",
    duracionMinutos: 60,
  });

  turnosCreados.nicolasPasado1 = await Turno.create({
    pacienteId: nicolas.paciente.id,
    profesionalId: prof1.id,
    sucursalId: sucCentro.id,
    fechaHora: dateOffset({ days: -14, hours: 18 }),
    estadoTurnoId: estadosTurno.REALIZADO.id,
    motivo: "Evaluación tendinopatía rotuliana",
    duracionMinutos: 60,
  });

  await Turno.create({
    pacienteId: nicolas.paciente.id,
    profesionalId: prof1.id,
    sucursalId: sucCentro.id,
    fechaHora: dateOffset({ days: -6, hours: 18 }),
    estadoTurnoId: estadosTurno.AUSENTE.id,
    motivo: "Control semanal (ausente con aviso tardío)",
    duracionMinutos: 60,
  });

  // Turnos de HOY para Lic. Lucas Herrera (visibles en el Home Profesional)
  await Turno.create({
    pacienteId: camila.paciente.id,
    profesionalId: prof1.id,
    sucursalId: sucCentro.id,
    fechaHora: dateOffset({ days: 0, hours: horaHoyTemprano }),
    estadoTurnoId: horaHoyTemprano < horaActual ? estadosTurno.REALIZADO.id : estadosTurno.Confirmado.id,
    motivo: "Sesión de terapia manual lumbar y revisión de Bird-Dog",
    duracionMinutos: 60,
  });

  if (horaHoyTarde1 !== horaHoyTemprano) {
    await Turno.create({
      pacienteId: diego.paciente.id,
      profesionalId: prof1.id,
      sucursalId: sucCentro.id,
      fechaHora: dateOffset({ days: 0, hours: horaHoyTarde1 }),
      estadoTurnoId: estadosTurno.Confirmado.id,
      motivo: "Control de propiocepción y test de dorsiflexión",
      duracionMinutos: 60,
    });
  }

  if (horaHoyTarde2 !== horaHoyTarde1) {
    await Turno.create({
      pacienteId: nicolas.paciente.id,
      profesionalId: prof1.id,
      sucursalId: sucCentro.id,
      fechaHora: dateOffset({ days: 0, hours: horaHoyTarde2 }),
      estadoTurnoId: estadosTurno.PROGRAMADO.id,
      motivo: "Ajuste de cargas isométricas en tendón rotuliano",
      duracionMinutos: 60,
    });
  }

  // Turnos FUTUROS (Sofía Benítez tiene próximo turno listo para confirmar)
  await Turno.create({
    pacienteId: sofia.paciente.id,
    profesionalId: prof1.id,
    sucursalId: sucCentro.id,
    fechaHora: dateOffset({ days: 2, hours: 10 }),
    estadoTurnoId: estadosTurno.PROGRAMADO.id,
    motivo: "Control de fuerza post-LCA y evaluación de trote suave",
    duracionMinutos: 60,
  });

  await Turno.create({
    pacienteId: martin.paciente.id,
    profesionalId: prof1.id,
    sucursalId: sucNuevaCba.id,
    fechaHora: dateOffset({ days: 3, hours: 17 }),
    estadoTurnoId: estadosTurno.Confirmado.id,
    motivo: "Reevaluación rango de elevación hombro derecho",
    duracionMinutos: 60,
  });

  await Turno.create({
    pacienteId: camila.paciente.id,
    profesionalId: prof1.id,
    sucursalId: sucCentro.id,
    fechaHora: dateOffset({ days: 5, hours: 11 }),
    estadoTurnoId: estadosTurno.PROGRAMADO.id,
    motivo: "Seguimiento plan de estabilidad lumbar",
    duracionMinutos: 60,
  });

  await Turno.create({
    pacienteId: lucia.paciente.id,
    profesionalId: prof2.id,
    sucursalId: sucNuevaCba.id,
    fechaHora: dateOffset({ days: 1, hours: 15 }),
    estadoTurnoId: estadosTurno.Confirmado.id,
    motivo: "Terapia manual cervical y control de ergonomía",
    duracionMinutos: 60,
  });

  // 9. Sesiones clínicas detalladas (formato JSON compatible con SesionFormModal)
  const sesionesDefinicion = [
    {
      pacienteId: sofia.paciente.id,
      profesionalId: prof1.id,
      turnoId: turnosCreados.sofiaPasado1.id,
      fechaConsulta: dateOffset({ days: -21, hours: 10 }),
      motivoConsulta: "Evaluación post-operatoria de LCA rodilla derecha (semana 16).",
      evaluacionPostural: {
        tipo: "ascendente",
        cierre: false,
        apertura: true,
        lateral: true,
        medial: false,
        atmoclusal: false,
        oculocefalogiria: false,
      },
      evaluacionPosturalObs: "Leve descarga hacia miembro inferior izquierdo en bipedestación prolongada.",
      evaluacionFuncionalDolor: { muscular: true, estructural: false, sistNervioso: false },
      evaluacionFuncionalDolorObs: "EVA 2/10 solo en flexión máxima forzada. Sin dolor en marcha.",
      testMovilidad: { activo: true, pasivo: true, resistivo: false },
      testMovilidadObs: "Extensión 0°, flexión activa 118°.",
      trabajoFuerza: { baja: true, moderada: false, alta: false },
      trabajoFuerzaObs: "Activación de vasto medial y puente bipodal.",
      terapiaManual: "Movilización rotuliana suave y liberación miofascial de cuádriceps.",
      tratamientosRealizados: "Crioterapia post-sesión + educación en rutina Fase 1.",
    },
    {
      pacienteId: sofia.paciente.id,
      profesionalId: prof1.id,
      turnoId: turnosCreados.sofiaPasado2.id,
      fechaConsulta: dateOffset({ days: -12, hours: 10 }),
      motivoConsulta: "Control de evolución y transición a plan de fuerza Fase 2.",
      evaluacionPostural: {
        tipo: "ascendente",
        cierre: false,
        apertura: false,
        lateral: true,
        medial: false,
        atmoclusal: false,
        oculocefalogiria: false,
      },
      evaluacionPosturalObs: "Mejor simetría de carga bipodal.",
      evaluacionFuncionalDolor: { muscular: true, estructural: false, sistNervioso: false },
      evaluacionFuncionalDolorObs: "EVA 1/10 tras esfuerzo moderado. Sin inflamación.",
      testMovilidad: { activo: true, pasivo: true, resistivo: true },
      testMovilidadObs: "Flexión activa 125°, sin bloqueo articular.",
      trabajoFuerza: { baja: false, moderada: true, alta: false },
      trabajoFuerzaObs: "Sentadilla isométrica 40s y extensión con banda elástica media.",
      terapiaManual: "Masoterapia descontracturante de isquiotibiales y gemelos.",
      tratamientosRealizados: "Carga de nuevo plan Fase 2 en Ugoke y revisión de técnica.",
    },
    {
      pacienteId: sofia.paciente.id,
      profesionalId: prof1.id,
      turnoId: turnosCreados.sofiaPasado3.id,
      fechaConsulta: dateOffset({ days: -5, hours: 11 }),
      motivoConsulta: "Seguimiento semanal de fuerza y control dinámico de rodilla.",
      evaluacionPostural: {
        tipo: "ascendente",
        cierre: false,
        apertura: false,
        lateral: false,
        medial: false,
        atmoclusal: false,
        oculocefalogiria: false,
      },
      evaluacionPosturalObs: "Alineación estable en apoyo unipodal.",
      evaluacionFuncionalDolor: { muscular: false, estructural: false, sistNervioso: false },
      evaluacionFuncionalDolorObs: "Asintomática (EVA 0/10) durante toda la sesión.",
      testMovilidad: { activo: true, pasivo: false, resistivo: true },
      testMovilidadObs: "Step-down controlado sin valgo dinámico.",
      trabajoFuerza: { baja: false, moderada: true, alta: false },
      trabajoFuerzaObs: "Progresión a 35s en equilibrio unipodal.",
      terapiaManual: "Drenaje suave y elongación asistida de cadena posterior.",
      tratamientosRealizados: "Ajuste de pausas de 45s en plan domiciliario.",
    },
    {
      pacienteId: martin.paciente.id,
      profesionalId: prof1.id,
      turnoId: turnosCreados.martinPasado.id,
      fechaConsulta: dateOffset({ days: -7, hours: 16 }),
      motivoConsulta: "Dolor en cara anterolateral de hombro derecho al elevar el brazo.",
      evaluacionPostural: {
        tipo: "descendente",
        cierre: false,
        apertura: false,
        lateral: false,
        medial: false,
        atmoclusal: false,
        oculocefalogiria: true,
      },
      evaluacionPosturalObs: "Hombros antepulsados y cifosis dorsal aumentada por postura de oficina.",
      evaluacionFuncionalDolor: { muscular: true, estructural: true, sistNervioso: false },
      evaluacionFuncionalDolorObs: "Arco doloroso entre 85° y 115° de abducción (EVA 4/10).",
      testMovilidad: { activo: true, pasivo: true, resistivo: true },
      testMovilidadObs: "Test de rotación externa resistida positivo leve.",
      trabajoFuerza: { baja: true, moderada: false, alta: false },
      trabajoFuerzaObs: "Rotación externa con banda liviana sin dolor.",
      terapiaManual: "Liberación de pectoral menor e infraespinoso.",
      tratamientosRealizados: "Pautas ergonómicas y asignación de plan domiciliario.",
    },
    {
      pacienteId: camila.paciente.id,
      profesionalId: prof1.id,
      turnoId: turnosCreados.camilaPasado.id,
      fechaConsulta: dateOffset({ days: -10, hours: 9 }),
      motivoConsulta: "Rigidez lumbar matutina luego de cierre contable mensual.",
      evaluacionPostural: {
        tipo: "ascendente",
        cierre: true,
        apertura: false,
        lateral: false,
        medial: false,
        atmoclusal: false,
        oculocefalogiria: false,
      },
      evaluacionPosturalObs: "Hiperlordosis lumbar compensatoria y acortamiento de psoas.",
      evaluacionFuncionalDolor: { muscular: true, estructural: false, sistNervioso: false },
      evaluacionFuncionalDolorObs: "EVA 3/10 bilateral en zona paravertebral, sin ciatalgia.",
      testMovilidad: { activo: true, pasivo: true, resistivo: false },
      testMovilidadObs: "Flexión lumbar conservada con leve tirantez final.",
      trabajoFuerza: { baja: false, moderada: true, alta: false },
      trabajoFuerzaObs: "Activación de transverso abdominal con Bird-Dog y Dead Bug.",
      terapiaManual: "Terapia manual miofascial lumbar y movilidad de cadera.",
      tratamientosRealizados: "Actualización a plan de estabilidad de Core (2 días).",
    },
    {
      pacienteId: diego.paciente.id,
      profesionalId: prof1.id,
      turnoId: turnosCreados.diegoPasado.id,
      fechaConsulta: dateOffset({ days: -8, hours: 17 }),
      motivoConsulta: "Control de esguince lateral de tobillo izquierdo grado II.",
      evaluacionPostural: {
        tipo: "ascendente",
        cierre: false,
        apertura: true,
        lateral: true,
        medial: false,
        atmoclusal: false,
        oculocefalogiria: false,
      },
      evaluacionPosturalObs: "Marcha normal sin claudicación.",
      evaluacionFuncionalDolor: { muscular: false, estructural: true, sistNervioso: false },
      evaluacionFuncionalDolorObs: "Leve sensibilidad en ligamento peroneo-astragalino anterior (EVA 2/10).",
      testMovilidad: { activo: true, pasivo: true, resistivo: true },
      testMovilidadObs: "Dorsiflexión 8 cm en lunge test (lado sano 11 cm).",
      trabajoFuerza: { baja: false, moderada: true, alta: false },
      trabajoFuerzaObs: "Elevación de talones excéntrica y equilibrio unipodal 30s.",
      terapiaManual: "Movilización tibio-astragalina posterior.",
      tratamientosRealizados: "Plan de propiocepción previo al reinicio de trote.",
    },
    {
      pacienteId: lucia.paciente.id,
      profesionalId: prof2.id,
      turnoId: null,
      fechaConsulta: dateOffset({ days: -9, hours: 15 }),
      motivoConsulta: "Cervicalgia y cefalea tensional al final del día.",
      evaluacionPostural: {
        tipo: "descendente",
        cierre: false,
        apertura: false,
        lateral: false,
        medial: false,
        atmoclusal: true,
        oculocefalogiria: true,
      },
      evaluacionPosturalObs: "Protracción cefálica marcada y tensión en musculatura suboccipital.",
      evaluacionFuncionalDolor: { muscular: true, estructural: false, sistNervioso: false },
      evaluacionFuncionalDolorObs: "EVA 5/10 al final de la jornada docente.",
      testMovilidad: { activo: true, pasivo: true, resistivo: false },
      testMovilidadObs: "Rotación cervical derecha reducida 15°.",
      trabajoFuerza: { baja: true, moderada: false, alta: false },
      trabajoFuerzaObs: "Retracción cervical suave (Chin Tucks).",
      terapiaManual: "Técnica inhibitoria suboccipital y masoterapia cervical.",
      tratamientosRealizados: "Plan de pausas activas cervicales.",
    },
    {
      pacienteId: nicolas.paciente.id,
      profesionalId: prof1.id,
      turnoId: turnosCreados.nicolasPasado1.id,
      fechaConsulta: dateOffset({ days: -14, hours: 18 }),
      motivoConsulta: "Dolor rotuliano en entrenamientos de básquet.",
      evaluacionPostural: {
        tipo: "ascendente",
        cierre: false,
        apertura: false,
        lateral: false,
        medial: true,
        atmoclusal: false,
        oculocefalogiria: false,
      },
      evaluacionPosturalObs: "Leve pronación del retropié bilateral.",
      evaluacionFuncionalDolor: { muscular: true, estructural: true, sistNervioso: false },
      evaluacionFuncionalDolorObs: "EVA 4/10 en sentadilla declinada; cede con isometrías.",
      testMovilidad: { activo: true, pasivo: false, resistivo: true },
      testMovilidadObs: "Buen rango articular de rodilla y cadera.",
      trabajoFuerza: { baja: false, moderada: true, alta: false },
      trabajoFuerzaObs: "5x45s sentadilla isométrica con excelente tolerancia.",
      terapiaManual: "Descarga de recto femoral y bandeleta iliotibial.",
      tratamientosRealizados: "Protocolo de manejo de carga tendinosa.",
    },
    {
      pacienteId: esteban.paciente.id,
      profesionalId: prof1.id,
      turnoId: null,
      fechaConsulta: dateOffset({ days: -25, hours: 11 }),
      motivoConsulta: "Control final de alta por epicondilitis lateral.",
      evaluacionPostural: {
        tipo: "descendente",
        cierre: false,
        apertura: false,
        lateral: false,
        medial: false,
        atmoclusal: false,
        oculocefalogiria: false,
      },
      evaluacionPosturalObs: "Sin alteraciones relevantes.",
      evaluacionFuncionalDolor: { muscular: false, estructural: false, sistNervioso: false },
      evaluacionFuncionalDolorObs: "Sin dolor (EVA 0/10) al grip ni en golpe de revés.",
      testMovilidad: { activo: true, pasivo: true, resistivo: true },
      testMovilidadObs: "Test de Cozen y Mill negativos.",
      trabajoFuerza: { baja: false, moderada: false, alta: true },
      trabajoFuerzaObs: "Fuerza simétrica en extensores de muñeca.",
      terapiaManual: "No requerida.",
      tratamientosRealizados: "Alta kinesiológica definitiva con pautas de entrada en calor.",
    },
  ];

  for (const s of sesionesDefinicion) {
    await Sesion.create({
      pacienteId: s.pacienteId,
      profesionalId: s.profesionalId,
      turnoId: s.turnoId,
      fechaConsulta: s.fechaConsulta,
      motivoConsulta: s.motivoConsulta,
      evaluacionPostural: JSON.stringify(s.evaluacionPostural),
      evaluacionPosturalObs: s.evaluacionPosturalObs,
      evaluacionFuncionalDolor: JSON.stringify(s.evaluacionFuncionalDolor),
      evaluacionFuncionalDolorObs: s.evaluacionFuncionalDolorObs,
      testMovilidad: JSON.stringify(s.testMovilidad),
      testMovilidadObs: s.testMovilidadObs,
      trabajoFuerza: JSON.stringify(s.trabajoFuerza),
      trabajoFuerzaObs: s.trabajoFuerzaObs,
      terapiaManual: s.terapiaManual,
      tratamientosRealizados: s.tratamientosRealizados,
    });
  }

  // 10. Generar slots libres en la agenda para los próximos 2 meses
  try {
    await generarTurnosAutomaticamente();
  } catch (err) {
    console.warn("⚠️ No se pudieron generar turnos automáticos durante el seed:", err?.message || err);
  }

  console.log("\n✅ Seed de demostración completado con éxito.");
  console.log("   - 2 Profesionales | 2 Sucursales | 8 Pacientes ficticios");
  console.log("   - 18 Ejercicios   | 4 Plantillas favoritas | 9 Planes asignados");
  console.log("   - 9 Sesiones clínicas + Turnos pasados, de hoy y futuros");
  console.log("\n🔑 Credenciales de prueba (contraseña para todos: " + DEMO_PASSWORD + "):");
  console.log("   Profesional principal : DNI 30000001  (Lic. Lucas Herrera)");
  console.log("   Profesional secundario: DNI 30000002  (Lic. Valentina Morales)");
  console.log("   Paciente principal    : DNI 40000001  (Sofía Benítez)");
  console.log("   Paciente 1er ingreso  : DNI 40000002  (Martín Quiroga)");
  console.log("   Paciente suspendido   : DNI 40000007  (Paula Roldán)\n");

  return { seeded: true };
}

// Ejecución directa por CLI
const currentFile = fileURLToPath(import.meta.url);
if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(currentFile)) {
  const reset = process.argv.includes("--reset");
  seedDemoData({ reset })
    .then(() => {
      process.exit(0);
    })
    .catch((err) => {
      console.error("❌ Error ejecutando seed-demo:", err);
      process.exit(1);
    });
}
