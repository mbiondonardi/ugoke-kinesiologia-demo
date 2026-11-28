import React, { useEffect, useState } from "react";
import ReactDOM from "react-dom";
import Button from "../../../components/Button";
import "./SesionFormModal.css";

const SesionFormModal = ({ show, paciente, onClose, onSave, error }) => {
  const [form, setForm] = useState({
    motivoConsulta: "",
    evaluacionPosturalObs: "",
    evaluacionPostural: {
      tipo: "", // "ascendente" o "descendente"
      // Opciones Ascendente
      cierre: false,
      apertura: false,
      lateral: false,
      medial: false,
      // Opciones Descendente
      atmoclusal: false, // Combinado: ATM o Clusal
      oculocefalogiria: false,
    },
    evaluacionFuncionalDolorObs: "",
    evaluacionFuncionalDolor: {
      muscular: false,
      estructural: false,
      sistNervioso: false,
    },
    testMovilidadObs: "",
    testMovilidad: {
      activo: false,
      pasivo: false,
      resistivo: false,
    },
    trabajoFuerzaObs: "",
    trabajoFuerza: {
      moderada: false,
      baja: false,
      alta: false,
    },
    tratamientosRealizados: "",
    terapiaManual: "",
  });
  const [localError, setLocalError] = useState("");

  useEffect(() => {
    if (show) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [show]);

  useEffect(() => {
    if (show) {
      // Reset form when modal opens
      setForm({
        motivoConsulta: "",
        evaluacionPosturalObs: "",
        evaluacionPostural: {
          tipo: "",
          cierre: false,
          apertura: false,
          lateral: false,
          medial: false,
          atmoclusal: false,
          oculocefalogiria: false,
        },
        evaluacionFuncionalDolorObs: "",
        evaluacionFuncionalDolor: {
          muscular: false,
          estructural: false,
          sistNervioso: false,
        },
        testMovilidadObs: "",
        testMovilidad: {
          activo: false,
          pasivo: false,
          resistivo: false,
        },
        trabajoFuerzaObs: "",
        trabajoFuerza: {
          moderada: false,
          baja: false,
          alta: false,
        },
        tratamientosRealizados: "",
        terapiaManual: "",
      });
      setLocalError("");
    }
  }, [show]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleCheckboxChange = (category, field) => {
    setForm({
      ...form,
      [category]: {
        ...form[category],
        [field]: !form[category][field],
      },
    });
  };

  // Handler especial para cambiar el tipo de cadena (Ascendente/Descendente)
  const handleTipoCadenaChange = (tipo) => {
    setForm({
      ...form,
      evaluacionPostural: {
        tipo: tipo,
        // Resetear todas las opciones
        cierre: false,
        apertura: false,
        lateral: false,
        medial: false,
        atmoclusal: false,
        oculocefalogiria: false,
      },
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLocalError("");

    // Preparar datos para enviar al backend
    const data = {
      pacienteId: paciente?.id || paciente?.pacienteId,
      motivoConsulta: form.motivoConsulta,
      evaluacionPosturalObs: form.evaluacionPosturalObs,
      evaluacionPostural: form.evaluacionPostural,
      evaluacionFuncionalDolorObs: form.evaluacionFuncionalDolorObs,
      evaluacionFuncionalDolor: form.evaluacionFuncionalDolor,
      testMovilidadObs: form.testMovilidadObs,
      testMovilidad: form.testMovilidad,
      trabajoFuerzaObs: form.trabajoFuerzaObs,
      trabajoFuerza: form.trabajoFuerza,
      tratamientosRealizados: form.tratamientosRealizados,
      terapiaManual: form.terapiaManual,
      fechaConsulta: new Date().toISOString(),
    };

    try {
      await onSave(data);
      onClose();
    } catch (err) {
      setLocalError(err?.response?.data?.error || "Error al registrar sesión");
    }
  };

  if (!show) return null;

  return ReactDOM.createPortal(
    <>
      <div
        className={`modal fade ${show ? "show d-block" : ""}`}
        tabIndex="-1"
        role="dialog"
        aria-modal={show ? "true" : undefined}
        style={{ background: "rgba(0,0,0,0.5)" }}
      >
        <div className="modal-dialog modal-xl modal-dialog-centered modal-dialog-scrollable" role="document">
          <div 
            className="modal-content" 
            style={{ 
              borderRadius: '20px', 
              maxHeight: '90vh',
              border: 'none',
              boxShadow: '0 25px 70px rgba(0, 179, 216, 0.25)',
              overflow: 'hidden'
            }}
          >
            <form onSubmit={handleSubmit}>
              <div 
                className="modal-header"
                style={{
                  background: 'linear-gradient(135deg, #00B3D8 0%, #0077B6 100%)',
                  color: 'white',
                  border: 'none',
                  padding: '2rem 2.5rem',
                  position: 'sticky',
                  top: 0,
                  zIndex: 10
                }}
              >
                <div className="d-flex align-items-center gap-3 w-100">
                  <div 
                    className="rounded-circle bg-white d-flex align-items-center justify-content-center"
                    style={{
                      width: '55px',
                      height: '55px',
                      flexShrink: 0
                    }}
                  >
                    <i className="bi bi-clipboard-check-fill" style={{ fontSize: '1.8rem', color: '#00B3D8' }}></i>
                  </div>
                  <div className="flex-grow-1">
                    <h5 className="modal-title mb-0" style={{ fontSize: '1.5rem', fontWeight: '700' }}>
                      Registrar Nueva Sesión
                    </h5>
                    <small className="opacity-75">
                      Paciente: {paciente?.nombre} {paciente?.apellido}
                    </small>
                  </div>
                  <button
                    type="button"
                    className="btn-close btn-close-white"
                    aria-label="Close"
                    onClick={onClose}
                    style={{
                      opacity: 0.8,
                      fontSize: '1.2rem'
                    }}
                  />
                </div>
              </div>
              <div 
                className="modal-body" 
                style={{ 
                  maxHeight: 'calc(90vh - 180px)', 
                  overflowY: 'auto',
                  padding: '2rem 2.5rem',
                  background: '#f8f9fa'
                }}
              >
                {(error || localError) && (
                  <div 
                    className="alert alert-danger d-flex align-items-center" 
                    style={{ borderRadius: '12px', border: 'none', boxShadow: '0 2px 8px rgba(220, 53, 69, 0.2)' }}
                  >
                    <i className="bi bi-exclamation-triangle-fill me-2" style={{ fontSize: '1.2rem' }}></i>
                    <span>{error || localError}</span>
                  </div>
                )}

                {/* Motivo de consulta */}
                <div className="card mb-3" style={{ borderRadius: '16px', border: 'none', boxShadow: '0 2px 12px rgba(0,0,0,0.08)' }}>
                  <div className="card-body p-4">
                    <h6 className="mb-3" style={{ color: '#00B3D8', fontWeight: '600', fontSize: '1.1rem' }}>
                      <i className="bi bi-chat-left-text-fill me-2"></i>
                      Motivo de Consulta
                    </h6>
                    <textarea
                      className="form-control"
                      name="motivoConsulta"
                      value={form.motivoConsulta}
                      onChange={handleChange}
                      rows={3}
                      placeholder="Describa el motivo de la consulta..."
                      style={{ borderRadius: '12px', border: '1px solid #e0e0e0' }}
                    />
                  </div>
                </div>

                {/* Evaluación postural */}
                <div className="card mb-3" style={{ borderRadius: '16px', border: 'none', boxShadow: '0 2px 12px rgba(0,0,0,0.08)' }}>
                  <div className="card-body p-4">
                    <h6 className="mb-3" style={{ color: '#00B3D8', fontWeight: '600', fontSize: '1.1rem' }}>
                      <i className="bi bi-person-standing me-2"></i>
                      Evaluación Postural
                    </h6>
                    <textarea
                      className="form-control mb-3"
                      name="evaluacionPosturalObs"
                      value={form.evaluacionPosturalObs}
                      onChange={handleChange}
                      rows={2}
                      placeholder="Observaciones generales..."
                      style={{ borderRadius: '12px', border: '1px solid #e0e0e0' }}
                    />
                  
                  {/* Selección de tipo de cadena */}
                  <div className="row g-2 mb-3">
                    <div className="col-md-6">
                      <div className="form-check">
                        <input
                          className="form-check-input"
                          type="radio"
                          name="tipoCadena"
                          id="cadena-ascendente"
                          checked={form.evaluacionPostural.tipo === "ascendente"}
                          onChange={() => handleTipoCadenaChange("ascendente")}
                        />
                        <label className="form-check-label fw-bold" htmlFor="cadena-ascendente">
                          Cadena Ascendente
                        </label>
                      </div>
                    </div>
                    <div className="col-md-6">
                      <div className="form-check">
                        <input
                          className="form-check-input"
                          type="radio"
                          name="tipoCadena"
                          id="cadena-descendente"
                          checked={form.evaluacionPostural.tipo === "descendente"}
                          onChange={() => handleTipoCadenaChange("descendente")}
                        />
                        <label className="form-check-label fw-bold" htmlFor="cadena-descendente">
                          Cadena Descendente
                        </label>
                      </div>
                    </div>
                  </div>

                  {/* Opciones dinámicas según el tipo seleccionado */}
                  {form.evaluacionPostural.tipo === "ascendente" && (
                    <div className="row g-2">
                      <div className="col-md-3">
                        <div className="form-check">
                          <input
                            className="form-check-input"
                            type="checkbox"
                            id="postural-cierre"
                            checked={form.evaluacionPostural.cierre}
                            onChange={() =>
                              handleCheckboxChange("evaluacionPostural", "cierre")
                            }
                          />
                          <label className="form-check-label" htmlFor="postural-cierre">
                            Cierre
                          </label>
                        </div>
                      </div>
                      <div className="col-md-3">
                        <div className="form-check">
                          <input
                            className="form-check-input"
                            type="checkbox"
                            id="postural-apertura"
                            checked={form.evaluacionPostural.apertura}
                            onChange={() =>
                              handleCheckboxChange("evaluacionPostural", "apertura")
                            }
                          />
                          <label className="form-check-label" htmlFor="postural-apertura">
                            Apertura
                          </label>
                        </div>
                      </div>
                      <div className="col-md-3">
                        <div className="form-check">
                          <input
                            className="form-check-input"
                            type="checkbox"
                            id="postural-lateral"
                            checked={form.evaluacionPostural.lateral}
                            onChange={() =>
                              handleCheckboxChange("evaluacionPostural", "lateral")
                            }
                          />
                          <label className="form-check-label" htmlFor="postural-lateral">
                            Lateral
                          </label>
                        </div>
                      </div>
                      <div className="col-md-3">
                        <div className="form-check">
                          <input
                            className="form-check-input"
                            type="checkbox"
                            id="postural-medial"
                            checked={form.evaluacionPostural.medial}
                            onChange={() =>
                              handleCheckboxChange("evaluacionPostural", "medial")
                            }
                          />
                          <label className="form-check-label" htmlFor="postural-medial">
                            Medial
                          </label>
                        </div>
                      </div>
                    </div>
                  )}

                  {form.evaluacionPostural.tipo === "descendente" && (
                    <div className="row g-2">
                      <div className="col-md-6">
                        <div className="form-check">
                          <input
                            className="form-check-input"
                            type="checkbox"
                            id="postural-atmoclusal"
                            checked={form.evaluacionPostural.atmoclusal}
                            onChange={() =>
                              handleCheckboxChange("evaluacionPostural", "atmoclusal")
                            }
                          />
                          <label className="form-check-label" htmlFor="postural-atmoclusal">
                            Atmoclusal
                          </label>
                        </div>
                      </div>
                      <div className="col-md-6">
                        <div className="form-check">
                          <input
                            className="form-check-input"
                            type="checkbox"
                            id="postural-oculocefalogiria"
                            checked={form.evaluacionPostural.oculocefalogiria}
                            onChange={() =>
                              handleCheckboxChange("evaluacionPostural", "oculocefalogiria")
                            }
                          />
                          <label className="form-check-label" htmlFor="postural-oculocefalogiria">
                            Oculocefalogiria
                          </label>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

                {/* Evaluación funcional del dolor */}
                <div className="card mb-3" style={{ borderRadius: '16px', border: 'none', boxShadow: '0 2px 12px rgba(0,0,0,0.08)' }}>
                  <div className="card-body p-4">
                    <h6 className="mb-3" style={{ color: '#00B3D8', fontWeight: '600', fontSize: '1.1rem' }}>
                      <i className="bi bi-heart-pulse-fill me-2"></i>
                      Evaluación funcional del dolor
                    </h6>
                  <textarea
                    className="form-control mb-2"
                    name="evaluacionFuncionalDolorObs"
                    value={form.evaluacionFuncionalDolorObs}
                    onChange={handleChange}
                    rows={2}
                    placeholder="Observaciones..."
                  />
                  <div className="row g-2">
                    <div className="col-md-4">
                      <div className="form-check">
                        <input
                          className="form-check-input"
                          type="checkbox"
                          id="dolor-muscular"
                          checked={form.evaluacionFuncionalDolor.muscular}
                          onChange={() =>
                            handleCheckboxChange("evaluacionFuncionalDolor", "muscular")
                          }
                        />
                        <label className="form-check-label" htmlFor="dolor-muscular">
                          Muscular
                        </label>
                      </div>
                    </div>
                    <div className="col-md-4">
                      <div className="form-check">
                        <input
                          className="form-check-input"
                          type="checkbox"
                          id="dolor-estructural"
                          checked={form.evaluacionFuncionalDolor.estructural}
                          onChange={() =>
                            handleCheckboxChange("evaluacionFuncionalDolor", "estructural")
                          }
                        />
                        <label className="form-check-label" htmlFor="dolor-estructural">
                          Estructural
                        </label>
                      </div>
                    </div>
                    <div className="col-md-4">
                      <div className="form-check">
                        <input
                          className="form-check-input"
                          type="checkbox"
                          id="dolor-nervioso"
                          checked={form.evaluacionFuncionalDolor.sistNervioso}
                          onChange={() =>
                            handleCheckboxChange("evaluacionFuncionalDolor", "sistNervioso")
                          }
                        />
                        <label className="form-check-label" htmlFor="dolor-nervioso">
                          Sist. nervioso
                        </label>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

                {/* Test de movilidad */}
                <div className="card mb-3" style={{ borderRadius: '16px', border: 'none', boxShadow: '0 2px 12px rgba(0,0,0,0.08)' }}>
                  <div className="card-body p-4">
                    <h6 className="mb-3" style={{ color: '#00B3D8', fontWeight: '600', fontSize: '1.1rem' }}>
                      <i className="bi bi-activity me-2"></i>
                      Test de movilidad
                    </h6>
                  <textarea
                    className="form-control mb-2"
                    name="testMovilidadObs"
                    value={form.testMovilidadObs}
                    onChange={handleChange}
                    rows={2}
                    placeholder="Observaciones..."
                  />
                  <div className="row g-2">
                    <div className="col-md-4">
                      <div className="form-check">
                        <input
                          className="form-check-input"
                          type="checkbox"
                          id="movilidad-activo"
                          checked={form.testMovilidad.activo}
                          onChange={() =>
                            handleCheckboxChange("testMovilidad", "activo")
                          }
                        />
                        <label className="form-check-label" htmlFor="movilidad-activo">
                          Activo
                        </label>
                      </div>
                    </div>
                    <div className="col-md-4">
                      <div className="form-check">
                        <input
                          className="form-check-input"
                          type="checkbox"
                          id="movilidad-pasivo"
                          checked={form.testMovilidad.pasivo}
                          onChange={() =>
                            handleCheckboxChange("testMovilidad", "pasivo")
                          }
                        />
                        <label className="form-check-label" htmlFor="movilidad-pasivo">
                          Pasivo
                        </label>
                      </div>
                    </div>
                    <div className="col-md-4">
                      <div className="form-check">
                        <input
                          className="form-check-input"
                          type="checkbox"
                          id="movilidad-resistivo"
                          checked={form.testMovilidad.resistivo}
                          onChange={() =>
                            handleCheckboxChange("testMovilidad", "resistivo")
                          }
                        />
                        <label className="form-check-label" htmlFor="movilidad-resistivo">
                          Resistivo
                        </label>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

                {/* Trabajo de fuerza */}
                <div className="card mb-3" style={{ borderRadius: '16px', border: 'none', boxShadow: '0 2px 12px rgba(0,0,0,0.08)' }}>
                  <div className="card-body p-4">
                    <h6 className="mb-3" style={{ color: '#00B3D8', fontWeight: '600', fontSize: '1.1rem' }}>
                      <i className="bi bi-lightning-fill me-2"></i>
                      Trabajo de fuerza del paciente
                    </h6>
                  <textarea
                    className="form-control mb-2"
                    name="trabajoFuerzaObs"
                    value={form.trabajoFuerzaObs}
                    onChange={handleChange}
                    rows={2}
                    placeholder="Observaciones..."
                  />
                  <div className="row g-2">
                    <div className="col-md-4">
                      <div className="form-check">
                        <input
                          className="form-check-input"
                          type="checkbox"
                          id="fuerza-moderada"
                          checked={form.trabajoFuerza.moderada}
                          onChange={() =>
                            handleCheckboxChange("trabajoFuerza", "moderada")
                          }
                        />
                        <label className="form-check-label" htmlFor="fuerza-moderada">
                          Moderada
                        </label>
                      </div>
                    </div>
                    <div className="col-md-4">
                      <div className="form-check">
                        <input
                          className="form-check-input"
                          type="checkbox"
                          id="fuerza-baja"
                          checked={form.trabajoFuerza.baja}
                          onChange={() =>
                            handleCheckboxChange("trabajoFuerza", "baja")
                          }
                        />
                        <label className="form-check-label" htmlFor="fuerza-baja">
                          Baja
                        </label>
                      </div>
                    </div>
                    <div className="col-md-4">
                      <div className="form-check">
                        <input
                          className="form-check-input"
                          type="checkbox"
                          id="fuerza-alta"
                          checked={form.trabajoFuerza.alta}
                          onChange={() =>
                            handleCheckboxChange("trabajoFuerza", "alta")
                          }
                        />
                        <label className="form-check-label" htmlFor="fuerza-alta">
                          Alta
                        </label>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

                {/* Tratamiento a realizar */}
                <div className="card mb-3" style={{ borderRadius: '16px', border: 'none', boxShadow: '0 2px 12px rgba(0,0,0,0.08)' }}>
                  <div className="card-body p-4">
                    <h6 className="mb-3" style={{ color: '#00B3D8', fontWeight: '600', fontSize: '1.1rem' }}>
                      <i className="bi bi-prescription2 me-2"></i>
                      Tratamiento a realizar
                    </h6>
                  <textarea
                    className="form-control"
                    name="tratamientosRealizados"
                    value={form.tratamientosRealizados}
                    onChange={handleChange}
                    rows={3}
                    placeholder="Describa el tratamiento a realizar..."
                      style={{ borderRadius: '12px', border: '1px solid #e0e0e0' }}
                    />
                  </div>
                </div>

                {/* Terapia manual */}
                <div className="card mb-3" style={{ borderRadius: '16px', border: 'none', boxShadow: '0 2px 12px rgba(0,0,0,0.08)' }}>
                  <div className="card-body p-4">
                    <h6 className="mb-3" style={{ color: '#00B3D8', fontWeight: '600', fontSize: '1.1rem' }}>
                      <i className="bi bi-hand-index-thumb me-2"></i>
                      Terapia manual realizada
                    </h6>
                  <textarea
                    className="form-control"
                    name="terapiaManual"
                    value={form.terapiaManual}
                    onChange={handleChange}
                    rows={3}
                    placeholder="Describa la terapia manual realizada..."
                    style={{ borderRadius: '12px', border: '1px solid #e0e0e0' }}
                  />
                </div>
              </div>

              </div>

              <div className="modal-footer" style={{ 
                position: 'sticky',
                bottom: 0,
                background: 'white',
                padding: '1.25rem 1.5rem',
                borderTop: '1px solid #e0e0e0',
                borderBottomLeftRadius: '24px',
                borderBottomRightRadius: '24px',
                display: 'flex',
                gap: '12px',
                justifyContent: 'flex-end'
              }}>
                <Button variant="secondary" onClick={onClose}>
                  Cancelar
                </Button>
                <Button variant="primary" type="submit">
                  Guardar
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

export default SesionFormModal;
