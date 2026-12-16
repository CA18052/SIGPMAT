import type { Pool } from 'pg';

export async function comprobarRol(pool: Pick<Pool, 'query'>) {
  try {
    const { rows } = await pool.query<{ coincide: boolean }>(
      "SELECT current_user = 'sigpmat_app' AND session_user = 'sigpmat_app' AS coincide"
    );
    const valor = rows[0]?.coincide;
    if (valor === true) return 'coincide';
    if (valor === false) return 'distinto';
  } catch {
    // Los errores del controlador pueden incluir detalles de la conexión.
  }
  return 'indeterminado';
}
