// Defensa adicional para la demo. No sustituye la clasificación de datos.
const patrones = [
  /\b\d{8}-\d\b/,
  /\b\d{4}-\d{4}\b/,
  /[\w.+-]{1,64}@[\w.-]{1,253}\.[a-zA-Z]{2,}/,
  /(?:sk-|gsk_|github_pat_|ghp_)[a-zA-Z0-9_-]{15,}/,
  /postgres(?:ql)?:\/\//i,
  /\bBearer\s+[a-zA-Z0-9._~-]{12,}/i,
  /\beyJ[a-zA-Z0-9_-]+\.[a-zA-Z0-9_-]+\.[a-zA-Z0-9_-]+/,
  /\b(?:password|contrase[nñ]a|api[_ -]?key|jwt_secret)\s*[:=]\s*\S+/i
];

export function datosSensibles(texto: string): boolean {
  return patrones.some(patron => patron.test(texto));
}

const reservados = new Set([
  'dui', 'documento_identidad', 'numero_documento', 'telefono', 'telefono_emergencia',
  'correo', 'correo_institucional', 'email', 'direccion', 'fecha_nacimiento',
  'foto_url', 'foto', 'contrasena', 'contrasena_hash', 'password', 'clave',
  'token', 'access_token', 'refresh_token', 'ticket', 'authorization', 'api_key'
]);

// El resultado puede incluir filas anidadas o textos procedentes de la base.
export function salidaParaModelo(resultado: unknown): string {
  const json = JSON.stringify(resultado, (campo, valor: unknown) => {
    if (reservados.has(campo.toLowerCase())) return undefined;
    if (typeof valor === 'string' && datosSensibles(valor)) return '[dato omitido]';
    return valor;
  });
  if (json === undefined) return 'null';
  if (json.length > 11000) {
    return JSON.stringify({ error: 'Demasiados datos. Acota la consulta antes de reintentar.' });
  }
  return json;
}
