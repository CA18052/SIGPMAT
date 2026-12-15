// Defensa adicional para la demo. No sustituye la clasificación de datos.
const patrones = [
  /\+503[ .-]?\d{4}[ .-]?\d{4}\b/,
  /\b(?:tel[eé]fono|celular|tel)\s*[:=]?\s*\d{4}[ .-]?\d{4}\b/i,
  /\bdui\s*[:=]?\s*\d{8}[ -]?\d\b/i,
  /\b\d{8}-\d\b/,
  /\b\d{4}-\d{4}\b/,
  /[\w.+-]{1,64}@[\w.-]{1,253}\.[a-zA-Z]{2,}/,
  /(?:sk-|gsk_|github_pat_|ghp_)[a-zA-Z0-9_-]{15,}/,
  /postgres(?:ql)?:\/\//i,
  /\bBearer\s+[a-zA-Z0-9._~-]{12,}/i,
  /\beyJ[a-zA-Z0-9_-]+\.[a-zA-Z0-9_-]+\.[a-zA-Z0-9_-]+/,
  /\b(?:password|pgpassword|contrase[nñ]a|(?:groq_|openai_)?api[_ -]?key|jwt_secret|access_token|refresh_token)["']?\s*[:=]\s*\S+/i
];

export function datosSensibles(texto: string): boolean {
  // Normalizar solo para clasificar. El texto permitido se conserva intacto.
  const normalizado = texto.normalize('NFKC').replace(/[\u200B-\u200D\uFEFF]/g, '');
  return patrones.some(patron => patron.test(normalizado));
}

function claveCampo(campo: string): string {
  return campo.normalize('NFKD').toLowerCase().replace(/[^a-z0-9]/g, '');
}

const reservados = new Set([
  'dui', 'documento_identidad', 'numero_documento', 'telefono', 'telefono_emergencia',
  'correo', 'correo_contacto', 'correo_institucional', 'email', 'direccion', 'fecha_nacimiento',
  'numero_registro_profesional', 'foto_url', 'foto', 'foto_data_url', 'foto_bytes', 'foto_base64',
  'contrasena', 'contrasena_hash', 'contrasena_actual', 'contrasena_temporal', 'nueva_contrasena',
  'password', 'clave', 'token_hash', 'confirmacion', 'x_sigpmat_confirmacion',
  'token', 'access_token', 'refresh_token', 'ticket', 'authorization', 'api_key',
  'pgpassword', 'jwt_secret', 'groq_api_key', 'openai_api_key', 'database_url'
].map(claveCampo));

// El resultado puede incluir filas anidadas o textos procedentes de la base.
export function salidaParaModelo(resultado: unknown): string {
  const json = JSON.stringify(resultado, (campo, valor: unknown) => {
    if (reservados.has(claveCampo(campo))) return undefined;
    if (typeof valor === 'string' && datosSensibles(valor)) return '[dato omitido]';
    return valor;
  });
  if (json === undefined) return 'null';
  if (json.length > 11000) {
    return JSON.stringify({ error: 'Demasiados datos. Acota la consulta antes de reintentar.' });
  }
  return json;
}
