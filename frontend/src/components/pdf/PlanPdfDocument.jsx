import React from 'react';
import { Document, Page, Text, View, Image, StyleSheet } from '@react-pdf/renderer';

const colors = {
  blue: '#0077B6',      // Azul Ugoke principal
  lightBlue: '#90E0EF', // Celeste Ugoke secundario
  dark: '#2D3748',      // Gris oscuro profesional para textos principales
  gray: '#718096',      // Gris medio para descripciones
  line: '#CBD5E0',      // Gris muy claro para bordes limpios (reemplaza las líneas negras gruesas)
  soft: '#F7FAFC',      // Fondo gris ultra-suave para alternancia y descripciones
  white: '#FFFFFF',
};

const styles = StyleSheet.create({
  page: {
    paddingTop: 18,
    paddingBottom: 28,
    paddingHorizontal: 16,
    fontFamily: 'Helvetica',
    fontSize: 8.5,
    color: colors.dark,
    backgroundColor: colors.white,
  },
  // Cabecera idéntica a la original de Puppeteer
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.blue, // Simula el color base del header
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 4,
    marginBottom: 8,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flexGrow: 1,
    flexBasis: 0,
  },
  logo: {
    width: 40,
    height: 40,
    marginRight: 10,
    backgroundColor: colors.white, // Cuadrado blanco: el logo es transparente y sobre el header azul no se vería
    borderRadius: 4,
    objectFit: 'contain',          // Mantener la proporción del logo dentro del cuadrado
    padding: 2,
  },
  titleBlock: {
    flexGrow: 1,
  },
  title: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.white,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  subtitle: {
    fontSize: 7.5,
    color: colors.lightBlue,
    marginTop: 1,
    fontWeight: 'medium',
  },
  headerRight: {
    alignItems: 'flex-end',
    flexBasis: 220,
  },
  patientChip: {
    fontSize: 9.5,
    fontWeight: 'bold',
    color: colors.white,
    paddingVertical: 3,
    paddingHorizontal: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
    borderRadius: 3,
    marginBottom: 4,
  },
  metaLine: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  metaText: {
    fontSize: 7.5,
    color: colors.lightBlue,
    marginLeft: 8,
  },
  // Bloque de descripción superior
  description: {
    backgroundColor: colors.soft,
    borderLeftWidth: 3,
    borderLeftColor: colors.blue,
    paddingVertical: 6,
    paddingHorizontal: 10,
    marginBottom: 8,
    borderRadius: 3,
  },
  descriptionLabel: {
    color: colors.blue,
    fontWeight: 'bold',
  },
  descriptionText: {
    color: colors.gray,
    fontSize: 7.8,
  },
  // Grilla/Tabla con bordes finos y limpios (estilo moderno en vez de bordes negros gruesos)
  table: {
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 4,
    overflow: 'hidden',
  },
  tableHeaderRow: {
    flexDirection: 'row',
    backgroundColor: '#EDF2F7', // Gris sutil para las cabeceras de columnas
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  tableHeaderCell: {
    borderRightWidth: 1,
    borderRightColor: colors.line,
    paddingVertical: 6,
    paddingHorizontal: 4,
    textAlign: 'center',
  },
  tableRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
    minHeight: 75,
  },
  tableCell: {
    borderRightWidth: 1,
    borderRightColor: colors.line,
    padding: 6,
    flexGrow: 1,
    flexBasis: 0,
    backgroundColor: colors.white,
  },
  // Diseño de la tarjeta de ejercicio interna
  exerciseBox: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  exerciseContent: {
    flexGrow: 1,
    flexBasis: 0,
    paddingRight: 6,
  },
  exerciseHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 3,
  },
  exerciseNum: {
    fontSize: 8,
    fontWeight: 'bold',
    color: colors.blue,
    borderWidth: 1,
    borderColor: colors.blue,
    borderRadius: 8, // Círculo perfecto
    width: 13,
    height: 13,
    textAlign: 'center',
    marginRight: 4,
    paddingTop: 0.5,
  },
  exerciseName: {
    fontSize: 8.5,
    fontWeight: 'bold',
    color: colors.dark,
    flex: 1,
  },
  exerciseDesc: {
    fontSize: 7,
    color: colors.gray,
    lineHeight: 1.25,
    marginBottom: 4,
  },
  // Parámetros estilizados en pequeñas pastillas
  paramsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 4,
  },
  paramItem: {
    fontSize: 6.5,
    marginRight: 3,
    marginBottom: 3,
    paddingVertical: 1.5,
    paddingHorizontal: 4,
    backgroundColor: '#E2E8F0',
    color: colors.dark,
    borderRadius: 2,
    fontWeight: 'medium',
  },
  paramLabel: {
    fontWeight: 'bold',
  },
  // Zona del cuerpo trabajada
  zonaText: {
    fontSize: 6.5,
    color: colors.blue,
    fontStyle: 'italic',
    marginBottom: 3,
  },
  // Caja de observaciones
  observacionesBox: {
    backgroundColor: '#EDF2F7',
    borderLeftWidth: 2,
    borderLeftColor: colors.gray,
    paddingVertical: 2.5,
    paddingHorizontal: 5,
    marginTop: 2,
  },
  observacionesText: {
    fontSize: 6.5,
    color: colors.dark,
    lineHeight: 1.2,
  },
  // Bloque del código QR estético
  qrBox: {
    width: 52,
    alignItems: 'center',
    justifyContent: 'flex-start',
    flexShrink: 0,
    marginLeft: 2,
  },
  qrImage: {
    width: 44,
    height: 44,
    padding: 1.5,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 3,
    backgroundColor: colors.white,
  },
  qrLabel: {
    fontSize: 6,
    fontWeight: 'bold',
    marginTop: 2,
    color: colors.blue,
    textTransform: 'uppercase',
    letterSpacing: 0.3,
  },
  emptyCell: {
    color: '#A0AEC0',
    fontStyle: 'italic',
    textAlign: 'center',
    marginTop: 18,
    fontSize: 8,
  },
  // Footer profesional con paginado e información
  footer: {
    position: 'absolute',
    bottom: 12,
    left: 16,
    right: 16,
    borderTopWidth: 1,
    borderTopColor: colors.line,
    paddingTop: 5,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  footerLeft: {
    fontSize: 7,
    color: colors.gray,
  },
  footerRight: {
    fontSize: 7,
    color: colors.gray,
  },
});

function obtenerNombrePaciente(plan) {
  const paciente = plan?.paciente || plan?.pacientes?.[0] || null;
  const nombreCompleto = [paciente?.nombre, paciente?.apellido].filter(Boolean).join(' ').trim();
  return nombreCompleto || 'Sin asignar';
}

function agruparEjerciciosPorDia(ejercicios) {
  return (Array.isArray(ejercicios) ? ejercicios : []).reduce((acc, ejercicio) => {
    const dia = String(Number(ejercicio?.dia) > 0 ? Number(ejercicio.dia) : 1);
    if (!acc[dia]) acc[dia] = [];
    acc[dia].push(ejercicio);
    return acc;
  }, {});
}

export default function PlanPdfDocument({ plan }) {
  const ejercicios = Array.isArray(plan?.ejercicios) ? plan.ejercicios : [];
  const ejerciciosPorDia = agruparEjerciciosPorDia(ejercicios);
  const diasOrdenados = Object.keys(ejerciciosPorDia).sort((a, b) => Number(a) - Number(b));
  const diasParaRender = diasOrdenados.length > 0 ? diasOrdenados : ['1'];
  const maxEjercicios = Math.max(1, ...diasParaRender.map((dia) => (ejerciciosPorDia[dia] || []).length));
  
  // Distribuir equitativamente las columnas según la cantidad de días del plan
  const anchoColumna = `${100 / diasParaRender.length}%`;
  const nombrePaciente = obtenerNombrePaciente(plan);
  const fechaGeneracion = plan?.fechaCreacion
    ? new Date(plan.fechaCreacion).toLocaleDateString('es-ES')
    : new Date().toLocaleDateString('es-ES');

  return (
    <Document
      title={`Plan de Rehabilitación - ${plan?.nombre || 'Ugoke'}`}
      author="Ugoke"
      subject={plan?.descripcion || 'Plan de rehabilitación'}
      language="es-ES"
    >
      <Page size="A4" orientation="landscape" style={styles.page} wrap>
        {/* Cabecera Principal */}
        <View fixed style={styles.header}>
          <View style={styles.headerLeft}>
            {plan?.logoDataUrl ? <Image src={plan.logoDataUrl} style={styles.logo} /> : null}
            <View style={styles.titleBlock}>
              <Text style={styles.title}>Plan: {plan?.nombre || 'Sin nombre'}</Text>
              <Text style={styles.subtitle}>Sistema de Gestión de Rehabilitación</Text>
            </View>
          </View>

          <View style={styles.headerRight}>
            <Text style={styles.patientChip}>Paciente: {nombrePaciente}</Text>
            <View style={styles.metaLine}>
              <Text style={styles.metaText}>Duración: {plan?.dias || 1} {(plan?.dias || 1) === 1 ? 'día' : 'días'}</Text>
              <Text style={styles.metaText}>Ejercicios: {ejercicios.length}</Text>
              <Text style={styles.metaText}>Fecha: {fechaGeneracion}</Text>
            </View>
          </View>
        </View>

        {/* Descripción del plan */}
        {plan?.descripcion ? (
          <View style={styles.description}>
            <Text style={styles.descriptionText}>
              <Text style={styles.descriptionLabel}>Descripción: </Text>
              {plan.descripcion}
            </Text>
          </View>
        ) : null}

        {/* Grilla principal del plan */}
        <View style={styles.table}>
          {/* Fila de cabeceras (se repite en cada página con fixed) */}
          <View style={styles.tableHeaderRow} fixed>
            {diasParaRender.map((dia) => (
              <View key={`header-${dia}`} style={[styles.tableHeaderCell, { width: anchoColumna }]}>
                <Text style={{ fontSize: 9.5, fontWeight: 'bold', color: colors.dark }}>DÍA {dia}</Text>
                <Text style={{ fontSize: 6.8, marginTop: 1, color: colors.gray }}>
                  {(ejerciciosPorDia[dia] || []).length} {(ejerciciosPorDia[dia] || []).length === 1 ? 'ejercicio' : 'ejercicios'}
                </Text>
              </View>
            ))}
          </View>

          {/* Celdas de ejercicios */}
          {Array.from({ length: maxEjercicios }, (_, rowIndex) => (
            <View key={`row-${rowIndex}`} style={styles.tableRow} wrap={false}>
              {diasParaRender.map((dia) => {
                const ejercicio = (ejerciciosPorDia[dia] || [])[rowIndex];

                return (
                  <View key={`${dia}-${rowIndex}`} style={[styles.tableCell, { width: anchoColumna }]}>
                    {ejercicio ? (
                      <View style={styles.exerciseBox}>
                        <View style={styles.exerciseContent}>
                          {/* Título del ejercicio con número encerrado */}
                          <View style={styles.exerciseHeader}>
                            <Text style={styles.exerciseNum}>{rowIndex + 1}</Text>
                            <Text style={styles.exerciseName} numberOfLines={2}>
                              {ejercicio.nombre || 'Sin nombre'}
                            </Text>
                          </View>

                          {/* Descripción técnica */}
                          {ejercicio.descripcion ? (
                            <Text style={styles.exerciseDesc} numberOfLines={3}>
                              {ejercicio.descripcion}
                            </Text>
                          ) : null}

                          {/* Pastillas de parámetros */}
                          <View style={styles.paramsRow}>
                            {ejercicio.series ? (
                              <Text style={styles.paramItem}>
                                <Text style={styles.paramLabel}>Serie: </Text>{ejercicio.series}
                              </Text>
                            ) : null}
                            {ejercicio.repeticiones ? (
                              <Text style={styles.paramItem}>
                                <Text style={styles.paramLabel}>Repetición: </Text>{ejercicio.repeticiones}
                              </Text>
                            ) : null}
                            {ejercicio.tiempoRepeticiones ? (
                              <Text style={styles.paramItem}>
                                <Text style={styles.paramLabel}>Tiempo: </Text>{ejercicio.tiempoRepeticiones}s
                              </Text>
                            ) : null}
                            {ejercicio.porcentajePeso ? (
                              <Text style={styles.paramItem}>
                                <Text style={styles.paramLabel}>Peso: </Text>{ejercicio.porcentajePeso}%
                              </Text>
                            ) : null}
                          </View>

                          {/* Zona de aplicación */}
                          {ejercicio.zona?.nombre ? (
                            <Text style={styles.zonaText}>Zona: {ejercicio.zona.nombre}</Text>
                          ) : null}

                          {/* Observaciones destacadas */}
                          {ejercicio.observaciones ? (
                            <View style={styles.observacionesBox}>
                              <Text style={styles.observacionesText} numberOfLines={3}>
                                {ejercicio.observaciones}
                              </Text>
                            </View>
                          ) : null}
                        </View>

                        {/* Código QR limpio y con etiqueta */}
                        <View style={styles.qrBox}>
                          {ejercicio.qrDataUrl ? (
                            <>
                              <Image src={ejercicio.qrDataUrl} style={styles.qrImage} />
                              <Text style={styles.qrLabel}>Video</Text>
                            </>
                          ) : (
                            <Text style={[styles.qrLabel, { color: '#CBD5E0' }]}>Sin video</Text>
                          )}
                        </View>
                      </View>
                    ) : (
                      <Text style={styles.emptyCell}>-</Text>
                    )}
                  </View>
                );
              })}
            </View>
          ))}
        </View>

        {/* Footer Profesional */}
        <View fixed style={styles.footer}>
          <Text style={styles.footerLeft}>UGOKE - Sistema de Gestión de Rehabilitación</Text>
          <Text
            style={styles.footerRight}
            render={({ pageNumber, totalPages }) => `Página ${pageNumber} de ${totalPages}`}
          />
        </View>
      </Page>
    </Document>
  );
}