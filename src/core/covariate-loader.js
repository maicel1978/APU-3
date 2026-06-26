/**
 * covariate-loader.js
 * Carga y validación de archivo maestro de variables (Clinical VarOps style)
 * 
 * Esta funcionalidad es completamente opcional.
 * Solo se activa cuando el usuario carga explícitamente un archivo maestro.
 */

export const COVARIATE_LOADER_ERRORS = {
  INVALID_FILE: 'ERR_INVALID_MASTER_FILE',
  INVALID_STRUCTURE: 'ERR_INVALID_MASTER_STRUCTURE',
  NO_VARIABLES: 'ERR_NO_VARIABLES_FOUND'
};

export async function loadMasterVariablesFile(file) {
  if (!file || !file.name.toLowerCase().endsWith('.json')) {
    throw new Error(COVARIATE_LOADER_ERRORS.INVALID_FILE);
  }

  try {
    const text = await file.text();
    const data = JSON.parse(text);

    // Validación básica de estructura
    if (!data || typeof data !== 'object') {
      throw new Error(COVARIATE_LOADER_ERRORS.INVALID_STRUCTURE);
    }

    // Aceptamos tanto { variables: [...] } como array directo
    let variables = [];

    if (Array.isArray(data)) {
      variables = data;
    } else if (Array.isArray(data.variables)) {
      variables = data.variables;
    } else {
      throw new Error(COVARIATE_LOADER_ERRORS.INVALID_STRUCTURE);
    }

    if (variables.length === 0) {
      throw new Error(COVARIATE_LOADER_ERRORS.NO_VARIABLES);
    }

    // Normalizamos las variables mínimas requeridas
    const normalized = variables.map(v => ({
      name: v.name || v.id,
      type: v.type || 'text',
      label: v.metadata?.question || v.description || v.name,
      categories: v.metadata?.categories || null,
      unit: v.metadata?.unit || null
    })).filter(v => v.name);

    return {
      success: true,
      variables: normalized,
      originalData: data
    };

  } catch (error) {
    if (error.message.includes('JSON')) {
      throw new Error(COVARIATE_LOADER_ERRORS.INVALID_STRUCTURE);
    }
    throw error;
  }
}