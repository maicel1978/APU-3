/**
 * error-handler.js
 * Manejo avanzado y amigable de errores para APU-03
 */

export const ERROR_MESSAGES = {
  ERR_NO_FILES: {
    title: "No se seleccionaron archivos",
    message: "No se detectó ningún archivo.",
    suggestion: "Arrastra los archivos exportados por APU-02 (el JSON de la transcripción)."
  },
  ERR_MISSING_TRANSCRIPT_JSON: {
    title: "No se detectó ningún archivo JSON",
    message: "La aplicación no encontró ningún archivo que termine en .json.",
    suggestion: `Problemas comunes:
• ¿Estás arrastrando el archivo correcto de APU-02?
• ¿El archivo tiene extensión .json al final?
• ¿El nombre del archivo termina en .json?
• Prueba seleccionar el archivo manualmente con el botón "Seleccionar archivos"`
  },
  ERR_INVALID_SCHEMA: {
    title: "Archivo JSON inválido",
    message: "El archivo JSON no tiene la estructura esperada de APU-02.",
    suggestion: `Problemas comunes:
• ¿El archivo realmente fue generado por APU-02?
• ¿El JSON contiene la clave "segments"?
• ¿El archivo está corrupto o incompleto?
• ¿Usaste una versión muy antigua de APU-02?`
  },
  ERR_MULTIPLE_SESSIONS: {
    title: "Múltiples sesiones detectadas",
    message: "Solo se permite cargar una sesión a la vez.",
    suggestion: "Selecciona solo los archivos de una única transcripción de APU-02."
  },
  ERR_FILE_TOO_LARGE: {
    title: "Archivos demasiado grandes",
    message: "El tamaño total excede el límite permitido (8 MB).",
    suggestion: "Divide la sesión o reduce el tamaño de los archivos antes de cargarlos."
  },
  ERR_UNSUPPORTED_VERSION: {
    title: "Versión no compatible",
    message: "El archivo tiene una versión de esquema no soportada.",
    suggestion: "Usa archivos generados por APU-02 (versión 1.0.0 o superior)."
  }
};

export function getFriendlyError(error) {
  const code = error.message || 'UNKNOWN_ERROR';
  
  if (ERROR_MESSAGES[code]) {
    return {
      code,
      ...ERROR_MESSAGES[code]
    };
  }

  return {
    code: 'UNKNOWN_ERROR',
    title: "Error inesperado",
    message: error.message || "Ocurrió un problema desconocido.",
    suggestion: "Revisa la consola del navegador para más detalles."
  };
}