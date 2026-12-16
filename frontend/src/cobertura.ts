type Area={
  id_departamento:string;departamento:string;turnos:number;abiertos:number;
  cancelados:number;cupos:number;cubiertos:number;faltantes:number
};
type Totales=Omit<Area,'id_departamento'|'departamento'>;
export type Reporte={
  desde:string;hasta:string;totales:Totales;departamentos:Area[];
  porcentaje:number;nota:string
};
export function porcentaje(a:Area){return a.cupos>0?Math.round(a.cubiertos*100/a.cupos):0;}

function celdaCsv(v:unknown){
  let s=String(v??'');
  // Anteponer un apóstrofo a posibles fórmulas, incluso tras espacios.
  if (/^[\s]*[=+\-@]/.test(s))s="'"+s;
  return '"'+s.replace(/"/g,'""')+'"';
}
export function generarCsv(reporte: Reporte): string {
  const filas=[
    ['Departamento','Turnos registrados','Abiertos','Cancelados',
      'Cupos requeridos','Personal asignado','Cupos sin cubrir','Cobertura (%)'],
    ...reporte.departamentos.map(a=>[
      a.departamento,a.turnos,a.abiertos,a.cancelados,a.cupos,a.cubiertos,a.faltantes,
      porcentaje(a)
    ]),
    ['TOTAL',reporte.totales.turnos,reporte.totales.abiertos,reporte.totales.cancelados,
      reporte.totales.cupos,reporte.totales.cubiertos,reporte.totales.faltantes,reporte.porcentaje]
  ];
  return '\uFEFF'+filas.map(f=>f.map(celdaCsv).join(';')).join('\r\n');
}
