/**
 * Script de verificación de configuración del botón de ayuda
 * 
 * Este script verifica que las variables de entorno estén correctamente configuradas
 * para el botón flotante de ayuda (manual de usuario).
 * 
 * Uso:
 *   En el navegador, abre la consola y ejecuta:
 *   - import.meta.env.VITE_MANUAL_PROFESIONAL
 *   - import.meta.env.VITE_MANUAL_PACIENTE
 * 
 * Ambas deben retornar las URLs de YouTube correctas.
 */

// Configuración esperada
const CONFIG_ESPERADA = {
  VITE_MANUAL_PROFESIONAL: 'https://youtu.be/hA4Nz90ryx4',
  VITE_MANUAL_PACIENTE: 'https://youtu.be/cMydJc0Qtkc'
};

/**
 * Verifica la configuración de las variables de entorno
 */
function verificarConfiguracion() {
  console.log('🔍 Verificando configuración del botón de ayuda...\n');
  
  const manualProfesional = import.meta.env.VITE_MANUAL_PROFESIONAL;
  const manualPaciente = import.meta.env.VITE_MANUAL_PACIENTE;
  
  let errores = 0;
  
  // Verificar manual profesional
  if (!manualProfesional) {
    console.error('❌ VITE_MANUAL_PROFESIONAL no está definida');
    errores++;
  } else if (manualProfesional !== CONFIG_ESPERADA.VITE_MANUAL_PROFESIONAL) {
    console.warn('⚠️  VITE_MANUAL_PROFESIONAL tiene un valor diferente al esperado');
    console.log(`   Esperado: ${CONFIG_ESPERADA.VITE_MANUAL_PROFESIONAL}`);
    console.log(`   Actual: ${manualProfesional}`);
  } else {
    console.log('✅ VITE_MANUAL_PROFESIONAL configurada correctamente');
  }
  
  // Verificar manual paciente
  if (!manualPaciente) {
    console.error('❌ VITE_MANUAL_PACIENTE no está definida');
    errores++;
  } else if (manualPaciente !== CONFIG_ESPERADA.VITE_MANUAL_PACIENTE) {
    console.warn('⚠️  VITE_MANUAL_PACIENTE tiene un valor diferente al esperado');
    console.log(`   Esperado: ${CONFIG_ESPERADA.VITE_MANUAL_PACIENTE}`);
    console.log(`   Actual: ${manualPaciente}`);
  } else {
    console.log('✅ VITE_MANUAL_PACIENTE configurada correctamente');
  }
  
  console.log('\n' + '='.repeat(50));
  
  if (errores === 0) {
    console.log('✅ Configuración válida - El botón de ayuda funcionará correctamente');
  } else {
    console.error(`❌ Se encontraron ${errores} error(es) en la configuración`);
    console.log('\nSolución:');
    console.log('1. Verifica que el archivo frontend/.env existe');
    console.log('2. Asegúrate de que contenga las variables VITE_MANUAL_*');
    console.log('3. Reinicia el servidor de desarrollo (npm run dev)');
  }
  
  console.log('='.repeat(50));
  
  return errores === 0;
}

// Exportar para uso en desarrollo
export { verificarConfiguracion, CONFIG_ESPERADA };
