import React from 'react';
import { pdf } from '@react-pdf/renderer';
import QRCode from 'qrcode';
import { API_URL } from "../constants/config";
import PlanPdfDocument from '../components/pdf/PlanPdfDocument';
import logoUgoke from '../assets/images/ugokeSinFondo.png';
import ugokeLogoBase64 from '../assets/images/ugokeLogoBase64';

const esActivo = (valor) => valor === true || valor === 1 || valor === '1';

const normalizarPlan = (plan) => {
  if (!plan) return plan;

  return {
    ...plan,
    activo: esActivo(plan.activo),
    favorito: esActivo(plan.favorito),
  };
};

async function fetchJsonPlanPdf(planId) {
  const res = await fetch(`${API_URL}/planificaciones/${planId}/pdf`);

  if (!res.ok) {
    let mensaje = 'Error al obtener datos del PDF';
    try {
      const errorData = await res.json();
      mensaje = errorData?.details || errorData?.error || mensaje;
    } catch {
      // mantener mensaje por defecto
    }
    throw new Error(mensaje);
  }

  return res.json();
}

async function mapWithConcurrency(items, concurrency, mapper) {
  if (!Array.isArray(items) || items.length === 0) return [];

  const safeConcurrency = Math.max(1, Number(concurrency) || 1);
  const results = new Array(items.length);
  let nextIndex = 0;

  const worker = async () => {
    while (true) {
      const current = nextIndex;
      nextIndex += 1;
      if (current >= items.length) return;
      results[current] = await mapper(items[current], current);
    }
  };

  const workerCount = Math.min(safeConcurrency, items.length);
  await Promise.all(Array.from({ length: workerCount }, () => worker()));
  return results;
}

// Detecta el tipo real de imagen por sus bytes mágicos, sin confiar en el Content-Type
// del servidor (que puede venir vacío o, con el fallback SPA, como text/html).
function detectImageMime(bytes) {
  if (bytes.length >= 4 && bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) {
    return 'image/png'; // 89 50 4E 47 -> PNG
  }
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return 'image/jpeg'; // FF D8 FF -> JPEG
  }
  return null;
}

async function toDataUrlFromUrl(url) {
  if (!url) return null;

  const response = await fetch(url);
  if (!response.ok) return null;

  const buffer = await response.arrayBuffer();
  const bytes = new Uint8Array(buffer);

  // Verificar que la respuesta sea realmente una imagen. Si un candidato cae en el fallback
  // SPA y devuelve index.html (text/html con 200 OK), se descarta y se prueba el siguiente,
  // en lugar de "envenenar" el logo con contenido que no es una imagen.
  const mime = detectImageMime(bytes);
  if (!mime) return null;

  // Reconstruir el blob con el MIME correcto detectado. @react-pdf/renderer solo dibuja la
  // imagen si el data URL declara un tipo de imagen válido (image/png | image/jpeg); con
  // cualquier otro MIME la descarta en silencio y el logo queda en blanco.
  const blob = new Blob([buffer], { type: mime });

  return await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error || new Error('No se pudo leer el logo'));
    reader.readAsDataURL(blob);
  });
}

async function generarQrDataUrl(videoUrl) {
  if (!videoUrl) return null;

  try {
    return await QRCode.toDataURL(videoUrl, {
      width: 96,
      margin: 1,
      errorCorrectionLevel: 'M',
      color: {
        dark: '#000000',
        light: '#FFFFFF',
      },
    });
  } catch {
    return null;
  }
}

async function prepararPlanParaPdf(plan) {
  const ejercicios = Array.isArray(plan?.ejercicios) ? plan.ejercicios : [];
  const qrConcurrencyEnv = Number(import.meta.env.VITE_PDF_QR_CONCURRENCY || 4);
  const qrConcurrency = Number.isFinite(qrConcurrencyEnv) && qrConcurrencyEnv > 0 ? qrConcurrencyEnv : 4;

  // Logo embebido en base64: es la fuente principal y GARANTIZADA del logo, porque no
  // depende de la red. Descargarlo por fetch fallaba según el entorno (el fallback del SPA
  // devuelve index.html con 200 OK, MIME incorrecto, rutas base, CORS), y @react-pdf solo
  // dibuja la imagen si el data URL declara un tipo de imagen válido.
  let logoDataUrl = ugokeLogoBase64 || null;

  // Respaldo: si por algún motivo no hubiera logo embebido, intentar cargarlo de los assets.
  if (!logoDataUrl) {
    const backendOrigin = (() => {
      try {
        return new URL(API_URL, window.location.href).origin;
      } catch {
        return window.location.origin;
      }
    })();

    const logoCandidates = [
      logoUgoke,                               // Import directo de Vite en assets
      '/UgokeSinFondo.png',                    // Carpeta /public del Frontend
      '/Ugoke.png',                            // Respaldo secundario en /public Frontend
      `${backendOrigin}/UgokeSinFondo.png`,   // Servidor Backend
    ];

    for (const logoUrl of logoCandidates) {
      if (!logoUrl) continue;
      logoDataUrl = await toDataUrlFromUrl(logoUrl).catch(() => null);
      if (logoDataUrl) break; // Si logró convertirlo a Base64, frena la búsqueda
    }
  }

  const ejerciciosConQr = await mapWithConcurrency(ejercicios, qrConcurrency, async (ejercicio) => ({
    ...ejercicio,
    qrDataUrl: ejercicio?.videoUrl ? await generarQrDataUrl(ejercicio.videoUrl) : null,
  }));

  return {
    ...plan,
    logoDataUrl, // Pasa la imagen lista en Base64 al componente PlanPdfDocument
    ejercicios: ejerciciosConQr,
  };
}

async function generarPdfDesdePlan(plan) {
  const document = React.createElement(PlanPdfDocument, { plan });
  return pdf(document).toBlob();
}

// Arma el error de un fetch que el servidor SI contesto.
//
// Hace dos cosas que antes no se hacian y por separado no alcanzan:
//
//   1. Lee el cuerpo. El backend manda {error: "..."} con el motivo real; las
//      funciones de abajo lo descartaban y lanzaban un texto fijo, asi que
//      "El plan debe tener al menos un ejercicio." nunca llegaba a la pantalla.
//   2. Copia el status al error. Sin el, extractErrorInfo no encuentra ni
//      `.response` (eso lo pone axios, no fetch) ni `.status`, da el error por
//      corte de red, y la pantalla dice "verifica tu conexion a internet"
//      sobre un 400 perfectamente respondido.
async function errorDeRespuesta(res, mensajePorDefecto) {
  const cuerpo = await res.json().catch(() => null);
  const error = new Error(cuerpo?.error || cuerpo?.message || mensajePorDefecto);
  error.status = res.status;
  return error;
}

// GET: listar planes de rehabilitación
export async function getPlanes() {
  const res = await fetch(`${API_URL}/planificaciones`);
  if (!res.ok) throw await errorDeRespuesta(res, "Error al obtener planes de rehabilitación");
  const data = await res.json();
  const planes = Array.isArray(data) ? data : (data?.rows ?? []);
  return planes.map(normalizarPlan);
}

// GET: detalle de un plan
export async function getPlanDetalle(id) {
  const res = await fetch(`${API_URL}/planificaciones/${id}`);
  if (!res.ok) throw await errorDeRespuesta(res, "Error al obtener detalle del plan");
  return normalizarPlan(await res.json());
}

// POST: crear nuevo plan
export async function crearPlan(data) {
  const res = await fetch(`${API_URL}/planificaciones`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw await errorDeRespuesta(res, "Error al crear plan");
  return res.json();
}

// PUT: actualizar plan existente
export async function actualizarPlan(id, data) {
  const res = await fetch(`${API_URL}/planificaciones/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw await errorDeRespuesta(res, "Error al actualizar plan");
  return res.json();
}

// GET: obtener planes de un paciente específico
export async function getPlanesPorPaciente(pacienteId) {
  const res = await fetch(`${API_URL}/planificaciones/paciente/${pacienteId}`);
  if (!res.ok) throw await errorDeRespuesta(res, "Error al obtener planes del paciente");
  const data = await res.json();
  return Array.isArray(data) ? data.map(normalizarPlan) : [];
}

// GET: obtener el plan activo de un paciente
export async function getPlanActualPorPaciente(pacienteId) {
  const res = await fetch(`${API_URL}/planificaciones/paciente/${pacienteId}/actual`);
  if (!res.ok) throw await errorDeRespuesta(res, "Error al obtener plan activo del paciente");
  return normalizarPlan(await res.json());
}

// PATCH: actualizar solo el estado favorito de un plan
export async function actualizarFavorito(id, favorito) {
  const res = await fetch(`${API_URL}/planificaciones/${id}/favorito`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ favorito }),
  });
  if (!res.ok) throw await errorDeRespuesta(res, "Error al actualizar favorito");
  return normalizarPlan(await res.json());
}

// PATCH: activar un plan (desactiva los demás del mismo paciente)
export async function activarPlan(id) {
  const res = await fetch(`${API_URL}/planificaciones/${id}/activar`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
  });
  if (!res.ok) throw await errorDeRespuesta(res, "Error al activar plan");
  return normalizarPlan(await res.json());
}

// GET: descargar PDF del plan
export async function descargarPlanPDF(planId, nombrePlan) {
  try {
    const datosPlan = await fetchJsonPlanPdf(planId);
    const planParaPdf = await prepararPlanParaPdf(datosPlan);
    const blob = await generarPdfDesdePlan(planParaPdf);
    
    // Crear un link temporal para descargar
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `plan_${nombrePlan.replace(/\s+/g, '_')}.pdf`;
    
    // Simular click y limpiar
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
    
    return true;
  } catch (error) {
    console.error("Error al descargar PDF:", error);
    throw error;
  }
}
