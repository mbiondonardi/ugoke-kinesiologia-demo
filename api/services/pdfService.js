class PDFService {
  normalizarPaciente(plan) {
    if (Array.isArray(plan?.pacientes) && plan.pacientes.length > 0) {
      const paciente = plan.pacientes[0] || {};
      return {
        id: paciente.id ?? null,
        nombre: paciente.nombre || '',
        apellido: paciente.apellido || '',
      };
    }

    if (plan?.paciente) {
      return {
        id: plan.paciente.id ?? plan.pacienteId ?? null,
        nombre: plan.paciente.nombre || plan.paciente.usuario?.nombre || '',
        apellido: plan.paciente.apellido || plan.paciente.usuario?.apellido || '',
      };
    }

    return plan?.pacienteId ? { id: plan.pacienteId, nombre: '', apellido: '' } : null;
  }

  normalizarEjercicio(ejercicio) {
    if (!ejercicio) return null;

    const tiempoRepeticiones = ejercicio.tiempoRepeticiones ?? ejercicio.tiempoRepeticion ?? 0;

    return {
      id: ejercicio.id ?? null,
      nombre: ejercicio.nombre || '',
      descripcion: ejercicio.descripcion || '',
      imagenUrl: ejercicio.imagenUrl || '',
      videoUrl: ejercicio.videoUrl || '',
      dia: Number(ejercicio.dia) > 0 ? Number(ejercicio.dia) : 1,
      observaciones: ejercicio.observaciones || '',
      series: Number(ejercicio.series) > 0 ? Number(ejercicio.series) : 0,
      repeticiones: Number(ejercicio.repeticiones) > 0 ? Number(ejercicio.repeticiones) : 0,
      porcentajePeso: Number(ejercicio.porcentajePeso) > 0 ? Number(ejercicio.porcentajePeso) : 0,
      tiempoRepeticiones: Number(tiempoRepeticiones) > 0 ? Number(tiempoRepeticiones) : 0,
      zona: ejercicio.zona
        ? { id: ejercicio.zona.id ?? null, nombre: ejercicio.zona.nombre || '' }
        : null,
      tipo: ejercicio.tipo
        ? { id: ejercicio.tipo.id ?? null, nombre: ejercicio.tipo.nombre || '' }
        : null,
    };
  }

  agruparEjerciciosPorDia(ejercicios) {
    return (Array.isArray(ejercicios) ? ejercicios : []).reduce((acc, ejercicio) => {
      const dia = String(Number(ejercicio?.dia) > 0 ? Number(ejercicio.dia) : 1);
      if (!acc[dia]) acc[dia] = [];
      acc[dia].push(ejercicio);
      return acc;
    }, {});
  }

  obtenerDatosPlanPdf(plan) {
    const ejercicios = (Array.isArray(plan?.ejercicios) ? plan.ejercicios : [])
      .map((ejercicio) => this.normalizarEjercicio(ejercicio))
      .filter(Boolean);

    const paciente = this.normalizarPaciente(plan);
    const ejerciciosPorDia = this.agruparEjerciciosPorDia(ejercicios);
    const diasOrdenados = Object.keys(ejerciciosPorDia).sort((a, b) => Number(a) - Number(b));

    return {
      id: plan?.id ?? null,
      nombre: plan?.nombre || '',
      descripcion: plan?.descripcion || '',
      dias: Number(plan?.dias) > 0 ? Number(plan.dias) : 1,
      activo: Boolean(plan?.activo),
      favorito: Boolean(plan?.favorito),
      fechaCreacion: plan?.fechaCreacion || null,
      paciente,
      ejercicios,
      ejerciciosPorDia,
      diasOrdenados,
      totalEjercicios: ejercicios.length,
    };
  }
}

export default new PDFService();
