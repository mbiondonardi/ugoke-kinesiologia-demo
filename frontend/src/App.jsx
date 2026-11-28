import PacientesPage from "./pages/pacientes/PacientesPage.jsx";
import MisPlanesPage from "./pages/pacientes/MisPlanesPage.jsx";
import AgendaPage from "./pages/agenda/AgendaPage.jsx";
import { useAuth } from "./store/authStore";
import Login from "./pages/login/Login.jsx";
import { Routes, Route, Navigate } from "react-router-dom";
import DashboardBootstrap from "./pages/dashboard/DashboardBootstrap.jsx";
import Home from "./pages/Home.jsx";
import Ejercicios from "./pages/ejercicios/ExercisePage.jsx";
import PlanificacionPage from "./pages/planificacion/PlanificacionPage.jsx";
import PerfilPage from "./pages/perfil/PerfilPage.jsx";
import CapacitacionPage from "./pages/capacitacion/CapacitacionPage.jsx";
import ModalDialog from "./components/ModalDialog.jsx";
import "./App.css";

const MisSesiones = () => <h2 className="h5">Mis Sesiones</h2>;

// Componente para proteger rutas privadas
function RequireAuth({ children }) {
  const user = useAuth((s) => s.user);
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  return children;
}

// Componente para proteger rutas solo para profesionales
function RequireProfesional({ children }) {
  const user = useAuth((s) => s.user);
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  if (user.rol !== 'profesional') {
    return <Navigate to="/home" replace />;
  }
  return children;
}

// Componente para proteger rutas solo para pacientes
function RequirePaciente({ children }) {
  const user = useAuth((s) => s.user);
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  if (user.rol !== 'paciente') {
    return <Navigate to="/home" replace />;
  }
  return children;
}

// Componente para animar transiciones de página (simplificado para evitar parpadeo)
function PageTransition({ children }) {
  return (
    <div className="page-transition-simple">
      {children}
    </div>
  );
}

export default function App() {
  return (
    <>
      <ModalDialog />
      <Routes>
        {/* Ruta de login y Plan de Capacitación público (para visitantes), fuera del layout */}
        <Route path="/login/:componentFrom?" element={<Login />} />
        <Route path="/capacitacion-publica" element={<CapacitacionPage isPublic={true} />} />

          {/* Layout del dashboard en /, protegido */}
          <Route path="/" element={
            <RequireAuth>
              <DashboardBootstrap />
            </RequireAuth>
          }>
            {/* Al entrar a /, redirige al home */}
            <Route index element={<Navigate to="home" replace />} />

            {/* Rutas comunes para todos */}
            <Route path="home" element={<PageTransition><Home /></PageTransition>} />
            <Route path="capacitacion" element={<PageTransition><CapacitacionPage /></PageTransition>} />
            <Route path="perfil" element={<PageTransition><PerfilPage /></PageTransition>} />

            {/* Rutas solo para profesionales */}
            <Route path="pacientes" element={
              <RequireProfesional>
                <PageTransition><PacientesPage /></PageTransition>
              </RequireProfesional>
            } />
            <Route path="agenda" element={
              <RequireProfesional>
                <PageTransition><AgendaPage /></PageTransition>
              </RequireProfesional>
            } />
            <Route path="planes" element={
              <RequireProfesional>
                <PageTransition><PlanificacionPage /></PageTransition>
              </RequireProfesional>
            } />
            <Route path="ejercicios" element={
              <RequireProfesional>
                <PageTransition><Ejercicios /></PageTransition>
              </RequireProfesional>
            } />

            {/* Rutas solo para pacientes */}
            <Route path="mis-planes" element={
              <RequirePaciente>
                <PageTransition><MisPlanesPage /></PageTransition>
              </RequirePaciente>
            } />
            <Route path="mis-sesiones" element={
              <RequirePaciente>
                <PageTransition><MisSesiones /></PageTransition>
              </RequirePaciente>
            } />

            {/* 404 dentro del dashboard */}
            <Route path="*" element={<h2 className="h5">404 — No encontrado</h2>} />
          </Route>

          {/* Cualquier otra cosa -> login */}
          <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </>
  );
}
