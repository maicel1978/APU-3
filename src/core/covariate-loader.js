/**
 * covariate-loader.js
 * Carga y validación de archivo maestro de variables (Clinical VarOps style)
 *
 * Esta funcionalidad es completamente opcional.
 * Solo se activa cuando el usuario carga explícitamente un archivo maestro.
 */

export const COVARIATE_LOADER_ERRORS = {
  INVALID_FILE: 'ERR_INVALID_MASTER_FILE',
  INVALID_JSON: 'ERR_INVALID_MASTER_JSON',
  INVALID_STRUCTURE: 'ERR_INVALID_MASTER_STRUCTURE',
  NO_VARIABLES: 'ERR_NO_VARIABLES_FOUND',
  INVALID_VARIABLE: 'ERR_INVALID_MASTER_VARIABLE',
  DUPLICATE_VARIABLE: 'ERR_DUPLICATE_MASTER_VARIABLE'
};

const CLINICAL_VAROPS_TYPES = Object.freeze([
  'Nominal Dicotómica',
  'Nominal Politómica',
  'Ordinal',
  'Cuantitativa Discreta',
  'Cuantitativa Continua'
]);

const SNAKE_CASE_RE = /^[a-z][a-z0-9]*(?:_[a-z0-9]+)*$/;

function isAllowedMasterFile(file) {
  const name = file?.name?.toLowerCase() || '';
  return name.endsWith('.json') || name.endsWith('.clinical');
}

function isQuantitativeType(type) {
  return String(type || '').toLowerCase().includes('cuantitativa');
}

function isQualitativeType(type) {
  return !isQuantitativeType(type);
}

function fail(code, detail = '') {
  const message = detail ? `${code}: ${detail}` : code;
  throw new Error(message);
}

function normalizeRange(range, variableName) {
  if (!range || typeof range !== 'object') {
    return { min: '', max: '' };
  }

  const min = range.min ?? '';
  const max = range.max ?? '';

  if (min !== '' && Number.isNaN(Number(min))) {
    fail(COVARIATE_LOADER_ERRORS.INVALID_VARIABLE, `${variableName}: metadata.range.min debe ser numérico`);
  }

  if (max !== '' && Number.isNaN(Number(max))) {
    fail(COVARIATE_LOADER_ERRORS.INVALID_VARIABLE, `${variableName}: metadata.range.max debe ser numérico`);
  }

  if (min !== '' && max !== '' && Number(min) > Number(max)) {
    fail(COVARIATE_LOADER_ERRORS.INVALID_VARIABLE, `${variableName}: metadata.range.min no puede ser mayor que max`);
  }

  return { min, max };
}

function normalizeCategories(categories, variableName) {
  if (categories == null) return [];

  if (!Array.isArray(categories)) {
    fail(COVARIATE_LOADER_ERRORS.INVALID_VARIABLE, `${variableName}: metadata.categories debe ser un array`);
  }

  const seenLabels = new Set();

  return categories.map((cat, index) => {
    if (!cat || typeof cat !== 'object') {
      fail(COVARIATE_LOADER_ERRORS.INVALID_VARIABLE, `${variableName}: categoría ${index + 1} inválida`);
    }

    const label = String(cat.label || '').trim();
    if (!label) {
      fail(COVARIATE_LOADER_ERRORS.INVALID_VARIABLE, `${variableName}: cada categoría requiere label`);
    }

    const labelKey = label.toLowerCase();
    if (seenLabels.has(labelKey)) {
      fail(COVARIATE_LOADER_ERRORS.INVALID_VARIABLE, `${variableName}: categoría duplicada "${label}"`);
    }
    seenLabels.add(labelKey);

    if (cat.synonyms != null && !Array.isArray(cat.synonyms)) {
      fail(COVARIATE_LOADER_ERRORS.INVALID_VARIABLE, `${variableName}: synonyms debe ser un array`);
    }

    return {
      label,
      synonyms: (cat.synonyms || []).map(s => String(s).trim()).filter(Boolean)
    };
  });
}

function validateProject(project) {
  if (!project || typeof project !== 'object' || Array.isArray(project)) {
    fail(COVARIATE_LOADER_ERRORS.INVALID_STRUCTURE, 'Clinical VarOps requiere nodo raíz project');
  }

  return {
    name: String(project.name || '').trim(),
    specialty: String(project.specialty || '').trim(),
    date: String(project.date || '').trim()
  };
}

export function validateAndNormalizeClinicalVarOps(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    fail(COVARIATE_LOADER_ERRORS.INVALID_STRUCTURE, 'La raíz debe ser un objeto Clinical VarOps');
  }

  const project = validateProject(data.project);

  if (!Array.isArray(data.variables)) {
    fail(COVARIATE_LOADER_ERRORS.INVALID_STRUCTURE, 'Clinical VarOps requiere variables[]');
  }

  if (data.variables.length === 0) {
    fail(COVARIATE_LOADER_ERRORS.NO_VARIABLES);
  }

  const seenNames = new Set();

  const variables = data.variables.map((variable, index) => {
    if (!variable || typeof variable !== 'object') {
      fail(COVARIATE_LOADER_ERRORS.INVALID_VARIABLE, `Variable ${index + 1} inválida`);
    }

    const name = String(variable.name || '').trim();
    if (!name || !SNAKE_CASE_RE.test(name)) {
      fail(COVARIATE_LOADER_ERRORS.INVALID_VARIABLE, `Variable ${index + 1}: name debe estar en snake_case`);
    }

    if (seenNames.has(name)) {
      fail(COVARIATE_LOADER_ERRORS.DUPLICATE_VARIABLE, name);
    }
    seenNames.add(name);

    const type = String(variable.type || '').trim();
    if (!CLINICAL_VAROPS_TYPES.includes(type)) {
      fail(COVARIATE_LOADER_ERRORS.INVALID_VARIABLE, `${name}: type no es Clinical VarOps válido`);
    }

    const description = String(variable.description || '').trim();
    if (description.length < 3) {
      fail(COVARIATE_LOADER_ERRORS.INVALID_VARIABLE, `${name}: description es obligatoria`);
    }

    const metadata = variable.metadata;
    if (!metadata || typeof metadata !== 'object' || Array.isArray(metadata)) {
      fail(COVARIATE_LOADER_ERRORS.INVALID_VARIABLE, `${name}: metadata es obligatorio`);
    }

    const question = String(metadata.question || '').trim();
    const unit = String(metadata.unit || '').trim();
    const range = normalizeRange(metadata.range, name);
    const categories = normalizeCategories(metadata.categories, name);

    if (isQuantitativeType(type)) {
      if (range.min === '' || range.max === '') {
        fail(COVARIATE_LOADER_ERRORS.INVALID_VARIABLE, `${name}: variables cuantitativas requieren range.min y range.max`);
      }
    }

    if (isQualitativeType(type) && categories.length === 0) {
      fail(COVARIATE_LOADER_ERRORS.INVALID_VARIABLE, `${name}: variables cualitativas requieren categories[]`);
    }

    return {
      name,
      type,
      description,
      label: question || description || name,
      categories,
      unit,
      range,
      metadata: {
        question,
        unit,
        range,
        categories
      }
    };
  });

  return {
    project,
    variables
  };
}

export async function loadMasterVariablesFile(file) {
  if (!file || !isAllowedMasterFile(file)) {
    fail(COVARIATE_LOADER_ERRORS.INVALID_FILE);
  }

  let data;

  try {
    const text = await file.text();
    data = JSON.parse(text);
  } catch (error) {
    fail(COVARIATE_LOADER_ERRORS.INVALID_JSON);
  }

  const normalized = validateAndNormalizeClinicalVarOps(data);

  return {
    success: true,
    project: normalized.project,
    variables: normalized.variables,
    originalData: data,
    schema: 'Clinical VarOps',
    acceptedTypes: CLINICAL_VAROPS_TYPES
  };
}
