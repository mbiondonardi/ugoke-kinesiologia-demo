import { useEffect } from "react";
import ReactDOM from "react-dom";
import { useForm } from "react-hook-form";
import Button from "../../../components/Button";


export default function ExerciseFormModal({
  show,
  onClose,
  onSubmit,
  TIPOS = [],
  ZONAS = [],
  defaultValues = {},
}) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
    watch,
  } = useForm({
    defaultValues: {
      nombre: "",
      zonaId: "",
      tipoEjercicioId: "",
      descripcion: "",
      videoUrl: "",
      imagenUrl: "",
      observaciones: "",
      ...defaultValues,
    },
  });

  // Resetea al abrir con nuevos defaultValues
  useEffect(() => {
    if (show) reset(defaultValues);
  }, [show, defaultValues, reset]);

  const zonaIdValue = watch("zonaId");
  const zonaElegida =
    ZONAS.find((z) => String(z.value) === String(zonaIdValue))?.label ?? "";

  const submit = async (data) => {
    const payload = {
      ...data,
      zonaId: parseInt(data.zonaId, 10),
      tipoEjercicioId: parseInt(data.tipoEjercicioId, 10),
    };
    await onSubmit?.(payload);
  };

  useEffect(() => {
    if (show) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => { document.body.style.overflow = ""; };
  }, [show]);

  return ReactDOM.createPortal(
    <>
      {show && (
        <>
          <div className="modal fade show d-block ugoke-modal" tabIndex="-1" role="dialog" aria-modal="true">
            <div className="modal-dialog modal-dialog-scrollable modal-dialog-centered" role="document">
              <div 
                className="modal-content"
                style={{
                  borderRadius: '16px',
                  border: 'none',
                  boxShadow: '0 20px 60px rgba(0, 0, 0, 0.3)'
                }}
              >
                <form onSubmit={handleSubmit(submit)} noValidate>
                  <div 
                    className="modal-header"
                    style={{
                      background: 'linear-gradient(135deg, #00B3D8 0%, #00A6CA 100%)',
                      color: 'white',
                      border: 'none',
                      padding: '1.5rem 2rem'
                    }}
                  >
                    <h5 className="modal-title mb-0" style={{ fontWeight: '700', color: 'white' }}>
                      <i className="bi bi-clipboard2-pulse-fill me-2"></i>
                      {defaultValues?.id ? "Editar ejercicio" : "Registrar ejercicio"}
                    </h5>
                    <button 
                      type="button" 
                      className="btn-close btn-close-white" 
                      onClick={onClose} 
                      aria-label="Close"
                      style={{ opacity: 0.8 }}
                    />
                  </div>
                  <div className="modal-body" style={{ maxHeight: "70vh", overflowY: "auto", padding: "2rem" }}>
                    {/* Nombre */}
                    <div className="mb-3">
                      <label className="form-label">Nombre <span style={{ color: '#dc3545', fontWeight: 700 }}>*</span></label>
                      <input
                        className={`form-control ${errors.nombre ? "is-invalid" : ""}`}
                        {...register("nombre", {
                          required: "El nombre es obligatorio",
                          minLength: { value: 2, message: "Mínimo 2 caracteres" },
                        })}
                        placeholder="p. ej., Puente glúteo"
                        autoFocus
                      />
                      {errors.nombre && <div className="invalid-feedback">{errors.nombre.message}</div>}
                    </div>
                    {/* Zona */}
                    <div className="mb-3">
                      <label className="form-label">Zona muscular <span style={{ color: '#dc3545', fontWeight: 700 }}>*</span></label>
                      <select
                        className={`form-select ${errors.zonaId ? "is-invalid" : ""}`}
                        {...register("zonaId", { required: "Seleccioná una zona" })}
                        defaultValue={defaultValues.zonaId ?? ""}
                      >
                        <option value="" disabled>
                          Elegir zona…
                        </option>
                        {ZONAS.map((z) => (
                          <option key={z.value} value={z.value}>
                            {z.label}
                          </option>
                        ))}
                      </select>
                      {errors.zonaId && <div className="invalid-feedback">{errors.zonaId.message}</div>}
                      {zonaElegida && <div className="form-text">Zona seleccionada: {zonaElegida}</div>}
                    </div>
                    {/* Tipo */}
                    <div className="mb-3">
                      <label className="form-label">Tipo de ejercicio <span style={{ color: '#dc3545', fontWeight: 700 }}>*</span></label>
                      <select
                        className={`form-select ${errors.tipoEjercicioId ? "is-invalid" : ""}`}
                        {...register("tipoEjercicioId", { required: "Seleccioná un tipo" })}
                        defaultValue={defaultValues.tipoEjercicioId ?? ""}
                      >
                        <option value="" disabled>
                          Elegir tipo…
                        </option>
                        {TIPOS.map((t) => (
                          <option key={t.value} value={t.value}>
                            {t.label}
                          </option>
                        ))}
                      </select>
                      {errors.tipoEjercicioId && (
                        <div className="invalid-feedback">{errors.tipoEjercicioId.message}</div>
                      )}
                    </div>
                    {/* Descripción */}
                    <div className="mb-3">
                      <label className="form-label">Descripción</label>
                      <textarea
                        className="form-control"
                        rows={3}
                        {...register("descripcion")}
                        placeholder="Descripción breve del ejercicio"
                      />
                    </div>
                    {/* Video URL */}
                    <div className="mb-3">
                      <label className="form-label">Video URL</label>
                      <input
                        className={`form-control ${errors.videoUrl ? "is-invalid" : ""}`}
                        {...register("videoUrl", {
                          pattern: {
                            value: /^https:\/\/.+/i,
                            message: "La URL debe comenzar con https://",
                          },
                        })}
                        placeholder="https://..."
                      />
                      {errors.videoUrl && <div className="invalid-feedback">{errors.videoUrl.message}</div>}
                    </div>
                    {/* Imagen URL */}
                    <div className="mb-3">
                      <label className="form-label">Imagen URL</label>
                      <input
                        className={`form-control ${errors.imagenUrl ? "is-invalid" : ""}`}
                        {...register("imagenUrl", {
                          pattern: {
                            value: /^https:\/\/.+/i,
                            message: "La URL debe comenzar con https://",
                          },
                        })}
                        placeholder="https://..."
                      />
                      {errors.imagenUrl && (
                        <div className="invalid-feedback">{errors.imagenUrl.message}</div>
                      )}
                    </div>
                    {/* Observaciones */}
                    <div className="mb-3">
                      <label className="form-label">Observaciones</label>
                      <textarea
                        className="form-control"
                        rows={2}
                        {...register("observaciones")}
                        placeholder="Notas adicionales"
                      />
                    </div>
                  </div>
                  <div 
                    className="modal-footer sticky-bottom" 
                    style={{
                      zIndex: 2, 
                      boxShadow: "0 -4px 12px rgba(0,0,0,0.05)",
                      border: 'none',
                      padding: '1.5rem 2rem'
                    }}
                  >
                    <Button
                      variant="secondary"
                      onClick={() => {
                        reset(defaultValues);
                        onClose?.();
                      }}
                    >
                      Cancelar
                    </Button>
                    <Button 
                      variant="success"
                      type="submit"
                      disabled={isSubmitting}
                    >
                      {isSubmitting ? (
                        <>
                          <div className="spinner-border spinner-border-sm me-2" role="status"></div>
                          Guardando...
                        </>
                      ) : (
                        <>
                          <i className="bi bi-check-lg me-1"></i>
                          Guardar
                        </>
                      )}
                    </Button>
                  </div>
                </form>
              </div>
            </div>
          </div>
          <div className="modal-backdrop fade show" onClick={onClose} />
        </>
      )}
    </>,
    document.body
  );
}
