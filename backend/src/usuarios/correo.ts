// El llamador normaliza el correo antes de validar o genera un identificador interno.
export function correoValido(correo: string): boolean {
  if (correo.length > 150 || /\s/.test(correo)) return false;

  const arroba = correo.indexOf('@');
  if (arroba < 1 || arroba !== correo.lastIndexOf('@')) return false;

  // Debe existir un punto con al menos un carácter de dominio a cada lado.
  const punto = correo.indexOf('.', arroba + 2);
  return punto !== -1 && punto < correo.length - 1;
}
