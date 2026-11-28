import React, { useEffect, useState } from "react";
import ReactDOM from "react-dom";
import Button from "../../../components/Button";

const normalizarFechaParaInput = (fecha) => {
  if (!fecha) return "";

  const fechaTexto = String(fecha);
  const coincidencia = fechaTexto.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (coincidencia) {
    const [, anio, mes, dia] = coincidencia;
    const fechaParseada = new Date(`${anio}-${mes}-${dia}T00:00:00`);
    const esFechaValida = fechaParseada.getFullYear() === Number(anio)
      && fechaParseada.getMonth() + 1 === Number(mes)
      && fechaParseada.getDate() === Number(dia);

    return esFechaValida ? `${anio}-${mes}-${dia}` : "";
  }

  const fechaParseada = new Date(fechaTexto);
  if (Number.isNaN(fechaParseada.getTime())) return "";

  return [
    fechaParseada.getFullYear(),
    String(fechaParseada.getMonth() + 1).padStart(2, "0"),
    String(fechaParseada.getDate()).padStart(2, "0"),
  ].join("-");
};

const PacienteFormModal = ({ show, paciente, onClose, onSave, confirming = false, editTab = 0 }) => {
  const [form, setForm] = useState({
    apellido: paciente?.usuario?.apellido || paciente?.apellido || "",
    nombre: paciente?.usuario?.nombre || paciente?.nombre || "",
    fechaNacimiento: normalizarFechaParaInput(paciente?.fechaNacimiento),
    dni: paciente?.usuario?.dni || paciente?.dni || "",
    email: paciente?.usuario?.email || paciente?.email || "",
    contacto: paciente?.telefono || paciente?.usuario?.telefono || paciente?.contacto || "",
    ocupacion: paciente?.ocupacion || "",
    habitos: paciente?.habitos || paciente?.usuario?.habitos || "",
    antecedentesEnfermedades: paciente?.antecedentesEnfermedades || "",
    historialClinico: paciente?.historialClinico || "",
    cirugias: paciente?.cirugias || "",
    sexo: paciente?.sexo || "",
    peso: paciente?.peso || "",
    altura: paciente?.altura || "",
  });

  useEffect(() => {
    if (show) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => { document.body.style.overflow = ""; };
  }, [show]);

  useEffect(() => {
    if (show && paciente) {
      setForm({
        apellido: paciente?.usuario?.apellido || paciente?.apellido || "",
        nombre: paciente?.usuario?.nombre || paciente?.nombre || "",
        fechaNacimiento: normalizarFechaParaInput(paciente?.fechaNacimiento),
        dni: paciente?.usuario?.dni || paciente?.dni || "",
        email: paciente?.usuario?.email || paciente?.email || "",
        contacto: paciente?.telefono || paciente?.usuario?.telefono || paciente?.contacto || "",
        ocupacion: paciente?.ocupacion || "",
        habitos: paciente?.habitos || paciente?.usuario?.habitos || "",
        antecedentesEnfermedades: paciente?.antecedentesEnfermedades || "",
        historialClinico: paciente?.historialClinico || "",
        cirugias: paciente?.cirugias || "",
        sexo: paciente?.sexo || "",
        peso: paciente?.peso || "",
        altura: paciente?.altura || "",
      });
    }
  }, [show, paciente]);

  const handleChange = e => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async e => {
    e.preventDefault();
    
    let data;
    
    // Si editTab === -1, solo enviar datos básicos del paciente (nombre, DNI, email, contacto, fecha de nacimiento, sexo, peso, altura)
    if (editTab === -1 && paciente) {
      data = {
        usuario: {
          nombre: form.nombre,
          apellido: form.apellido,
          dni: form.dni ? Number(form.dni) : undefined,
          email: form.email,
          telefono: form.contacto,
        },
        fechaNacimiento: form.fechaNacimiento,
        sexo: form.sexo,
        peso: form.peso ? Number(form.peso) : null,
        altura: form.altura ? Number(form.altura) : null,
      };
    }
    // Si editTab === 0 y estamos editando un paciente, solo enviar información personal
    else if (editTab === 0 && paciente) {
      data = {
        ocupacion: form.ocupacion,
        habitos: form.habitos,
        antecedentesEnfermedades: form.antecedentesEnfermedades,
        historialClinico: form.historialClinico,
        cirugias: form.cirugias,
      };
    } else {
      // Para registro nuevo o edición completa
      data = {
        usuario: {
          nombre: form.nombre,
          apellido: form.apellido,
          dni: form.dni ? Number(form.dni) : undefined,
          email: form.email,
          telefono: form.contacto,
        },
        fechaNacimiento: form.fechaNacimiento,
        ocupacion: form.ocupacion,
        habitos: form.habitos,
        antecedentesEnfermedades: form.antecedentesEnfermedades,
        historialClinico: form.historialClinico,
        cirugias: form.cirugias,
        sexo: form.sexo,
        peso: form.peso ? Number(form.peso) : null,
        altura: form.altura ? Number(form.altura) : null,
        estadoPacienteId: 1,
      };
    }
    
    await onSave(data);
  };

  if (!show) return null;

  // Renderizar campos según la tab activa
  let campos;
  if (editTab === -1) {
    // Editar solo datos básicos del paciente (nombre, apellido, DNI, email, contacto, fecha de nacimiento, sexo, peso, altura)
    campos = (
      <div className="row g-3">
        <div className="col-md-6">
          <label className="form-label"><i className="bi bi-person"></i> Apellido <span className="text-danger">*</span></label>
          <input className="form-control" name="apellido" value={form.apellido} onChange={handleChange} required placeholder="Ingresa el apellido" />
        </div>
        <div className="col-md-6">
          <label className="form-label"><i className="bi bi-person"></i> Nombre <span className="text-danger">*</span></label>
          <input className="form-control" name="nombre" value={form.nombre} onChange={handleChange} required placeholder="Ingresa el nombre" />
        </div>
        <div className="col-md-4">
          <label className="form-label"><i className="bi bi-calendar-event"></i> Fecha de nacimiento <span className="text-danger">*</span></label>
          <input className="form-control" type="date" name="fechaNacimiento" value={form.fechaNacimiento} onChange={handleChange} required />
        </div>
        <div className="col-md-4">
          <label className="form-label"><i className="bi bi-card-text"></i> DNI <span className="text-danger">*</span></label>
          <input className="form-control" name="dni" value={form.dni} onChange={handleChange} required placeholder="Ej: 12345678" />
        </div>
        <div className="col-md-4">
          <label className="form-label"><i className="bi bi-envelope"></i> Email <span className="text-danger">*</span></label>
          <input className="form-control" name="email" type="email" value={form.email} onChange={handleChange} required placeholder="ejemplo@correo.com" />
        </div>
        <div className="col-md-4">
          <label className="form-label"><i className="bi bi-telephone"></i> Contacto <span className="text-danger">*</span></label>
          <input className="form-control" name="contacto" value={form.contacto} onChange={handleChange} required placeholder="Ej: 351 234-5678" />
        </div>
        <div className="col-md-4">
          <label className="form-label"><i className="bi bi-gender-ambiguous"></i> Sexo</label>
          <select className="form-select" name="sexo" value={form.sexo} onChange={handleChange}>
            <option value="">Seleccionar</option>
            <option value="M">Masculino</option>
            <option value="F">Femenino</option>
          </select>
        </div>
        <div className="col-md-2">
          <label className="form-label"><i className="bi bi-speedometer"></i> Peso (kg)</label>
          <input className="form-control" name="peso" type="number" step="0.1" min="0" value={form.peso} onChange={handleChange} placeholder="70.5" />
        </div>
        <div className="col-md-2">
          <label className="form-label"><i className="bi bi-arrows-vertical"></i> Altura (cm)</label>
          <input className="form-control" name="altura" type="number" step="0.1" min="0" value={form.altura} onChange={handleChange} placeholder="175" />
        </div>
      </div>
    );
  } else if (editTab === 0) {
    // Si estamos editando un paciente desde la pestaña de Información Personal,
    // solo mostrar campos de información personal (no datos básicos como nombre, DNI, etc.)
    if (paciente) {
      campos = (
        <div className="row g-3">
          <div className="col-md-6">
            <label className="form-label"><i className="bi bi-briefcase"></i> Ocupación</label>
            <input className="form-control" name="ocupacion" value={form.ocupacion} onChange={handleChange} placeholder="Ej: Estudiante, Contador..." />
          </div>
          <div className="col-md-6">
            <label className="form-label"><i className="bi bi-heart-pulse"></i> Hábitos de vida</label>
            <input className="form-control" name="habitos" value={form.habitos} onChange={handleChange} placeholder="Ej: Deportista, Sedentario..." />
          </div>
          <div className="col-12">
            <label className="form-label"><i className="bi bi-file-medical"></i> Antecedentes/enfermedades</label>
            <textarea className="form-control" name="antecedentesEnfermedades" placeholder="Separar con punto y coma (;)" value={form.antecedentesEnfermedades} onChange={handleChange} rows={2} />
          </div>
          <div className="col-12">
            <label className="form-label"><i className="bi bi-scissors"></i> Cirugías realizadas</label>
            <textarea className="form-control" name="cirugias" placeholder="Separar con punto y coma (;)" value={form.cirugias} onChange={handleChange} rows={2} />
          </div>
          <div className="col-12">
            <label className="form-label"><i className="bi bi-clipboard2-pulse"></i> Historial clínico</label>
            <textarea className="form-control" name="historialClinico" placeholder="Separar con punto y coma (;)" value={form.historialClinico} onChange={handleChange} rows={3} />
          </div>
        </div>
      );
    } else {
      // Si no hay paciente, es un registro nuevo, mostrar todos los campos
      campos = (
        <div className="row g-3">
          <div className="col-md-6">
            <label className="form-label"><i className="bi bi-person"></i> Apellido <span className="text-danger">*</span></label>
            <input className="form-control" name="apellido" value={form.apellido} onChange={handleChange} required placeholder="Ingresa el apellido" />
          </div>
          <div className="col-md-6">
            <label className="form-label"><i className="bi bi-person"></i> Nombre <span className="text-danger">*</span></label>
            <input className="form-control" name="nombre" value={form.nombre} onChange={handleChange} required placeholder="Ingresa el nombre" />
          </div>
          <div className="col-md-6">
            <label className="form-label"><i className="bi bi-calendar-event"></i> Fecha de nacimiento <span className="text-danger">*</span></label>
            <input className="form-control" type="date" name="fechaNacimiento" value={form.fechaNacimiento} onChange={handleChange} required />
          </div>
          <div className="col-md-6">
            <label className="form-label"><i className="bi bi-card-text"></i> DNI <span className="text-danger">*</span></label>
            <input className="form-control" name="dni" value={form.dni} onChange={handleChange} required placeholder="Ej: 12345678" />
          </div>
          <div className="col-md-6">
            <label className="form-label"><i className="bi bi-envelope"></i> Email <span className="text-danger">*</span></label>
            <input className="form-control" name="email" value={form.email} onChange={handleChange} required placeholder="ejemplo@correo.com" />
          </div>
          <div className="col-md-6">
            <label className="form-label"><i className="bi bi-telephone"></i> Contacto <span className="text-danger">*</span></label>
            <input className="form-control" name="contacto" value={form.contacto} onChange={handleChange} required placeholder="Ej: 351 234-5678" />
          </div>
          <div className="col-md-4">
            <label className="form-label"><i className="bi bi-gender-ambiguous"></i> Sexo</label>
            <select className="form-select" name="sexo" value={form.sexo} onChange={handleChange}>
              <option value="">Seleccionar</option>
              <option value="M">Masculino</option>
              <option value="F">Femenino</option>
            </select>
          </div>
          <div className="col-md-4">
            <label className="form-label"><i className="bi bi-speedometer"></i> Peso (kg)</label>
            <input className="form-control" name="peso" type="number" step="0.1" min="0" value={form.peso} onChange={handleChange} placeholder="70.5" />
          </div>
          <div className="col-md-4">
            <label className="form-label"><i className="bi bi-arrows-vertical"></i> Altura (cm)</label>
            <input className="form-control" name="altura" type="number" step="0.1" min="0" value={form.altura} onChange={handleChange} placeholder="175" />
          </div>
          <div className="col-md-6">
            <label className="form-label"><i className="bi bi-briefcase"></i> Ocupación</label>
            <input className="form-control" name="ocupacion" value={form.ocupacion} onChange={handleChange} placeholder="Ej: Estudiante, Contador..." />
          </div>
          <div className="col-md-6">
            <label className="form-label"><i className="bi bi-heart-pulse"></i> Hábitos de vida</label>
            <input className="form-control" name="habitos" value={form.habitos} onChange={handleChange} placeholder="Ej: Deportista, Sedentario..." />
          </div>
          <div className="col-12">
            <label className="form-label"><i className="bi bi-file-medical"></i> Antecedentes/enfermedades</label>
            <textarea className="form-control" name="antecedentesEnfermedades" placeholder="Separar con punto y coma (;)" value={form.antecedentesEnfermedades} onChange={handleChange} rows={2} />
          </div>
          <div className="col-12">
            <label className="form-label"><i className="bi bi-scissors"></i> Cirugías realizadas</label>
            <textarea className="form-control" name="cirugias" placeholder="Separar con punto y coma (;)" value={form.cirugias} onChange={handleChange} rows={2} />
          </div>
          <div className="col-12">
            <label className="form-label"><i className="bi bi-clipboard2-pulse"></i> Historial clínico</label>
            <textarea className="form-control" name="historialClinico" placeholder="Separar con punto y coma (;)" value={form.historialClinico} onChange={handleChange} rows={3} />
          </div>
        </div>
      );
    }
  } else if (editTab === 1) {
    // Seguimiento (Evaluaciones + Tratamiento)
    campos = (
      <div className="row g-3">
        <div className="col-md-6">
          <label className="form-label">Evaluación postural</label>
          <input className="form-control" name="postural" value={form.postural || ''} onChange={handleChange} />
        </div>
        <div className="col-md-6">
          <label className="form-label">Notas postural</label>
          <input className="form-control" name="posturalNotas" value={form.posturalNotas || ''} onChange={handleChange} />
        </div>
        <div className="col-md-6">
          <label className="form-label">Evaluación funcional del dolor</label>
          <input className="form-control" name="funcionalDolor" value={form.funcionalDolor || ''} onChange={handleChange} />
        </div>
        <div className="col-md-6">
          <label className="form-label">Notas funcional dolor</label>
          <input className="form-control" name="funcionalDolorNotas" value={form.funcionalDolorNotas || ''} onChange={handleChange} />
        </div>
        <div className="col-md-6">
          <label className="form-label">Test de movilidad</label>
          <input className="form-control" name="testMovilidad" value={form.testMovilidad || ''} onChange={handleChange} />
        </div>
        <div className="col-12">
          <label className="form-label">Resultados del tratamiento realizado</label>
          <input className="form-control" name="resultadosTratamiento" value={form.resultadosTratamiento || ''} onChange={handleChange} />
        </div>
        <div className="col-md-6">
          <label className="form-label">Trabajo de fuerza</label>
          <input className="form-control" name="trabajoFuerza" value={form.trabajoFuerza || ''} onChange={handleChange} />
        </div>
        <div className="col-md-6">
          <label className="form-label">Terapia manual</label>
          <input className="form-control" name="terapiaManual" value={form.terapiaManual || ''} onChange={handleChange} />
        </div>
      </div>
    );
  } else if (editTab === 2) {
    // Planificaciones
    campos = (
      <div className="row g-3">
        <div className="col-12 text-muted">Edición de planificaciones no implementada desde este modal.</div>
      </div>
    );
  } else if (editTab === 3) {
    // Turnos y adherencia
    campos = (
      <div className="row g-3">
        <div className="col-md-6">
          <label className="form-label">Próximo turno asignado</label>
          <input className="form-control" name="proximoTurno" value={form.proximoTurno || ''} onChange={handleChange} />
        </div>
        <div className="col-md-6">
          <label className="form-label">Historial de turnos</label>
          <textarea className="form-control" name="historialTurnos" value={form.historialTurnos || ''} onChange={handleChange} rows={2} />
        </div>
        <div className="col-md-6">
          <label className="form-label">% de adherencia</label>
          <input className="form-control" name="porcentajeAdherencia" value={form.porcentajeAdherencia || ''} onChange={handleChange} />
        </div>
        <div className="col-md-6">
          <label className="form-label">Interpretación de adherencia</label>
          <input className="form-control" name="interpretacionAdherencia" value={form.interpretacionAdherencia || ''} onChange={handleChange} />
        </div>
      </div>
    );
  }

  return ReactDOM.createPortal(
    <>
      <div className={`modal fade ugoke-modal ${show ? 'show d-block' : ''}`} tabIndex="-1" role="dialog" aria-modal={show ? 'true' : undefined}>
        <div className="modal-dialog modal-lg modal-dialog-centered" role="document">
          <div className="modal-content">
            <form onSubmit={handleSubmit}>
              <div className="modal-header">
                <h5 className="modal-title">
                  {paciente 
                    ? (editTab === -1 
                      ? <><i className="bi bi-pencil-square"></i> Editar Datos Básicos</> 
                      : editTab === 0 
                      ? <><i className="bi bi-person-lines-fill"></i> Editar Información Personal</> 
                      : <><i className="bi bi-person-fill-gear"></i> Editar paciente</>)
                    : <><i className="bi bi-person-plus-fill"></i> Registrar paciente</>
                  }
                </h5>
                <button type="button" className="btn-close" aria-label="Close" onClick={onClose} />
              </div>
              <div className="modal-body">
                {campos}
              </div>
              <div className="modal-footer">
                <Button
                  variant="secondary"
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    onClose();
                  }}
                >
                  Cancelar
                </Button>
                <Button variant="primary" type="submit" disabled={confirming}>
                  {confirming ? 'Guardando...' : paciente ? "Guardar" : "Registrar"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      </div>
      {show && <div className="modal-backdrop fade show" />}
    </>,
    document.body
  );
};

export default PacienteFormModal;
