import { useEffectEvent, useEffect, useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import { ApiError, requestApi } from './api';
import { generarCsv, porcentaje, type Reporte } from './cobertura';

function periodoInicial() {
  // La API agrupa los turnos por día civil de El Salvador.
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/El_Salvador', year: 'numeric', month: 'numeric', day: 'numeric'
  }).formatToParts(new Date());
  const { year, month, day } = Object.fromEntries(parts.map(p => [p.type, Number(p.value)]));
  // UTC solo para sumar días de calendario sin aplicar la zona del dispositivo.
  const fecha = (offset: number) =>
    new Date(Date.UTC(year, month - 1, day + offset)).toISOString().slice(0, 10);
  return { desde: fecha(-7), hasta: fecha(30) };
}
function descargarCsv(reporte:Reporte){
  const csv = generarCsv(reporte);
  const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8;'}));
  const a=document.createElement('a');
  a.href=url;a.download='SIGPMAT_Cobertura_'+reporte.desde+'_'+reporte.hasta+'.csv';
  document.body.appendChild(a);a.click();a.remove();
  URL.revokeObjectURL(url);
}
export default function Reportes({
  token,onSesionExpirada
}:{token:string;onSesionExpirada:()=>void}){
  const [periodo,setPeriodo]=useState(periodoInicial);
  const [desde,setDesde]=useState(periodo.desde);
  const [hasta,setHasta]=useState(periodo.hasta);
  const [reporte,setReporte]=useState<Reporte|null>(null);
  const [cargando,setCargando]=useState(true);
  const [error,setError]=useState('');
  const expirar = useEffectEvent(onSesionExpirada);
  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    async function cargar() {
      setCargando(true);
      setError('');
      setReporte(null);
      try {
        const q = new URLSearchParams(periodo);
        const res = await requestApi<Reporte>('/api/reportes/cobertura?' + q, token, { signal });
        if (signal.aborted) return;
        if (res.desde !== periodo.desde || res.hasta !== periodo.hasta) {
          setError('El reporte recibido no corresponde al período solicitado.');
          return;
        }
        setReporte(res);
      } catch (e) {
        if (signal.aborted) return;
        if (e instanceof ApiError && e.status === 401) { expirar(); return; }
        setError(e instanceof Error ? e.message : 'No se pudo consultar la cobertura.');
      } finally {
        if (!signal.aborted) setCargando(false);
      }
    }
    void cargar();
    return () => controller.abort();
  }, [periodo, token]);
  const fechasEditadas = desde !== periodo.desde || hasta !== periodo.hasta;
  const progreso=useMemo(()=>(reporte?.departamentos||[]).filter(a=>a.cupos>0),[reporte]);
  function aplicar(e:FormEvent<HTMLFormElement>){
    e.preventDefault();
    if(desde>hasta){setError('La fecha inicial no puede ser posterior a la final.');return;}
    if((Date.parse(hasta)-Date.parse(desde))/86400000>366){
      setError('El período no puede superar 367 días.');return;
    }
    setPeriodo({desde,hasta});
  }
  return <div className="report-view">
    <section className="report-hero panel">
      <div>
        <span className="eyebrow">ANÁLISIS HOSPITALARIO</span>
        <h2>Indicadores de cobertura</h2>
        <p>Analiza la distribución de turnos y detecta áreas con necesidades de personal, usando cifras reales de PostgreSQL.</p>
      </div>
      <form className="report-period" onSubmit={aplicar}>
        <label>Desde<input type="date" required value={desde} onChange={e=>{setDesde(e.target.value);setError('');}}/></label>
        <label>Hasta<input type="date" required value={hasta} onChange={e=>{setHasta(e.target.value);setError('');}}/></label>
        <button type="submit" className="button primary" disabled={cargando}>Consultar</button>
      </form>
    </section>
    {error&&<div role="alert" className="alert">{error}</div>}
    {cargando&&<div role="status" className="report-loading">
      <span className="report-skeleton"/><span className="report-skeleton"/><span className="report-skeleton"/>
      <p>Calculando cobertura por departamento…</p>
    </div>}
    {!cargando && !error && (fechasEditadas || !reporte) && (
      <p role="status">Pulsa Consultar para ver el período seleccionado.</p>
    )}
    {!cargando && !fechasEditadas && !error && reporte && <>
      <div className="report-metrics">
        <div className="report-metric"><span>Turnos del período</span><strong>{reporte.totales.turnos}</strong><small>{reporte.totales.abiertos} abiertos</small></div>
        <div className="report-metric"><span>Cupos solicitados</span><strong>{reporte.totales.cupos}</strong><small>En turnos abiertos</small></div>
        <div className="report-metric"><span>Personal asignado</span><strong>{reporte.totales.cubiertos}</strong><small>Asignaciones activas</small></div>
        <div className="report-metric attention"><span>Cupos sin cubrir</span><strong>{reporte.totales.faltantes}</strong><small>Requieren planificación</small></div>
      </div>
      <div className="report-panels">
        <section className="panel report-progress-panel">
          <div className="panel-heading">
            <div><span className="eyebrow">POR DEPARTAMENTO</span>
              <h2>Estado de cobertura</h2><p>Porcentaje de cupos atendidos en turnos abiertos.</p></div>
          </div>
          <div className="report-progress">
            {progreso.length===0&&<p className="report-empty">No hay turnos abiertos con cupos en estas fechas. Prueba otro período.</p>}
            {progreso.map(a=><div key={a.id_departamento} className="report-progress-item">
              <div className="report-progress-text">
                <strong>{a.departamento}</strong>
                <span>{a.cubiertos}/{a.cupos} cupos · {porcentaje(a)}%</span>
              </div>
              <div className="report-track" role="meter" aria-label={'Cobertura de '+a.departamento}
                aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.min(porcentaje(a),100)}>
                <div className={'report-fill'+(porcentaje(a)<50?' low':'')} style={{width:Math.min(porcentaje(a),100)+'%'}}/>
              </div>
            </div>)}
          </div>
        </section>
        <section className="panel report-summary-panel">
          <span className="eyebrow">VISIÓN GENERAL</span>
          <h3>Cobertura del período</h3>
          <div className="report-ring" role="img" aria-label={reporte.porcentaje+' por ciento de cobertura'}
            style={{background:'conic-gradient(#9a4567 '+Math.min(reporte.porcentaje,100)+'%,#eee6eb 0)'}}>
            <div><strong>{reporte.porcentaje}%</strong><span>de cobertura</span></div>
          </div>
          <p>{reporte.totales.faltantes===0
            ? 'Los turnos abiertos del período no presentan cupos pendientes.'
            : 'Existen '+reporte.totales.faltantes+' cupos pendientes. En Turnos puedes consultar propuestas de candidatos elegibles.'}</p>
          <div className="report-note">Los turnos cancelados no se incluyen en el cálculo de cobertura.</div>
        </section>
      </div>
      <section className="panel report-table-panel">
        <div className="panel-heading wrap-heading">
          <div><span className="eyebrow">DETALLE Y EXPORTACIÓN</span><h2 id="resumen-departamental">Resumen departamental</h2>
            <p>{reporte.departamentos.length} departamentos visibles según tu perfil.</p></div>
          <div className="report-export-actions">
            <button type="button" className="button ghost small" onClick={()=>window.print()}>
              Imprimir / Guardar PDF
            </button>
            <button type="button" className="button ghost small" onClick={()=>descargarCsv(reporte)}>
              Descargar CSV
            </button>
          </div>
        </div>
        <div className="table-wrap" role="region" aria-labelledby="resumen-departamental" tabIndex={0}><table aria-labelledby="resumen-departamental">
          <thead><tr><th>Departamento</th><th>Turnos</th><th>Cupos</th>
            <th>Asignados</th><th>Sin cubrir</th><th>Cobertura</th></tr></thead>
          <tbody>{reporte.departamentos.map(a=><tr key={a.id_departamento}>
            <td><strong>{a.departamento}</strong></td><td>{a.turnos}</td>
            <td>{a.cupos}</td><td>{a.cubiertos}</td><td>{a.faltantes}</td>
            <td><span className={'status '+(porcentaje(a)>=80?'status-green':'status-amber')}>{a.cupos>0?porcentaje(a)+'%':'Sin cupos'}</span></td>
          </tr>)}</tbody>
        </table></div>
        <p className="report-data-source">Fuente: asignaciones y requerimientos guardados en SIGPMAT. Cifras del {reporte.desde} al {reporte.hasta}. No incluye DUI ni información de contacto.</p>
      </section>
    </>}
  </div>;
}
