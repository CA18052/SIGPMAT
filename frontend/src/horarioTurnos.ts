// La instalación actual programa turnos en El Salvador (UTC−06:00).
// datetime-local no incluye zona. Evitar que el navegador elija la del equipo.
const zona = 'America/El_Salvador';
const formato = new Intl.DateTimeFormat('es-SV', {
  timeZone: zona, day: '2-digit', month: 'short', year: 'numeric',
  hour: '2-digit', minute: '2-digit', hour12: true
});
const campos = new Intl.DateTimeFormat('en-US', {
  timeZone: zona, year: 'numeric', month: '2-digit', day: '2-digit',
  hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
});

export const textoFecha = (fecha: string) => formato.format(new Date(fecha));

export function localFecha(fecha: Date) {
  const { year, month, day, hour, minute } = Object.fromEntries(
    campos.formatToParts(fecha).map(p => [p.type, p.value])
  );
  // Al editar, conservar segundos o milisegundos ya guardados por la API.
  const segundos = fecha.toISOString().slice(16, -1).replace(/\.000$/, '').replace(/^:00$/, '');
  return year + '-' + month + '-' + day + 'T' + hour + ':' + minute + segundos;
}

export function instanteTurno(valor: string) {
  return new Date(valor + '-06:00');
}

export function horarioInicial(ahora = new Date()) {
  const hoy = localFecha(ahora).slice(0, 10);
  const fecha = new Date(hoy + 'T00:00:00Z');
  fecha.setUTCDate(fecha.getUTCDate() + 1);
  const manana = fecha.toISOString().slice(0, 10);
  return { inicio_at: manana + 'T08:00', fin_at: manana + 'T16:00' };
}
