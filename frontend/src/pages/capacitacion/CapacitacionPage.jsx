import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../store/authStore";
import "./CapacitacionPage.css";

const BASE_CAPACITACION_URL = (
  import.meta.env.VITE_CAPACITACION_URL || "/capacitacion/"
).replace(/\/?$/, "/");

export default function CapacitacionPage({ isPublic = false }) {
  const user = useAuth((s) => s.user);
  const navigate = useNavigate();
  const [section, setSection] = useState("inicio"); // 'inicio' | 'reportes'

  const iframeSrc =
    section === "reportes"
      ? `${BASE_CAPACITACION_URL}index.html#/reportes`
      : `${BASE_CAPACITACION_URL}index.html#/inicio`;

  const isProfesional = user?.rol === "profesional";

  return (
    <div className={`capacitacion-wrapper ${isPublic ? "capacitacion-public" : ""}`}>
      <div className="capacitacion-toolbar">
        <div className="capacitacion-toolbar-left">
          {isPublic && (
            <button
              type="button"
              className="btn btn-sm btn-outline-primary d-inline-flex align-items-center gap-1"
              onClick={() => navigate("/login")}
            >
              <i className="bi bi-arrow-left"></i>
              <span>Volver a Ugoke</span>
            </button>
          )}
          <div className="capacitacion-title-block">
            <h1 className="capacitacion-title mb-0">
              <i className="bi bi-mortarboard-fill me-2 text-info"></i>
              Plan de Capacitación Web
            </h1>
            <span className="capacitacion-subtitle">
              Guía interactiva paso a paso para pacientes · Audio-guías, simulador clínico y accesibilidad
            </span>
          </div>
        </div>

        <div className="capacitacion-toolbar-actions">
          {isProfesional && (
            <div className="btn-group btn-group-sm" role="group" aria-label="Vista de capacitación">
              <button
                type="button"
                className={`btn ${section === "inicio" ? "btn-primary" : "btn-outline-primary"}`}
                onClick={() => setSection("inicio")}
              >
                <i className="bi bi-book-half me-1"></i>
                Portal Pacientes
              </button>
              <button
                type="button"
                className={`btn ${section === "reportes" ? "btn-primary" : "btn-outline-primary"}`}
                onClick={() => setSection("reportes")}
              >
                <i className="bi bi-bar-chart-line-fill me-1"></i>
                Informe Capacitadores
              </button>
            </div>
          )}

          <a
            href={iframeSrc}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-sm btn-outline-secondary d-inline-flex align-items-center gap-1"
            title="Abrir el portal de capacitación en una pestaña independiente"
          >
            <i className="bi bi-box-arrow-up-right"></i>
            <span className="d-none sm:d-inline d-sm-inline">Pantalla completa</span>
          </a>
        </div>
      </div>

      <div className="capacitacion-frame-container">
        <iframe
          key={iframeSrc}
          src={iframeSrc}
          title="Ugoke - Plan de Capacitación Web"
          className="capacitacion-iframe"
          allow="clipboard-write"
        />
      </div>
    </div>
  );
}
